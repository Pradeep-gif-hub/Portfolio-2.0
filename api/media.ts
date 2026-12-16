import { randomBytes } from "crypto";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getSql } from "../lib/neon.js";
import { mediaId } from "../lib/media.js";
import { verifyAuth } from "../lib/auth.js";

const VIDEO_PART_BYTES = 1_500_000;
const VIDEO_MAX_BYTES = 200 * 1024 * 1024;

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "4mb",
    },
  },
};

let schemaReady: Promise<void> | null = null;

const ensureVideoSchema = () => {
  if (!schemaReady) {
    schemaReady = (async () => {
      const sql = getSql();
      await sql`ALTER TABLE media ADD COLUMN IF NOT EXISTS byte_length integer`;
      await sql`ALTER TABLE media ADD COLUMN IF NOT EXISTS part_size integer`;
      await sql`
        CREATE TABLE IF NOT EXISTS media_parts (
          id text NOT NULL,
          idx integer NOT NULL,
          data_base64 text NOT NULL,
          PRIMARY KEY (id, idx)
        )
      `;
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
};

const uploadVideo = async (
  req: VercelRequest,
  res: VercelResponse,
  body: { action?: string; id?: string; filename?: string; contentType?: string; byteLength?: number; index?: number; dataBase64?: string }
) => {
  await ensureVideoSchema();
  const sql = getSql();

  if (body.action === "video-init") {
    const byteLength = Number(body.byteLength);
    const contentType = body.contentType?.startsWith("video/") ? body.contentType : "video/mp4";
    if (!Number.isFinite(byteLength) || byteLength < 32 || byteLength > VIDEO_MAX_BYTES) {
      return res.status(400).json({ error: "Video must be under 200 MB" });
    }
    const id = randomBytes(8).toString("hex");
    const filename = String(body.filename || "video.mp4").replace(/[^\w.-]+/g, "-").slice(0, 80);
    await sql`
      INSERT INTO media (id, source_url, content_type, data_base64, byte_length, part_size)
      VALUES (${id}, ${`upload://${filename}/${id}`}, ${contentType}, ${""}, ${byteLength}, ${VIDEO_PART_BYTES})
    `;
    return res.status(200).json({ id, partBytes: VIDEO_PART_BYTES });
  }

  const id = String(body.id || "");
  if (!/^[0-9a-f]{16}$/.test(id)) {
    return res.status(400).json({ error: "Missing video id" });
  }

  if (body.action === "video-part") {
    const index = Number(body.index);
    const payload = String(body.dataBase64 || "").replace(/^data:[^;]+;base64,/, "");
    const bytes = Buffer.from(payload, "base64");
    if (!Number.isInteger(index) || index < 0 || index > 200 || bytes.length < 1 || bytes.length > VIDEO_PART_BYTES) {
      return res.status(400).json({ error: "That video piece is not valid" });
    }
    await sql`
      INSERT INTO media_parts (id, idx, data_base64)
      VALUES (${id}, ${index}, ${payload})
      ON CONFLICT (id, idx) DO UPDATE
      SET data_base64 = EXCLUDED.data_base64
    `;
    return res.status(200).json({ ok: true });
  }

  if (body.action === "video-finish") {
    const rows = await sql`
      SELECT byte_length, part_size
      FROM media
      WHERE id = ${id}
      LIMIT 1
    `;
    const meta = rows[0] as { byte_length: number; part_size: number } | undefined;
    const countRows = await sql`SELECT count(*)::int AS count FROM media_parts WHERE id = ${id}`;
    const count = Number((countRows[0] as { count: number } | undefined)?.count || 0);
    const expected = meta ? Math.ceil(Number(meta.byte_length) / Number(meta.part_size)) : 0;
    if (!meta || count !== expected) {
      return res.status(400).json({ error: "The video upload did not finish" });
    }
    return res.status(200).json({ url: `/api/media?id=${id}` });
  }

  if (body.action === "video-abort") {
    await sql`DELETE FROM media_parts WHERE id = ${id}`;
    await sql`DELETE FROM media WHERE id = ${id}`;
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: "Unknown video upload" });
};

const uploadImage = async (req: VercelRequest, res: VercelResponse) => {
  if (!verifyAuth(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const body = (req.body || {}) as {
    action?: string;
    id?: string;
    filename?: string;
    contentType?: string;
    dataBase64?: string;
    byteLength?: number;
    index?: number;
  };
  if (body.action?.startsWith("video-")) {
    try {
      return await uploadVideo(req, res, body);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to store video";
      return res.status(500).json({ error: message });
    }
  }

  const contentType = body.contentType || "";
  const payload = String(body.dataBase64 || "").replace(/^data:[^;]+;base64,/, "");
  if (!contentType.startsWith("image/") || !payload) {
    return res.status(400).json({ error: "Choose an image file" });
  }

  const bytes = Buffer.from(payload, "base64");
  if (bytes.length < 32 || bytes.length > 4_000_000) {
    return res.status(400).json({ error: "Image must be under 4 MB" });
  }

  const id = mediaId(payload);
  const sourceUrl = `upload://${body.filename || "photo"}/${id}`;

  try {
    const sql = getSql();
    await sql`
      INSERT INTO media (id, source_url, content_type, data_base64)
      VALUES (${id}, ${sourceUrl}, ${contentType}, ${payload})
      ON CONFLICT (id) DO UPDATE
      SET content_type = EXCLUDED.content_type,
          data_base64 = EXCLUDED.data_base64
    `;
    return res.status(200).json({ url: `/api/media?id=${id}` });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to store image";
    return res.status(500).json({ error: message });
  }
};

const serveVideoRange = async (req: VercelRequest, res: VercelResponse, id: string, contentType: string) => {
  await ensureVideoSchema();
  const sql = getSql();
  const metaRows = await sql`
    SELECT byte_length, part_size
    FROM media
    WHERE id = ${id}
    LIMIT 1
  `;
  const meta = metaRows[0] as { byte_length: number; part_size: number } | undefined;
  const total = Number(meta?.byte_length || 0);
  const partSize = Number(meta?.part_size || 0);
  if (!total || !partSize) return res.status(404).json({ error: "Video not found" });

  let start = 0;
  let end = Math.min(total - 1, partSize - 1);
  const header = req.headers.range;
  const range = Array.isArray(header) ? header[0] : header;
  const match = range ? /bytes=(\d+)-(\d*)/.exec(range) : null;
  if (match) {
    start = Number(match[1]);
    const asked = match[2] ? Number(match[2]) : start + partSize - 1;
    end = Math.min(asked, start + partSize - 1, total - 1);
  }
  if (start < 0 || start >= total || end < start) {
    res.setHeader("Content-Range", `bytes */${total}`);
    return res.status(416).end();
  }

  const first = Math.floor(start / partSize);
  const last = Math.floor(end / partSize);
  const parts = await sql`
    SELECT idx, data_base64
    FROM media_parts
    WHERE id = ${id} AND idx >= ${first} AND idx <= ${last}
    ORDER BY idx
  `;
  const slices: Buffer[] = [];
  for (const part of parts as { idx: number; data_base64: string }[]) {
    const buf = Buffer.from(part.data_base64, "base64");
    const origin = Number(part.idx) * partSize;
    slices.push(buf.subarray(Math.max(0, start - origin), Math.min(buf.length, end - origin + 1)));
  }
  const body = Buffer.concat(slices);
  if (body.length !== end - start + 1) return res.status(404).json({ error: "Video piece missing" });

  res.setHeader("Content-Type", contentType || "video/mp4");
  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Content-Range", `bytes ${start}-${end}/${total}`);
  res.setHeader("Content-Length", String(body.length));
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  return res.status(206).end(body);
};

const idFromRequest = (req: VercelRequest): string => {
  const queryId = req.query.id;
  if (typeof queryId === "string" && queryId) return queryId;
  const path = (req.url || "").split("?")[0];
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] === "media" ? "" : parts[parts.length - 1] || "";
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "POST") return uploadImage(req, res);
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const id = idFromRequest(req);
  if (!/^[0-9a-f]{16}$/.test(id)) {
    return res.status(400).json({ error: "Missing image id" });
  }

  try {
    const sql = getSql();
    const rows = await sql`
      SELECT content_type, data_base64
      FROM media
      WHERE id = ${id}
      LIMIT 1
    `;
    const row = rows[0] as { content_type: string; data_base64: string } | undefined;
    if (!row) return res.status(404).json({ error: "Image not found" });
    if (!row.data_base64) return serveVideoRange(req, res, id, row.content_type);

    const body = Buffer.from(row.data_base64, "base64");
    res.setHeader("Content-Type", row.content_type || "application/octet-stream");
    res.setHeader("Content-Length", String(body.length));
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.status(200).end(body);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load image";
    return res.status(500).json({ error: message });
  }
};
