import type {
  ChatMessage,
  StreamToolCallDelta,
  ToolCall,
} from "../api/types.js";
import { OpenRouterClient } from "../api/client.js";
import { getToolDefinitions } from "../tools/index.js";
import { buildSystemPrompt } from "./systemPrompt.js";
import {
  executeToolCalls,
  type ToolExecutionResult,
} from "./toolExecutor.js";

export interface MessageLoopCallbacks {
  onToken: (token: string) => void;
  onToolStart: (toolCalls: ToolCall[]) => void;
  onToolResult: (results: ToolExecutionResult[]) => void;
  onComplete: (text: string) => void;
  onError: (error: Error) => void;
}

export async function runMessageLoop(
  client: OpenRouterClient,
  messages: ChatMessage[],
  model: string,
  callbacks: MessageLoopCallbacks
): Promise<ChatMessage[]> {
  const systemMessage: ChatMessage = {
    role: "system",
    content: buildSystemPrompt(),
  };

  const tools = getToolDefinitions();
  const conversationMessages = [...messages];
  let continueLoop = true;

  while (continueLoop) {
    try {
      let assistantText = "";
      const toolCallDeltas: Map<number, { id: string; name: string; arguments: string }> = new Map();

      const stream = client.streamChatCompletion({
        model,
        messages: [systemMessage, ...conversationMessages],
        tools: tools.length > 0 ? tools : undefined,
      });

      let finishReason: string | null = null;

      for await (const event of stream) {
        if (event.content) {
          assistantText += event.content;
          callbacks.onToken(event.content);
        }

        if (event.toolCalls) {
          for (const delta of event.toolCalls) {
            accumulateToolCallDelta(toolCallDeltas, delta);
          }
        }

        if (event.finishReason) {
          finishReason = event.finishReason;
        }
      }

      // Build the completed tool calls array
      const toolCalls: ToolCall[] = Array.from(toolCallDeltas.entries())
        .sort(([leftIndex], [rightIndex]) => leftIndex - rightIndex)
        .map(([, tc]) => ({
          id: tc.id,
          type: "function" as const,
          function: {
            name: tc.name,
            arguments: tc.arguments,
          },
        }));

      if (
        finishReason === "tool_calls" ||
        (toolCalls.length > 0 && finishReason !== "stop")
      ) {
        // Add assistant message with tool calls
        const assistantMessage: ChatMessage = {
          role: "assistant",
          content: assistantText || null,
          tool_calls: toolCalls,
        };
        conversationMessages.push(assistantMessage);

        callbacks.onToolStart(toolCalls);

        // Execute tools
        const { messages: toolMessages, results } =
          await executeToolCalls(toolCalls);

        conversationMessages.push(...toolMessages);
        callbacks.onToolResult(results);

        // Continue the loop for another round
      } else {
        // finish_reason is "stop" or no tool calls - we're done
        conversationMessages.push({
          role: "assistant",
          content: assistantText || null,
        });
        callbacks.onComplete(assistantText);
        continueLoop = false;
      }
    } catch (error) {
      callbacks.onError(
        error instanceof Error ? error : new Error(String(error))
      );
      continueLoop = false;
    }
  }

  return conversationMessages;
}

function accumulateToolCallDelta(
  accumulator: Map<number, { id: string; name: string; arguments: string }>,
  delta: StreamToolCallDelta
) {
  const existing = accumulator.get(delta.index);

  if (!existing) {
    accumulator.set(delta.index, {
      id: delta.id || "",
      name: delta.name || "",
      arguments: delta.arguments || "",
    });
  } else {
    if (delta.id) existing.id = delta.id;
    if (delta.name) existing.name = delta.name;
    if (delta.arguments) existing.arguments += delta.arguments;
  }
}
