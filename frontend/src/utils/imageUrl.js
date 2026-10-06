// Google Drive ka share link ko direct image link mein badal deta hai.
// Cloudinary aur dusre links ko waise hi rehne deta hai.
export function toImageUrl(url) {
  if (!url) return url;
  const m =
    url.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ||
    url.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w600`;
  return url;
}