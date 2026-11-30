// Reference solution for exercise 02.

export type Condition = "晴" | "多雲" | "雨";

export type Weather = {
  city: string;
  temperatureC: number;
  condition: Condition;
};

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function errorMessageOf(body: unknown): string {
  if (typeof body === "object" && body !== null && "error" in body) {
    if (typeof body.error === "string") {
      return body.error;
    }
  }
  return "未知的錯誤";
}

function isCondition(value: unknown): value is Condition {
  return value === "晴" || value === "多雲" || value === "雨";
}

export function parseWeather(body: unknown): Weather {
  if (
    typeof body !== "object" ||
    body === null ||
    !("city" in body) ||
    typeof body.city !== "string" ||
    !("temperatureC" in body) ||
    typeof body.temperatureC !== "number" ||
    !("condition" in body) ||
    !isCondition(body.condition)
  ) {
    throw new Error("回應格式不正確");
  }
  return {
    city: body.city,
    temperatureC: body.temperatureC,
    condition: body.condition,
  };
}

export async function getWeather(
  baseUrl: URL,
  key: string,
  city: string,
  timeoutMs = 2000,
): Promise<Weather> {
  const url = new URL("/weather", baseUrl);
  url.searchParams.set("city", city);
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${key}`);

  // A network error or a timeout throws here; it simply goes up.
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  });

  // An HTTP error does NOT throw. Check the status code before the body.
  if (!response.ok) {
    // An error body is not always JSON (a plain-text 500, for example), so
    // a body that cannot be read counts as "no message".
    const errorBody: unknown = await response.json().catch(() => null);
    throw new ApiError(response.status, errorMessageOf(errorBody));
  }
  return parseWeather(await response.json());
}
