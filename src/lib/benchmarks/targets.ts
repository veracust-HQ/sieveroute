import { runProvider, type ProviderId } from "../providers";
import { openAiCompatible } from "../providers/openai-compatible";

const keyNames: Record<ProviderId, string> = {
  groq: "GROQ_API_KEY",
  gemini: "GEMINI_API_KEY",
  openrouter: "OPENROUTER_API_KEY",
  huggingface: "HUGGINGFACE_API_KEY",
  mistral: "MISTRAL_API_KEY",
};

export type BenchmarkTarget =
  | { provider: ProviderId; model: string; apiKey: string }
  | { provider: "local"; model: string; endpoint: string };

function localEndpoint(base = "http://127.0.0.1:11434/v1"): string {
  const url = URL.parse(base);
  if (
    !url || url.protocol !== "http:" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.username || url.password || url.search || url.hash
  ) {
    throw new Error("LOCAL_OPENAI_BASE_URL must be a loopback HTTP URL without credentials, query or fragment");
  }
  if (url.hostname === "localhost") url.hostname = "127.0.0.1";
  return url.origin + url.pathname.replace(/\/+$/, "") + "/chat/completions";
}

export function selectTargets(env: Readonly<Record<string, string | undefined>>): BenchmarkTarget[] {
  const targets: BenchmarkTarget[] = [];
  for (const entry of (env.BENCHMARK_MODELS ?? "").split(",").map(x => x.trim()).filter(Boolean)) {
    const i = entry.indexOf(":");
    if (i < 1) throw new Error("Invalid BENCHMARK_MODELS entry: " + entry);
    const provider = entry.slice(0, i);
    const model = entry.slice(i + 1).trim();
    if (!model) throw new Error("Unsupported provider/model: " + entry);
    if (provider === "local") {
      targets.push({ provider, model, endpoint: localEndpoint(env.LOCAL_OPENAI_BASE_URL) });
      continue;
    }
    if (!Object.hasOwn(keyNames, provider)) throw new Error("Unsupported provider/model: " + entry);
    const keyName = keyNames[provider as ProviderId];
    const apiKey = env[keyName];
    if (!apiKey) {
      process.stderr.write(`Skipping ${entry} (missing ${keyName})\n`);
      continue;
    }
    targets.push({ provider: provider as ProviderId, model, apiKey });
  }
  return targets;
}

export function runTarget(target: BenchmarkTarget, prompt: string, signal: AbortSignal, expectJson: boolean) {
  if (target.provider === "local") {
    return openAiCompatible({ provider: "local", model: target.model, prompt, signal }, target.endpoint);
  }
  return runProvider({ ...target, prompt, signal, expectJson });
}
