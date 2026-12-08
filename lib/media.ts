import hostedImages from "../src/data/hostedImages.json";

const HOSTED = new Set(hostedImages);

export const mediaId = (url: string): string => {
  let a = 2166136261;
  let b = 0x811c9dc5 ^ url.length;
  for (let i = 0; i < url.length; i++) {
    const code = url.charCodeAt(i);
    a = Math.imul(a ^ code, 16777619);
    b = Math.imul(b ^ code, 2246822519);
  }
  return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
};

export const isHostedImage = (url: string): boolean => HOSTED.has(url);

export const mediaUrl = (url: string): string => {
  if (!url || url.startsWith("/api/media")) return url;
  if (!HOSTED.has(url)) return url;
  return `/api/media?id=${mediaId(url)}`;
};

export const rewriteMedia = <T>(value: T): T => {
  if (typeof value === "string") return mediaUrl(value) as T;
  if (Array.isArray(value)) return value.map((item) => rewriteMedia(item)) as T;
  if (!value || typeof value !== "object") return value;
  if (value instanceof Date) return value;
  const output: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    output[key] = rewriteMedia(item);
  }
  return output as T;
};
