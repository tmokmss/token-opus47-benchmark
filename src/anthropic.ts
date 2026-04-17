import Anthropic from "@anthropic-ai/sdk";

export const MODELS = {
  "opus-4-6": "claude-opus-4-6",
  "opus-4-7": "claude-opus-4-7",
} as const;

export type ModelKey = keyof typeof MODELS;

// Lazy so that ANTHROPIC_API_KEY can be loaded by the entrypoint
// (process.loadEnvFile in index.ts) before the client is constructed.
// ESM hoists imports above any top-level statements, so a module-level
// `new Anthropic()` would run before the env file is read.
let _client: Anthropic | undefined;
function getClient(): Anthropic {
  if (!_client) _client = new Anthropic();
  return _client;
}

export interface CountTokensInput {
  messages: { role: "user" | "assistant"; content: string }[];
  system?: string;
  tools?: unknown[];
}

export async function countTokens(
  modelKey: ModelKey,
  input: CountTokensInput,
): Promise<number> {
  const params: Anthropic.MessageCountTokensParams = {
    model: MODELS[modelKey],
    messages: input.messages,
  };
  if (input.system) params.system = input.system;
  if (input.tools && input.tools.length > 0) {
    params.tools = input.tools as Anthropic.Tool[];
  }

  const response = await getClient().messages.countTokens(params);
  return response.input_tokens;
}
