import { afterEach, describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";
import { startNotesApi } from "../examples/notes-api.ts";

const { checkBadBodyIs400, checkCreateReturns201, checkMissingNoteIs404 } =
  await loadExercise<typeof import("./02-api-checks.ts")>(
    import.meta.dir,
    "02-api-checks",
  );

// Every server a test starts is stopped afterwards.
const running: Bun.Server<undefined>[] = [];

afterEach(async () => {
  for (const server of running.splice(0)) {
    await server.stop(true);
  }
});

function good(): URL {
  const server = startNotesApi(0);
  running.push(server);
  return server.url;
}

// A small notes API with one deliberate bug, chosen by `bug`.
function broken(
  bug: "create-200" | "missing-500" | "missing-no-error" | "bad-body-201",
): URL {
  const server = Bun.serve({
    port: 0,
    // biome-ignore-start lint/style/useNamingConvention: HTTP methods are upper case
    routes: {
      "/notes": {
        POST: async (request) => {
          const body: unknown = await request.json().catch(() => null);
          const valid =
            typeof body === "object" &&
            body !== null &&
            "text" in body &&
            typeof body.text === "string" &&
            body.text.length > 0;
          if (!valid && bug !== "bad-body-201") {
            return Response.json({ error: "text 必須是文字" }, { status: 400 });
          }
          const status = bug === "create-200" ? 200 : 201;
          return Response.json({ id: 1, text: "記得帶傘" }, { status });
        },
      },
      "/notes/:id": {
        GET: () => {
          const status = bug === "missing-500" ? 500 : 404;
          // The right status with the wrong body shape.
          if (bug === "missing-no-error") {
            return Response.json({ message: "找不到筆記" }, { status });
          }
          return Response.json({ error: "找不到筆記" }, { status });
        },
      },
    },
    // biome-ignore-end lint/style/useNamingConvention: HTTP methods are upper case
  });
  running.push(server);
  return server.url;
}

describe("練習 02：寫出抓得到錯的檢查", () => {
  test("checkCreateReturns201：正確的 server 通過，新增回 200 的被抓到", async () => {
    await checkCreateReturns201(good());
    await expect(checkCreateReturns201(broken("create-200"))).rejects.toThrow();
  });

  test("checkMissingNoteIs404：正確的 server 通過，找不到卻回 500 的被抓到", async () => {
    await checkMissingNoteIs404(good());
    await expect(
      checkMissingNoteIs404(broken("missing-500")),
    ).rejects.toThrow();
  });

  test("checkMissingNoteIs404：狀態碼對了但 body 沒有 error 的也要被抓到", async () => {
    await expect(
      checkMissingNoteIs404(broken("missing-no-error")),
    ).rejects.toThrow();
  });

  test("checkBadBodyIs400：正確的 server 通過，錯誤的 body 卻回 201 的被抓到", async () => {
    await checkBadBodyIs400(good());
    await expect(checkBadBodyIs400(broken("bad-body-201"))).rejects.toThrow();
  });
});
