// Reference solution for exercise 01.

export function weatherUrl(baseUrl: URL, city: string): URL {
  const url = new URL("/weather", baseUrl);
  url.searchParams.set("city", city);
  return url;
}

export function authHeaders(key: string): Headers {
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${key}`);
  return headers;
}

export function readApiKey(
  env: Readonly<Record<string, string | undefined>>,
): string {
  const key = env.WEATHER_API_KEY;
  // Both undefined and "" mean "not set".
  if (key === undefined || key === "") {
    throw new Error("找不到 WEATHER_API_KEY，請在專案根目錄的 .env 設定");
  }
  return key;
}
