// Run from the project root:
//   bun run day-14-calling-apis/examples/04-api-key-env.ts
//
// Reads the API key from the environment instead of writing it in the
// code. Bun loads the .env file in the folder you run the command from,
// so put .env in the project root:
//   cp .env.example .env      then write a key after WEATHER_API_KEY=
// .env is listed in .gitignore, so git never commits it.
import { startWeatherApi } from "./weather-api/server.ts";

const key = Bun.env.WEATHER_API_KEY;

if (key === undefined || key === "") {
  console.log("找不到 WEATHER_API_KEY：複製 .env.example 成 .env 並填入 key");
  console.log("這個範例到這裡就結束，程式沒有出錯。");
} else {
  // Never print a whole key: logs are often shared with other people.
  const hidden = "*".repeat(Math.max(0, key.length - 2));
  console.log(`讀到 key：${key.slice(0, 2)}${hidden}`);

  // The pretend API accepts exactly the key from your .env file.
  const api = startWeatherApi({ port: 0, keys: { [key]: "free" } });
  const url = new URL("/weather?city=花蓮", api.url);
  const headers = new Headers();
  headers.set("Authorization", `Bearer ${key}`);

  const response = await fetch(url, { headers });
  console.log("狀態碼：", response.status);
  console.log("body：", await response.json());
  await api.stop();
}
