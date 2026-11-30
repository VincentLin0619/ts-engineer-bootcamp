// Reference solution for exercise 02.
import { expect } from "bun:test";

// Sends one POST /notes with a JSON body.
function postNote(baseUrl: URL, body: unknown): Promise<Response> {
  return fetch(new URL("/notes", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function checkCreateReturns201(baseUrl: URL): Promise<void> {
  const response = await postNote(baseUrl, { text: "記得帶傘" });

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({
    id: expect.any(Number),
    text: "記得帶傘",
  });
}

export async function checkMissingNoteIs404(baseUrl: URL): Promise<void> {
  const response = await fetch(new URL("/notes/999", baseUrl));

  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({ error: expect.any(String) });
}

export async function checkBadBodyIs400(baseUrl: URL): Promise<void> {
  const response = await postNote(baseUrl, { text: 42 });

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: expect.any(String) });
}
