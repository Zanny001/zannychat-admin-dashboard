import "server-only";
export async function readBackendJson<T>(backendUrl: string, accessToken: string, path: string): Promise<T | null> {
  try {
    const response = await fetch(backendUrl + path, {
      headers: { Authorization: "Bearer " + accessToken },
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) return null;
    return await response.json() as T;
  } catch { return null; }
}
