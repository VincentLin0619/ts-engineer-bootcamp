// Run from the project root:
//   bun run day-13-what-is-an-api/examples/02-raw-http.ts
//
// Sends one request and prints both messages in the same layout as the
// text on the wire: first line, headers, an empty line, then the body.
// The server and the client run in this one program, so you can see both.

const server = Bun.serve({
  port: 0,
  routes: {
    "/todos": {
      // Biome wants camelCase names; HTTP methods are upper case. The
      // comment switches the rule off for this one line, Day 15 explains.
      // biome-ignore lint/style/useNamingConvention: HTTP methods are upper case
      POST: async (request) => {
        // What the server received, in the order HTTP writes it.
        const url = new URL(request.url);
        console.log("--- server 收到的 request ---");
        console.log(`${request.method} ${url.pathname} HTTP/1.1`);
        console.log(`Content-Type: ${request.headers.get("Content-Type")}`);
        console.log("");
        console.log(await request.text());

        return Response.json(
          { id: 1, title: "買牛奶", done: false, priority: "medium" },
          { status: 201 },
        );
      },
    },
  },
});

// The client side: method, headers and body go in, a Response comes out.
const response = await fetch(new URL("/todos", server.url), {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "買牛奶" }),
});

console.log("--- client 收到的 response ---");
console.log(`HTTP/1.1 ${response.status} ${response.statusText}`);
console.log(`Content-Type: ${response.headers.get("Content-Type")}`);
console.log("");
console.log(await response.text());

await server.stop();
