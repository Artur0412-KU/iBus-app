export function formatTime(isoOrTime: string): string {
  const match = isoOrTime.match(/T(\d{2}:\d{2})/);
  if (match) return match[1];
  return isoOrTime;
}
