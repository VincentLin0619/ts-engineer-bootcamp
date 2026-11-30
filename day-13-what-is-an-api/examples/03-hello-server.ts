// Run from the project root:
//   bun run day-13-what-is-an-api/examples/03-hello-server.ts
//
// Unlike the other examples, this one keeps running: a server waits for
// requests until you stop it with Ctrl+C. While it runs, open a second
// terminal and look at the raw HTTP messages with:
//   curl -v http://localhost:3000/hello
//   curl -v http://localhost:3000/nothing-here

const PORT = 3000;

const server = Bun.serve({
  port: PORT,
  routes: {
    "/hello": () => Response.json({ message: "你好，HTTP！" }),
  },
});

console.log(`server 已啟動：${new URL("/hello", server.url)}`);
console.log("按 Ctrl+C 關閉伺服器");
