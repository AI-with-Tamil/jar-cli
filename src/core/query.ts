import type { ChatMessage } from "../api/types.js";
import { OpenRouterClient } from "../api/client.js";
import {
  runMessageLoop,
  type MessageLoopCallbacks,
} from "./messageLoop.js";

export class Conversation {
  private messages: ChatMessage[] = [];
  private client: OpenRouterClient;
  private model: string;

  constructor(client: OpenRouterClient, model: string) {
    this.client = client;
    this.model = model;
  }

  async send(
    userMessage: string,
    callbacks: MessageLoopCallbacks
  ): Promise<void> {
    const nextMessages: ChatMessage[] = [
      ...this.messages,
      {
        role: "user",
        content: userMessage,
      },
    ];

    this.messages = await runMessageLoop(
      this.client,
      nextMessages,
      this.model,
      callbacks
    );
  }

  getMessages(): ChatMessage[] {
    return [...this.messages];
  }
}
