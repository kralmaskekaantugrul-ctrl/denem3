export function toMediaPath(fileName: string) {
  return `/assets/media/${encodeURIComponent(fileName)}`;
}
