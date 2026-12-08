import hostedImages from "../data/hostedImages.json";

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

export const mediaUrl = (url: string): string => {
  if (!url || url.startsWith("/api/media")) return url;
  if (!HOSTED.has(url)) return url;
  return `/api/media?id=${mediaId(url)}`;
};
