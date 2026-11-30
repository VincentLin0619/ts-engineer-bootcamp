// Reference solution for exercise 02.

export type Note = { id: number; text: string };

// Reads the body and returns the text of the new note.
// The body is `unknown`, so it is checked before use. Day 16 turns these
// throws into 400 responses; today the safety net answers 500.
async function readNoteText(request: Request): Promise<string> {
  const body: unknown = await request.json();
  if (
    typeof body !== "object" ||
    body === null ||
    !("text" in body) ||
    typeof body.text !== "string"
  ) {
    throw new Error("body 必須是 { text: string }");
  }
  return body.text;
}

export function startNotesApi(port: number): Bun.Server<undefined> {
  // `let`, because deleting a note replaces the array with a new one.
  let notes: Note[] = [];
  let nextId = 1;

  // Shared by GET /notes/:id and DELETE /notes/:id.
  function findNote(idText: string): Note {
    const id = Number(idText);
    const note = notes.find((item) => item.id === id);
    if (note === undefined) {
      throw new Error(`找不到 id 為 ${idText} 的筆記`);
    }
    return note;
  }

  return Bun.serve({
    port,
    // biome-ignore-start lint/style/useNamingConvention: HTTP methods are upper case
    routes: {
      "/notes": {
        POST: async (request) => {
          const note: Note = { id: nextId, text: await readNoteText(request) };
          nextId += 1;
          notes.push(note);
          return Response.json(note, { status: 201 });
        },
        GET: () => Response.json(notes),
      },
      "/notes/:id": {
        GET: (request) => Response.json(findNote(request.params.id)),
        DELETE: (request) => {
          const note = findNote(request.params.id);
          notes = notes.filter((item) => item.id !== note.id);
          return new Response(null, { status: 204 });
        },
      },
    },
    // biome-ignore-end lint/style/useNamingConvention: HTTP methods are upper case
    // The safety net: a thrown error becomes 500 instead of crashing.
    error(error) {
      console.error(`[500] ${error.message}`);
      return new Response("伺服器發生錯誤", { status: 500 });
    },
  });
}
