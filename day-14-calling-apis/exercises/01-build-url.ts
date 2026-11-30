// Exercise 01: build the address and the headers of a request, and read the
// API key from the environment. Nothing is sent yet.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-14

// Build the address of GET /weather for one city.
// Use new URL("/weather", baseUrl), then url.searchParams.set("city", city).
// searchParams encodes the text for you, so Chinese, spaces, "&" and "="
// are all safe. Do NOT glue the city into the text yourself.
//
// weatherUrl(new URL("http://localhost:4000"), "台北").searchParams.get("city") -> "台北"
// weatherUrl(new URL("http://localhost:4000"), "Tokyo").pathname              -> "/weather"
export function weatherUrl(baseUrl: URL, city: string): URL {
  // TODO: create the URL and set the "city" parameter
  throw new Error("TODO：尚未完成 weatherUrl");
}

// Build the headers that prove who you are.
// The weather API wants the header  Authorization: Bearer <key>
// Create new Headers(), then headers.set("Authorization", ...).
//
// authHeaders("abc123").get("Authorization") -> "Bearer abc123"
export function authHeaders(key: string): Headers {
  // TODO: create the Headers and set Authorization
  throw new Error("TODO：尚未完成 authHeaders");
}

// Read WEATHER_API_KEY from a set of environment variables.
// In a real program you pass Bun.env; the tests pass a plain object.
// When the key is missing or is "", throw
//   new Error("找不到 WEATHER_API_KEY，請在專案根目錄的 .env 設定")
//
// readApiKey({ WEATHER_API_KEY: "abc123" }) -> "abc123"
// readApiKey({})                            -> throws
//
// The parameter type reads: an object whose keys are text and whose values
// are text or undefined, and which this function will not change. Copy it
// as it is; Readonly<...> and Record<...> are explained on Day 17.
export function readApiKey(
  env: Readonly<Record<string, string | undefined>>,
): string {
  // TODO: read env.WEATHER_API_KEY and check it
  throw new Error("TODO：尚未完成 readApiKey");
}
