/** Calls the SalonBook server. Use from the browser only. */

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

/** Every error from the server has a message, and sometimes the field it belongs to. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly field?: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// The token lives in memory only, never in localStorage, and lasts 15 minutes.
let token: { value: string; expiresAt: number } | undefined;
let pending: Promise<string | undefined> | undefined;

/** Call after signing in or out, so the next request belongs to the right person. */
export function forgetToken() {
  token = undefined;
  pending = undefined;
}

function readExpiry(jwt: string) {
  try {
    const payload = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return Number(JSON.parse(atob(payload)).exp) * 1000;
  } catch {
    return 0;
  }
}

async function getToken() {
  // Ask for a new one shortly before the old one runs out.
  if (token && token.expiresAt - 30_000 > Date.now()) return token.value;

  pending ??= fetch("/api/auth/token")
    .then(async (response) => {
      if (!response.ok) return undefined;
      const { token: value } = (await response.json()) as { token: string };
      token = { value, expiresAt: readExpiry(value) };
      return value;
    })
    .catch(() => undefined)
    .finally(() => {
      pending = undefined;
    });
  return pending;
}

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  /** Sent as JSON, unless it's FormData. */
  body?: unknown;
  /** Set to false for public routes, so visitors don't ask for a token. */
  auth?: boolean;
  signal?: AbortSignal;
};

export async function api<Result>(path: string, options: ApiOptions = {}): Promise<Result> {
  const response = await send(path, options);
  if (response.status !== 401 || options.auth === false) return read<Result>(response);

  // The token may have just expired. Try once more with a new one.
  forgetToken();
  return read<Result>(await send(path, options));
}

async function send(path: string, { method = "GET", body, auth = true, signal }: ApiOptions) {
  const headers = new Headers();
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers.set("Content-Type", "application/json");

  if (auth) {
    const value = await getToken();
    if (value) headers.set("Authorization", `Bearer ${value}`);
  }

  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, "We couldn't reach SalonBook. Check your connection, then try again.");
  }
}

async function read<Result>(response: Response): Promise<Result> {
  if (response.status === 204) return undefined as Result;

  const data = await response.json().catch(() => undefined);
  if (response.ok) return data as Result;

  throw new ApiError(
    response.status,
    data?.message ?? "Something went wrong. Try again.",
    data?.field,
    data?.code,
  );
}
