import type { SlotGameDefinition } from "@/engine/types";
import type {
  DoubleRequest,
  DoubleResponse,
  SpinRequest,
  SpinResponse,
} from "./types";
import { createMockBackend } from "./mockBackend";
import { createHttpBackend } from "./httpBackend";

export interface SlotBackend {
  spin(request: SpinRequest, signal?: AbortSignal): Promise<SpinResponse>;
  double(request: DoubleRequest, signal?: AbortSignal): Promise<DoubleResponse>;
}

export interface BackendConfig {
  useMock: boolean;
  baseUrl?: string;
}

const DEFAULT_CONFIG: BackendConfig = {
  useMock: process.env.NEXT_PUBLIC_USE_MOCK !== "0",
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
};

export function createBackend(
  gameDef: SlotGameDefinition,
  config: BackendConfig = DEFAULT_CONFIG,
): SlotBackend {
  if (config.useMock) {
    return createMockBackend(gameDef);
  }

  return createHttpBackend(config.baseUrl ?? "/api");
}
