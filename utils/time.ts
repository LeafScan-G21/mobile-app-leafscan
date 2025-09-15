export function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();

  // Get timezone offset in milliseconds
  const timezoneOffset = now.getTimezoneOffset() * 60 * 1000;

  // Adjust both dates to local timezone
  const localDate = new Date(date.getTime() - timezoneOffset);
  const localNow = new Date(now.getTime());

  const diffInSeconds = Math.floor(
    (localNow.getTime() - localDate.getTime()) / 1000
  );

  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return `${Math.floor(diffInSeconds / 604800)}w ago`;
}
