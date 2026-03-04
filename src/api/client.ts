import type {
  ChatCompletionRequest,
  StreamEvent,
  StreamToolCallDelta,
} from "./types.js";

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

interface OpenRouterToolCallDelta {
  index: number;
  id?: string;
  function?: {
    name?: string;
    arguments?: string;
  };
}

interface OpenRouterChatCompletionChunk {
  choices: Array<{
    delta: {
      content?: string | null;
      tool_calls?: OpenRouterToolCallDelta[];
    };
    finish_reason: string | null;
  }>;
}

export class OpenRouterClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async *streamChatCompletion(
    request: ChatCompletionRequest
  ): AsyncGenerator<StreamEvent> {
    const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/AI-with-Tamil/jar-cli",
        "X-Title": "jar-cli",
      },
      body: JSON.stringify({ ...request, stream: true }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `OpenRouter API error (${response.status}): ${errorBody}`
      );
    }

    if (!response.body) {
      throw new Error("No response body received");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("data: ")) continue;

          const data = trimmed.slice(6);
          if (data === "[DONE]") return;

          try {
            const chunk = JSON.parse(data) as OpenRouterChatCompletionChunk;
            const choice = chunk.choices[0];

            if (!choice) {
              continue;
            }

            const toolCalls: StreamToolCallDelta[] | undefined =
              choice.delta.tool_calls?.map((toolCall) => ({
                index: toolCall.index,
                id: toolCall.id,
                name: toolCall.function?.name,
                arguments: toolCall.function?.arguments,
              }));

            yield {
              content: choice.delta.content ?? undefined,
              toolCalls,
              finishReason: choice.finish_reason,
            };
          } catch {
            // Skip malformed JSON chunks
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }
}
