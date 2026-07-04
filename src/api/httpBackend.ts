import type { SlotBackend } from "./backend";
import { fetchJson } from "./http";
import type { DoubleResponse, SpinResponse } from "./types";

export function createHttpBackend(baseUrl: string): SlotBackend {
  return {
    spin: (request, signal) =>
      fetchJson<SpinResponse>(`${baseUrl}/spin`, request, { signal }),
    double: (request, signal) =>
      fetchJson<DoubleResponse>(`${baseUrl}/double`, request, { signal }),
  };
}
