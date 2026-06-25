// utils/parseMediaFiles.js

export default function parseMediaFiles(media_url) {
  try {
    if (!media_url) return [];
    const parsed = typeof media_url === "string" ? JSON.parse(media_url) : media_url;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}