import type { ProviderId } from "./types";

// Fail closed: add a model only after its provider/model identifier has been verified.
export const ALLOWED_MODELS: Record<ProviderId, readonly string[]> = {
  groq: ["openai/gpt-oss-20b", "openai/gpt-oss-120b", "qwen/qwen3.8-27b"],
  gemini: ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3.8-flash"],
  mistral: ["mistral-small-latest", "mistral-large-latest"],
  huggingface: [],
  openrouter: [],
};

export function isAllowedProviderModel(provider: ProviderId, model: string): boolean {
  return ALLOWED_MODELS[provider].includes(model);
}
