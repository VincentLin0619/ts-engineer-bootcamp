// Reference solution for exercise 03.

export type Endpoint = { method: string; path: string; status: number };

export function contractFor(resource: string): Endpoint[] {
  const many = `/${resource}`;
  const one = `/${resource}/:id`;
  return [
    { method: "POST", path: many, status: 201 },
    { method: "GET", path: many, status: 200 },
    { method: "GET", path: one, status: 200 },
    { method: "PATCH", path: one, status: 200 },
    { method: "DELETE", path: one, status: 204 },
  ];
}

export function formatContract(endpoints: readonly Endpoint[]): string[] {
  return endpoints.map(
    (endpoint) => `${endpoint.method} ${endpoint.path} → ${endpoint.status}`,
  );
}
