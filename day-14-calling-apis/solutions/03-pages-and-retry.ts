// Reference solution for exercise 03.

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Checks one page body and returns its parts.
function parsePage(body: unknown): {
  cities: string[];
  nextPage: number | null;
} {
  if (
    typeof body !== "object" ||
    body === null ||
    !("cities" in body) ||
    !Array.isArray(body.cities) ||
    !("nextPage" in body)
  ) {
    throw new Error("回應格式不正確");
  }
  const cities = body.cities.filter(
    (city): city is string => typeof city === "string",
  );
  const nextPage = typeof body.nextPage === "number" ? body.nextPage : null;
  return { cities, nextPage };
}

export async function listAllCities(
  baseUrl: URL,
  key: string,
): Promise<string[]> {
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${key}`);
  const all: string[] = [];
  let page: number | null = 1;
  while (page !== null) {
    const url = new URL("/cities", baseUrl);
    url.searchParams.set("page", String(page));
    const response = await fetch(url, { headers });
    if (!response.ok) {
      throw new ApiError(response.status, "讀取城市失敗");
    }
    const result = parsePage(await response.json());
    all.push(...result.cities);
    page = result.nextPage;
  }
  return all;
}

// 429 and 5xx may succeed later. Everything else will not.
function isWorthRetrying(error: unknown): boolean {
  return (
    error instanceof ApiError && (error.status === 429 || error.status >= 500)
  );
}

export async function withRetry<T>(
  task: () => Promise<T>,
  attempts: number,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (!isWorthRetrying(error)) {
        throw error;
      }
      lastError = error;
    }
  }
  throw lastError;
}
