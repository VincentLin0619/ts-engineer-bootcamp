// Reference solution for exercise 02.

export type CrudLetter = "C" | "R" | "U" | "D";

export function crudLetterOf(method: string): CrudLetter | undefined {
  switch (method) {
    case "POST":
      return "C";
    case "GET":
      return "R";
    case "PATCH":
      return "U";
    case "DELETE":
      return "D";
    default:
      return undefined;
  }
}

export type StatusGroup = "success" | "client-error" | "server-error";

export function statusGroupOf(status: number): StatusGroup | undefined {
  if (status >= 200 && status <= 299) {
    return "success";
  }
  if (status >= 400 && status <= 499) {
    return "client-error";
  }
  if (status >= 500 && status <= 599) {
    return "server-error";
  }
  return undefined;
}

export function whoShouldFix(status: number): "client" | "server" | undefined {
  const group = statusGroupOf(status);
  if (group === "client-error") {
    return "client";
  }
  if (group === "server-error") {
    return "server";
  }
  return undefined;
}

function methodOf(letter: CrudLetter): string {
  switch (letter) {
    case "C":
      return "POST";
    case "R":
      return "GET";
    case "U":
      return "PATCH";
    case "D":
      return "DELETE";
  }
}

export function restEndpoint(
  letter: CrudLetter,
  resource: string,
  id?: number,
): string {
  const path = id === undefined ? `/${resource}` : `/${resource}/${id}`;
  return `${methodOf(letter)} ${path}`;
}
