const STORAGE_KEY = "experiment-comparator-server-url";

export function getServerUrl(): string {
  return localStorage.getItem(STORAGE_KEY) || "http://localhost:8080";
}

export function saveServerUrl(url: string): void {
  const normalizedUrl = url.trim().replace(/\/+$/, "");

  localStorage.setItem(STORAGE_KEY, normalizedUrl);
}

export function clearServerUrl(): void {
  localStorage.removeItem(STORAGE_KEY);
}
