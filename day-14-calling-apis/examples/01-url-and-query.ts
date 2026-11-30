// Run from the project root:
//   bun run day-14-calling-apis/examples/01-url-and-query.ts
//
// Builds request addresses with URL and URLSearchParams, and shows why
// gluing text together by hand goes wrong.

const base = new URL("http://localhost:4000");

// 1. A path relative to a base address.
const weather = new URL("/weather", base);
console.log("1.", weather.href);

// 2. Query parameters. searchParams encodes the text for you.
weather.searchParams.set("city", "台北");
console.log("2.", weather.href);
console.log("   讀回來：", weather.searchParams.get("city"));

// 3. Spaces and other special characters are encoded too.
const newYork = new URL("/weather", base);
newYork.searchParams.set("city", "New York");
console.log("3.", newYork.href);

// 4. Gluing by hand: "&" inside the value starts a new parameter.
const glued = new URL(`/weather?city=${"A&B"}`, base);
console.log("4. 手動拼接：", glued.href);
console.log("   city 變成：", glued.searchParams.get("city"));
console.log("   多出一個參數：", [...glued.searchParams.keys()]);

// 5. The same value through searchParams stays one value.
const safe = new URL("/weather", base);
safe.searchParams.set("city", "A&B");
console.log("5. searchParams：", safe.href);
console.log("   city 是：", safe.searchParams.get("city"));

// 6. Several parameters.
const cities = new URL("/cities", base);
cities.searchParams.set("page", String(2));
console.log("6.", cities.pathname, cities.search);
