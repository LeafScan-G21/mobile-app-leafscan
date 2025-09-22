export async function fetchHistory(userId: string) {
  const response = await fetch(`http://192.168.27.225:8000/history/${userId}`);
  if (!response.ok) {
    throw new Error("Failed to fetch history");
  }
  return response.json();
}