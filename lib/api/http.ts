import { DEFAULT_TIMEOUT } from "./config";

const NOT_FOUND = 404;
const TOO_MANY_REQUESTS = 429;

/** A failed request, with a message that can be shown to the player. */
export class HttpError extends Error {
  constructor(
    message: string,
    /** Absent when no answer came at all. */
    readonly status?: number
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const isNotFound = (error: unknown): boolean =>
  error instanceof HttpError && error.status === NOT_FOUND;

interface RequestOptions {
  errorMessage: string;
  notFoundMessage?: string;
  params?: Record<string, string | number | boolean>;
  timeout?: number;
  /** Sent as JSON with POST; without it the request is a GET. */
  body?: unknown;
}

const getUrl = (url: string, params: RequestOptions["params"] = {}): string => {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)])
  ).toString();
  return query ? `${url}?${query}` : url;
};

const getMessage = (
  status: number,
  { errorMessage, notFoundMessage }: RequestOptions
): string => {
  if (status === NOT_FOUND) return notFoundMessage ?? errorMessage;
  if (status === TOO_MANY_REQUESTS) {
    return "Too many requests. Please try again in a moment.";
  }
  return errorMessage;
};

/** Loads JSON from an API; every failure is an HttpError. */
export async function getJson<T>(url: string, options: RequestOptions): Promise<T> {
  const signal = AbortSignal.timeout(options.timeout ?? DEFAULT_TIMEOUT);
  try {
    const response = await fetch(getUrl(url, options.params), {
      signal,
      ...(options.body !== undefined && {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options.body),
      }),
    });
    if (!response.ok) {
      throw new HttpError(getMessage(response.status, options), response.status);
    }
    return await response.json();
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(
      signal.aborted
        ? "Request timed out. Please try again."
        : options.errorMessage
    );
  }
}

/** Like getJson, but null when the API answers 404: there is no such data. */
export async function getJsonOrNull<T>(
  url: string,
  options: RequestOptions
): Promise<T | null> {
  try {
    return await getJson<T>(url, options);
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}
