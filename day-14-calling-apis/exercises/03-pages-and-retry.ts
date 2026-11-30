// Exercise 03 (optional): read every page, and retry when it may help.
//
// Replace each `throw new Error("TODO...")` line, then run: bun test day-14

// This class is finished. Do not change it. It is the same as exercise 02.
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// GET /cities?page=1, then page 2, ... until "nextPage" is null.
// Each answer looks like { "cities": ["台北", ...], "nextPage": 2 }.
// Collect the cities of every page, in order.
// Send the header  Authorization: Bearer <key>  every time.
// When a response is not ok, throw new ApiError(response.status, "讀取城市失敗").
//
// listAllCities(baseUrl, "free-key")
//   -> ["台北", "台中", "台南", "高雄", "花蓮", "New York", "Tokyo"]
export async function listAllCities(
  baseUrl: URL,
  key: string,
): Promise<string[]> {
  // TODO: loop with `while`, ask for one page at a time
  throw new Error("TODO：尚未完成 listAllCities");
}

// Run `task`. When it throws an ApiError with status 429 or any 5xx, run it
// again, up to `attempts` times in total. Any other error is thrown at once:
// retrying cannot fix it. When every attempt fails, throw the last error.
//
// `<T>` means "the task returns some type T, and so does withRetry".
// The angle brackets are generics: copy them as they are, Day 17 explains.
//
// withRetry(async () => "ok", 3) -> "ok"
export async function withRetry<T>(
  task: () => Promise<T>,
  attempts: number,
): Promise<T> {
  // TODO: use a for loop with try/catch
  throw new Error("TODO：尚未完成 withRetry");
}
