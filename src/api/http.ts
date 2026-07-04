import { BackendError } from "./types";

export interface HttpRequestOptions {
  timeoutMs?: number;
  signal?: AbortSignal;
}

const DEFAULT_TIMEOUT_MS = 8000;

export async function fetchJson<TResponse>(
  url: string,
  body: unknown,
  options: HttpRequestOptions = {},
): Promise<TResponse> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, signal } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const abortListener = () => controller.abort();
  signal?.addEventListener("abort", abortListener);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new BackendError(
        `http_${response.status}`,
        `Request failed with status ${response.status}`,
      );
    }

    return (await response.json()) as TResponse;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new BackendError("timeout", "Request timeout. Please try again.");
    }
    if (error instanceof BackendError) {
      throw error;
    }
    throw new BackendError("network", "Network error. Please try again.");
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", abortListener);
  }
}
