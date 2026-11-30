// Exercise 02: call the weather API with fetch, and handle what comes back.
//
// Read the API documentation in this lesson's README first. The tests start
// the pretend weather API from examples/weather-api/server.ts and pass its
// address as `baseUrl`.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-14

export type Condition = "晴" | "多雲" | "雨";

export type Weather = {
  city: string;
  temperatureC: number;
  condition: Condition;
};

// This class is finished. Do not change it.
// An HTTP error from the API: the status code plus the server's message.
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// This function is finished. Do not change it.
// Pull the message out of an error body such as { "error": "API key 不正確" }.
export function errorMessageOf(body: unknown): string {
  if (typeof body === "object" && body !== null && "error" in body) {
    if (typeof body.error === "string") {
      return body.error;
    }
  }
  return "未知的錯誤";
}

// Check a response body whose type is `unknown` and return a Weather.
// It must be an object with
//   city: a string, temperatureC: a number, condition: "晴", "多雲" or "雨".
// Otherwise throw new Error("回應格式不正確").
//
// parseWeather({ city: "台北", temperatureC: 26, condition: "多雲" }) -> the same object
// parseWeather({ city: "台北" })                                      -> throws
export function parseWeather(body: unknown): Weather {
  // TODO: check the body step by step, then return the Weather
  throw new Error("TODO：尚未完成 parseWeather");
}

// GET /weather?city=<city> with the header  Authorization: Bearer <key>.
//   - Give up after `timeoutMs` milliseconds: pass
//       signal: AbortSignal.timeout(timeoutMs)
//     to fetch. On timeout fetch throws an error named "TimeoutError";
//     let it go through.
//   - Check response.ok BEFORE reading the body. When it is false, read the
//     body and throw new ApiError(response.status, errorMessageOf(body)).
//     An error body is not always JSON: read it with
//       await response.json().catch(() => null)
//     so a plain-text body becomes null, and errorMessageOf gives "未知的錯誤".
//   - Otherwise return parseWeather(the JSON body).
// Network errors (the server cannot be reached) also just go through.
//
// getWeather(baseUrl, "free-key", "高雄") -> { city: "高雄", temperatureC: 31, condition: "晴" }
// getWeather(baseUrl, "wrong", "高雄")    -> throws ApiError with status 401
export async function getWeather(
  baseUrl: URL,
  key: string,
  city: string,
  timeoutMs = 2000,
): Promise<Weather> {
  // TODO: build the URL and headers, call fetch, check the response
  throw new Error("TODO：尚未完成 getWeather");
}
