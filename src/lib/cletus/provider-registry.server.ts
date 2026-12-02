/**
 * Cletus MAS Inference Provider & Harness Registry
 * Explicitly registers NVIDIA NIM as the Primary Native Inference Substrate
 * alongside auxiliary harness providers (OpenRouter, OpenAI, Anthropic, DeepSeek).
 */

export interface InferenceProviderConfig {
  id: "nvidia" | "openrouter" | "openai" | "anthropic" | "deepseek";
  name: string;
  isPrimary: boolean;
  supportsToolCalling: boolean;
  supportsVision: boolean;
  supportsAudioSTT: boolean;
  supportsAudioTTS: boolean;
  primaryModel: string;
  envApiKeyVar: string;
  baseUrl: string;
}

export const INFERENCE_PROVIDERS: Record<string, InferenceProviderConfig> = {
  nvidia: {
    id: "nvidia",
    name: "NVIDIA NIM (Native Sovereign Provider)",
    isPrimary: true,
    supportsToolCalling: true,
    supportsVision: true,
    supportsAudioSTT: true,
    supportsAudioTTS: true,
    primaryModel: "nvidia/llama-3.3-nemotron-super-49b-v1",
    envApiKeyVar: "NVIDIA_API_KEY",
    baseUrl: "https://ai.api.nvidia.com/v1",
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter Harness Provider",
    isPrimary: false,
    supportsToolCalling: true,
    supportsVision: true,
    supportsAudioSTT: false,
    supportsAudioTTS: false,
    primaryModel: "deepseek/deepseek-r1",
    envApiKeyVar: "OPENROUTER_API_KEY",
    baseUrl: "https://openrouter.ai/api/v1",
  },
  openai: {
    id: "openai",
    name: "OpenAI Direct Provider",
    isPrimary: false,
    supportsToolCalling: true,
    supportsVision: true,
    supportsAudioSTT: true,
    supportsAudioTTS: true,
    primaryModel: "gpt-4o",
    envApiKeyVar: "OPENAI_API_KEY",
    baseUrl: "https://api.openai.com/v1",
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic Claude Provider",
    isPrimary: false,
    supportsToolCalling: true,
    supportsVision: true,
    supportsAudioSTT: false,
    supportsAudioTTS: false,
    primaryModel: "claude-3-5-sonnet-20241022",
    envApiKeyVar: "ANTHROPIC_API_KEY",
    baseUrl: "https://api.anthropic.com/v1",
  },
};

export function getPrimaryInferenceProvider(): InferenceProviderConfig {
  return INFERENCE_PROVIDERS.nvidia;
}

export function listInferenceProviders(): InferenceProviderConfig[] {
  return Object.values(INFERENCE_PROVIDERS);
}
