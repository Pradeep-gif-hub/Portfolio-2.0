import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getSql } from "../lib/neon.js";
import { mediaId } from "../lib/media.js";
import { verifyAuth } from "../lib/auth.js";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "4mb",
    },
  },
};

const uploadImage = async (req: VercelRequest, res: VercelResponse) => {
  if (!verifyAuth(req)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const body = (req.body || {}) as { filename?: string; contentType?: string; dataBase64?: string };
  const contentType = body.contentType || "";
  const payload = String(body.dataBase64 || "").replace(/^data:[^;]+;base64,/, "");
  const isImage = contentType.startsWith("image/");
  const isVideo = contentType.startsWith("video/");
  if ((!isImage && !isVideo) || !payload) {
    return res.status(400).json({ error: "Choose an image or video file" });
  }

  const bytes = Buffer.from(payload, "base64");
  const maxBytes = isVideo ? 2_500_000 : 4_000_000;
  if (bytes.length < 32 || bytes.length > maxBytes) {
    return res.status(400).json({
      error: isVideo ? "Video must be under 2.5 MB" : "Image must be under 4 MB",
    });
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
