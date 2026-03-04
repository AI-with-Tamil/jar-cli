import type { ToolCall, ChatMessage } from "../api/types.js";
import type { ToolResult } from "../tools/types.js";
import { getTool } from "../tools/index.js";

export interface ToolExecutionResult {
  toolCall: ToolCall;
  result: ToolResult;
  callSummary: string;
  resultSummary: string;
}

export function summarizeToolCall(toolCall: ToolCall): string {
  const tool = getTool(toolCall.function.name);

  if (!tool) {
    return `Unknown tool: ${toolCall.function.name}`;
  }

  let parsedArgs: Record<string, unknown>;
  try {
    parsedArgs = JSON.parse(toolCall.function.arguments);
  } catch {
    return `${tool.name} (invalid args)`;
  }

  try {
    return tool.renderToolCall(parsedArgs);
  } catch {
    return `${tool.name} (invalid args)`;
  }
}

export async function executeToolCalls(
  toolCalls: ToolCall[]
): Promise<{ messages: ChatMessage[]; results: ToolExecutionResult[] }> {
  const messages: ChatMessage[] = [];
  const results: ToolExecutionResult[] = [];

  for (const toolCall of toolCalls) {
    const tool = getTool(toolCall.function.name);

    let result: ToolResult;
    let callSummary: string;
    let resultSummary: string;

    if (!tool) {
      result = {
        output: `Unknown tool: ${toolCall.function.name}`,
        isError: true,
      };
      callSummary = summarizeToolCall(toolCall);
      resultSummary = result.output;
    } else {
      let parsedArgs: Record<string, unknown>;
      try {
        parsedArgs = JSON.parse(toolCall.function.arguments);
      } catch {
        result = {
          output: `Invalid JSON arguments: ${toolCall.function.arguments}`,
          isError: true,
        };
        callSummary = summarizeToolCall(toolCall);
        resultSummary = result.output;
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: result.output,
        });
        results.push({ toolCall, result, callSummary, resultSummary });
        continue;
      }

      callSummary = summarizeToolCall(toolCall);

      try {
        result = await tool.call(parsedArgs);
      } catch (error) {
        result = {
          output: formatToolError(tool.name, error),
          isError: true,
        };
      }

      try {
        resultSummary = tool.renderResult(result);
      } catch {
        resultSummary = result.output;
      }
    }

    messages.push({
      role: "tool",
      tool_call_id: toolCall.id,
      content: result.output,
    });

    results.push({ toolCall, result, callSummary, resultSummary });
  }

  return { messages, results };
}

function formatToolError(toolName: string, error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return `Tool ${toolName} failed: ${message}`;
}
