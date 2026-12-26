import type { ExtensionAPI, ProviderModelConfig } from "@earendil-works/pi-coding-agent";

type ChatModelConfig = Extract<ProviderModelConfig, { type?: "chat" }>;

const PROVIDER_ID = "venice";
const BASE_URL = "https://api.venice.ai/api/v1";
const MODELS_URL = `${BASE_URL}/models?type=text`;

interface VenicePrice {
  usd?: number;
}

interface VeniceExtendedPricing {
  context_token_threshold?: number;
  input?: VenicePrice;
  output?: VenicePrice;
  cache_input?: VenicePrice;
  cache_write?: VenicePrice;
}

interface VenicePricing {
  input?: VenicePrice;
  output?: VenicePrice;
  cache_input?: VenicePrice;
  cache_write?: VenicePrice;
  extended?: VeniceExtendedPricing;
}

interface VeniceCapabilities {
  supportsVision?: boolean;
  supportsReasoning?: boolean;
  supportsReasoningEffort?: boolean;
  reasoningEffortOptions?: string[];
  supportsE2EE?: boolean;
}

interface VeniceModelSpec {
  name?: string;
  availableContextTokens?: number;
  maxCompletionTokens?: number;
  offline?: boolean;
  capabilities?: VeniceCapabilities;
  pricing?: VenicePricing;
}

interface VeniceModel {
  id?: string;
  context_length?: number;
  model_spec?: VeniceModelSpec;
}

function usd(price: VenicePrice | undefined): number {
  return typeof price?.usd === "number" && Number.isFinite(price.usd) ? price.usd : 0;
}

function positiveNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
}

function buildThinkingLevelMap(options: readonly string[]): NonNullable<ChatModelConfig["thinkingLevelMap"]> {
  const supported = new Set(options);
  const map: NonNullable<ChatModelConfig["thinkingLevelMap"]> = {
    off: supported.has("none") ? "none" : null,
    minimal: supported.has("minimal") ? "minimal" : null,
    low: supported.has("low") ? "low" : null,
    medium: supported.has("medium") ? "medium" : null,
    high: supported.has("high") ? "high" : null,
  };
  if (supported.has("xhigh")) map.xhigh = "xhigh";
  if (supported.has("max")) map.max = "max";
  return map;
}

function toModelConfig(model: VeniceModel): ChatModelConfig | undefined {
  const id = model.id;
  if (typeof id !== "string" || id.length === 0) return undefined;
  const spec = model.model_spec ?? {};
  const caps = spec.capabilities ?? {};
  if (spec.offline === true || caps.supportsE2EE === true || id.startsWith("e2ee-")) return undefined;

  const pricing = spec.pricing ?? {};
  const extended = pricing.extended;
  const extendedThreshold = positiveNumber(extended?.context_token_threshold);
  const reasoning = caps.supportsReasoning === true;
  const effortOptions = Array.isArray(caps.reasoningEffortOptions) ? caps.reasoningEffortOptions : [];
  const thinkingLevelMap = reasoning && effortOptions.length > 0 ? buildThinkingLevelMap(effortOptions) : undefined;

  return {
    type: "chat",
    id,
    name: typeof spec.name === "string" && spec.name.length > 0 ? spec.name : id,
    reasoning,
    ...(thinkingLevelMap ? { thinkingLevelMap } : {}),
    input: caps.supportsVision === true ? ["text", "image"] : ["text"],
    cost: {
      input: usd(pricing.input),
      output: usd(pricing.output),
      cacheRead: usd(pricing.cache_input),
      cacheWrite: usd(pricing.cache_write),
      ...(extendedThreshold && extended
        ? {
            tiers: [
              {
                inputTokensAbove: extendedThreshold,
                input: usd(extended.input),
                output: usd(extended.output),
                cacheRead: usd(extended.cache_input),
                cacheWrite: usd(extended.cache_write),
              },
            ],
          }
        : {}),
    },
    contextWindow: positiveNumber(spec.availableContextTokens) ?? positiveNumber(model.context_length) ?? 128000,
    maxTokens: positiveNumber(spec.maxCompletionTokens) ?? 16384,
    ...(reasoning && caps.supportsReasoningEffort === false
      ? { compat: { supportsReasoningEffort: false } }
      : {}),
  };
}

function parseResponse(value: unknown): VeniceModel[] {
  if (typeof value !== "object" || value === null || !("data" in value)) {
    throw new Error("Venice models response has no data array");
  }
  const data = (value as { data?: unknown }).data;
  if (!Array.isArray(data)) {
    throw new Error("Venice models response has no data array");
  }
  return data.filter((entry): entry is VeniceModel => typeof entry === "object" && entry !== null);
}

function restoreModels(stored: readonly unknown[] | undefined): ChatModelConfig[] {
  if (!stored) return [];
  const models: ChatModelConfig[] = [];
  for (const entry of stored) {
    if (typeof entry !== "object" || entry === null) continue;
    const candidate = entry as Partial<ChatModelConfig>;
    if (typeof candidate.id !== "string") continue;
    if (typeof candidate.reasoning !== "boolean") continue;
    if (typeof candidate.contextWindow !== "number" || typeof candidate.maxTokens !== "number") continue;
    if (!Array.isArray(candidate.input) || !candidate.cost) continue;
    models.push({
      type: "chat",
      id: candidate.id,
      name: typeof candidate.name === "string" ? candidate.name : candidate.id,
      reasoning: candidate.reasoning,
      ...(candidate.thinkingLevelMap ? { thinkingLevelMap: candidate.thinkingLevelMap } : {}),
      input: candidate.input,
      cost: candidate.cost,
      contextWindow: candidate.contextWindow,
      maxTokens: candidate.maxTokens,
      ...(candidate.compat ? { compat: candidate.compat } : {}),
    });
  }
  return models;
}

export default function (pi: ExtensionAPI) {
  pi.registerProvider(PROVIDER_ID, {
    name: "Venice AI",
    baseUrl: BASE_URL,
    apiKey: "$VENICE_API_KEY",
    api: "openai-completions",
    models: [],
    async refreshModels(context) {
      const restored = restoreModels(context.stored?.models);
      if (!context.allowNetwork || context.signal.aborted) return restored;

      const credential = context.credential;
      const apiKey =
        credential?.type === "api_key" && typeof credential.key === "string" && credential.key.length > 0
          ? credential.key
          : process.env.VENICE_API_KEY;
      const headers: Record<string, string> = { accept: "application/json" };
      if (apiKey) headers.authorization = `Bearer ${apiKey}`;

      const response = await fetch(MODELS_URL, { headers, signal: context.signal });
      if (!response.ok) {
        throw new Error(`Venice models request failed: HTTP ${response.status}`);
      }
      const models = parseResponse(await response.json())
        .map(toModelConfig)
        .filter((model): model is ChatModelConfig => model !== undefined);
      if (models.length === 0) {
        throw new Error("Venice models response contained no usable models");
      }

      await context.publish({
        persist: {
          models: models.map((model) => ({
            ...model,
            type: "chat" as const,
            provider: PROVIDER_ID,
            api: "openai-completions" as const,
            baseUrl: BASE_URL,
          })),
          checkedAt: Date.now(),
        },
      });
      return models;
    },
  });
}
