/** `{ error }` with a message written for the member: the forms show it as it is. */
export const errorResponse = (status: number, error: string) =>
  Response.json({ error }, { status });

export const emptyResponse = (status: 200 | 204 | 404 = 204) => new Response(null, { status });
