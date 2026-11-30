// A pretend weather API that runs on your own computer.
//
// Real weather APIs live on the internet, need an account, and change their
// data every hour. This one behaves the same way where it matters (API keys,
// plans, rate limits, pages, slow answers) but runs locally with fixed
// data, so the examples and tests never need the network.
//
// You only need to read this file. The README documents the API the way a
// real provider would.

export type Plan = "free" | "pro";

export type Condition = "晴" | "多雲" | "雨";

export type Weather = {
  city: string;
  temperatureC: number;
  condition: Condition;
};

export type WeatherApiOptions = {
  port: number;
  // Which keys exist, and which plan each one pays for: an object such as
  // { "free-key": "free" }. Readonly<Record<...>> is explained on Day 17.
  keys: Readonly<Record<string, Plan>>;
  // Requests allowed per key in any 60 seconds. Default 60.
  rateLimit?: number;
  // Wait this long before every answer, to practise timeouts. Default 0.
  delayMs?: number;
  // The clock, in milliseconds. Tests pass a fake one. Default Date.now.
  now?: () => number;
};

const WINDOW_MS = 60_000;
const PAGE_SIZE = 3;

const CITIES: readonly Weather[] = [
  { city: "台北", temperatureC: 26, condition: "多雲" },
  { city: "台中", temperatureC: 28, condition: "晴" },
  { city: "台南", temperatureC: 30, condition: "晴" },
  { city: "高雄", temperatureC: 31, condition: "晴" },
  { city: "花蓮", temperatureC: 24, condition: "雨" },
  { city: "New York", temperatureC: 12, condition: "多雲" },
  { city: "Tokyo", temperatureC: 18, condition: "雨" },
];

// Thrown inside a handler; `error()` below turns it into a JSON response.
class ApiProblem extends Error {
  readonly status: number;
  readonly headers: Record<string, string>;

  constructor(status: number, message: string, headers = {}) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

function findCity(name: string | null): Weather {
  if (name === null || name === "") {
    throw new ApiProblem(400, "缺少 city 參數");
  }
  const weather = CITIES.find((item) => item.city === name);
  if (weather === undefined) {
    throw new ApiProblem(404, `找不到城市：${name}`);
  }
  return weather;
}

export function startWeatherApi(
  options: WeatherApiOptions,
): Bun.Server<undefined> {
  const rateLimit = options.rateLimit ?? 60;
  const delayMs = options.delayMs ?? 0;
  const now = options.now ?? Date.now;
  // For each key, the times of its recent requests.
  const recent = new Map<string, number[]>();

  // Every endpoint starts here: wait, check the key, count the request.
  async function admit(request: Request): Promise<Plan> {
    if (delayMs > 0) {
      await Bun.sleep(delayMs);
    }
    const header = request.headers.get("Authorization");
    if (header === null || !header.startsWith("Bearer ")) {
      throw new ApiProblem(
        401,
        "缺少 API key：請在 Authorization 標頭帶上 Bearer <key>",
      );
    }
    const key = header.slice("Bearer ".length);
    const plan = options.keys[key];
    if (plan === undefined) {
      throw new ApiProblem(401, "API key 不正確");
    }
    const time = now();
    const inWindow = (recent.get(key) ?? []).filter(
      (at) => time - at < WINDOW_MS,
    );
    const oldest = inWindow[0];
    if (inWindow.length >= rateLimit && oldest !== undefined) {
      const waitSeconds = Math.ceil((oldest + WINDOW_MS - time) / 1000);
      throw new ApiProblem(429, `太多 request：每 60 秒最多 ${rateLimit} 次`, {
        "Retry-After": String(waitSeconds),
      });
    }
    recent.set(key, [...inWindow, time]);
    return plan;
  }

  return Bun.serve({
    port: options.port,
    // biome-ignore-start lint/style/useNamingConvention: HTTP methods are upper case
    routes: {
      "/weather": {
        GET: async (request) => {
          await admit(request);
          const city = new URL(request.url).searchParams.get("city");
          return Response.json(findCity(city));
        },
      },
      "/forecast": {
        GET: async (request) => {
          const plan = await admit(request);
          if (plan !== "pro") {
            throw new ApiProblem(403, "免費方案不能使用 /forecast，請升級 pro");
          }
          const today = findCity(new URL(request.url).searchParams.get("city"));
          const days = [0, 1, -1].map((change, index) => ({
            day: index + 1,
            temperatureC: today.temperatureC + change,
            condition: today.condition,
          }));
          return Response.json({ city: today.city, days });
        },
      },
      "/cities": {
        GET: async (request) => {
          await admit(request);
          const pageText = new URL(request.url).searchParams.get("page") ?? "1";
          const page = Number(pageText);
          if (!Number.isInteger(page) || page < 1) {
            throw new ApiProblem(400, "page 必須是正整數");
          }
          const start = (page - 1) * PAGE_SIZE;
          const cities = CITIES.slice(start, start + PAGE_SIZE).map(
            (item) => item.city,
          );
          const hasMore = start + PAGE_SIZE < CITIES.length;
          return Response.json({ cities, nextPage: hasMore ? page + 1 : null });
        },
      },
    },
    // biome-ignore-end lint/style/useNamingConvention: HTTP methods are upper case
    fetch() {
      return Response.json({ error: "找不到這個路徑" }, { status: 404 });
    },
    error(error) {
      if (error instanceof ApiProblem) {
        return Response.json(
          { error: error.message },
          { status: error.status, headers: error.headers },
        );
      }
      console.error(error);
      return Response.json({ error: "伺服器發生錯誤" }, { status: 500 });
    },
  });
}
