/** The API refused, or could not be reached. `message` is written for the member. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** Undefined: the server could not be reached. */
    readonly status?: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

type Options = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Lets the request finish after the tab is closed. */
  keepalive?: boolean;
  /** Shown when the server gives no reason, or cannot be reached. */
  fallback: string;
};

/** Calls one of our API routes and returns its JSON body, or undefined when it is empty. */
export async function callApi<T = undefined>(
  path: `/api/${string}`,
  { method, body, keepalive, fallback }: Options,
): Promise<T> {
  const response = await fetch(path, {
    method,
    keepalive,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => undefined);
  const result = await response?.json().catch(() => undefined);
  if (!response?.ok) throw new ApiError(result?.error ?? fallback, response?.status, result?.code);
  return result;
}

/** What to show the member after a failed call. */
export const messageOf = (error: unknown, fallback: string) =>
  error instanceof ApiError ? error.message : fallback;
