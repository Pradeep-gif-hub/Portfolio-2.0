import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getSql } from "../lib/neon.js";

const idFromRequest = (req: VercelRequest): string => {
  const queryId = req.query.id;
  if (typeof queryId === "string" && queryId) return queryId;
  const path = (req.url || "").split("?")[0];
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] === "media" ? "" : parts[parts.length - 1] || "";
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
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
