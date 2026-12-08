import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const exec = promisify(execFile);

const mediaId = (url) => {
  let a = 2166136261;
  let b = 0x811c9dc5 ^ url.length;
  for (let i = 0; i < url.length; i++) {
    const code = url.charCodeAt(i);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b ^ code, 2246822519);
  }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
};

const HOST = /(?:^|\/\/)(?:i\.postimg\.cc|postimg\.cc|i\.ibb\.co|ibb\.co|imgbb\.com)(?:\/|$)/i;

const collect = (value, into) => {
  if (typeof value === "string" && HOST.test(value)) into.add(value);
  else if (Array.isArray(value)) value.forEach((item) => collect(item, into));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => collect(item, into));
};

const log = (message) => {
  process.stdout.write(`${message}\n`);
};

log("collecting image urls");
const urls = new Set();
const page = readFileSync(new URL("../src/pages/InningsPage.tsx", import.meta.url), "utf8");
for (const match of page.matchAll(/https?:\/\/[^"'\s]+/g)) {
  if (HOST.test(match[0])) urls.add(match[0]);
}

for (const type of ["projects", "gallery", "certifications", "experience", "places", "settings", "blogs", "tools"]) {
  const response = await fetch(`https://www.awasthi.tech/api/public-data?type=${type}`, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) {
    console.warn("skip", type, response.status);
    continue;
  }
  collect(await response.json(), urls);
}

log(`found ${urls.size} urls`);
log("creating media table");
const connection = new URL(process.env.DATABASE_URL);
connection.searchParams.delete("channel_binding");
const sql = neon(connection.toString());
await sql`
  CREATE TABLE IF NOT EXISTS media (
    id text PRIMARY KEY,
    source_url text UNIQUE NOT NULL,
    content_type text NOT NULL,
    data_base64 text NOT NULL,
    created_at timestamptz DEFAULT now()
  )
`;

let saved = 0;
let failed = 0;
const dir = await mkdtemp(join(tmpdir(), "media-"));
for (const url of urls) {
  const file = join(dir, "img");
  try {
    await exec("curl", ["-fsSL", "--globoff", "--max-time", "45", "-A", "Mozilla/5.0", "-o", file, "-D", `${file}.hdr`, url]);
    const header = await readFile(`${file}.hdr`, "utf8");
    let contentType = (header.match(/content-type:\s*([^\r\n;]+)/i)?.[1] || "").trim();
    let bytes = await readFile(file);
    if (!contentType.startsWith("image/")) {
      const direct = bytes.toString("utf8").match(/https:\/\/i\.ibb\.co\/[^"'\s]+/)?.[0];
      if (!direct) throw new Error(contentType || "not an image");
      await exec("curl", ["-fsSL", "--globoff", "--max-time", "45", "-A", "Mozilla/5.0", "-o", file, "-D", `${file}.hdr`, direct]);
      const header2 = await readFile(`${file}.hdr`, "utf8");
      contentType = (header2.match(/content-type:\s*([^\r\n;]+)/i)?.[1] || "").trim();
      bytes = await readFile(file);
      if (!contentType.startsWith("image/")) throw new Error(contentType || "not an image");
    }
    if (bytes.length < 32) throw new Error("empty");
    if (bytes.length > 4_500_000) throw new Error(`too large ${bytes.length}`);
    await sql`
      INSERT INTO media (id, source_url, content_type, data_base64)
      VALUES (${mediaId(url)}, ${url}, ${contentType}, ${bytes.toString("base64")})
      ON CONFLICT (id) DO UPDATE
      SET source_url = EXCLUDED.source_url,
          content_type = EXCLUDED.content_type,
          data_base64 = EXCLUDED.data_base64
    `;
    saved += 1;
    log(`saved ${bytes.length} ${contentType} ${url}`);
  } catch (error) {
    failed += 1;
    log(`failed ${url} ${error instanceof Error ? error.message.split("\n")[0] : error}`);
  }
}
await rm(dir, { recursive: true, force: true });

const [{ count }] = await sql`SELECT count(*)::int AS count FROM media`;
log(`done saved=${saved} failed=${failed} total=${count}`);
