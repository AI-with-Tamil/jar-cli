# Jar Coder Architecture

## Purpose

This document describes how to build Jar Coder from scratch as a small, terminal-first AI coding assistant.

The architecture should optimize for:

- End-to-end simplicity
- Clear control flow
- Visible tool behavior
- Easy debugging

## Design Principles

### 1. Build Vertical Slices

Each milestone should deliver a complete user-visible flow, not just an internal layer.

### 2. Keep One Clear Agent Loop

There should be a single orchestration loop responsible for sending messages to the model, collecting streamed output, handling tool calls, executing tools, and continuing the turn.

### 3. Prefer Small Local Interfaces

Each subsystem should have a narrow interface:

- CLI starts the app
- UI captures input and renders state
- Conversation layer owns message history
- Model client streams completion data
- Tool executor validates and runs tools

### 4. Show Work

Tool execution, waiting states, and failures should be visible in the transcript rather than hidden behind internal logic.

### 5. Follow The Four-Phase Delivery Loop

Non-trivial engineering work on Jar Coder should follow:

1. Planning
2. Implementation
3. Verification
4. Iteration

This is a build discipline for the project itself. It prevents uncontrolled scope growth and keeps verification tied to explicit success criteria.

## Engineering Workflow Standard

### Planning

Before changing code:

- restate the task
- inspect relevant files and code paths
- identify constraints, assumptions, and risks
- define success criteria
- define the verification approach

### Implementation

During editing:

- make the smallest coherent change set
- follow local conventions
- avoid speculative refactors
- keep changes aligned with the plan

### Verification

After changes:

- run tests, type checks, builds, or targeted manual checks as appropriate
- provide evidence, not confidence language
- report remaining risks when verification is incomplete

### Iteration

If verification fails or reveals gaps:

- identify the failure clearly
- update the plan
- make the next bounded fix
- re-run verification

Stop only at `done`, `blocked`, or `needs user decision`.

## Subagent Standard

The main agent owns the task end-to-end.

Subagents may be used only for bounded work such as:

- codebase reconnaissance
- parallel exploration of isolated areas
- independent review
- debugging investigation

Subagents do not own the final plan, code changes, or verification judgment.

## Scope Control

Engineering work on Jar Coder should:

- read before writing
- prefer small, reversible changes
- avoid widening scope unless new evidence requires it
- call out scope expansion explicitly

If a discovered issue is larger than the requested task, stabilize the touched path first and defer broader cleanup.

## System Overview

Jar Coder should be composed of six major parts:

1. CLI bootstrap
2. Model provider client
3. Conversation state
4. Agent message loop
5. Tool registry and tool executor
6. Terminal UI

## Component Breakdown

### 1. CLI Bootstrap

Responsibilities:

- Parse command-line flags
- Validate required environment variables
- Construct the app with initial configuration

Inputs:

- CLI flags
- Environment variables

Outputs:

- App startup config

### 2. Model Provider Client

Responsibilities:

- Send chat completion requests
- Stream response chunks
- Normalize provider output for the rest of the system

Inputs:

- Model name
- Message history
- Tool definitions

Outputs:

- Streamed text deltas
- Tool call deltas
- Finish reason

### 3. Conversation State

Responsibilities:

- Store the current session's messages
- Append user, assistant, and tool messages in order
- Expose the current conversation to the agent loop

v1 decision:

- Session memory is in-memory only
- No persistence across runs

### 4. Agent Message Loop

Responsibilities:

- Send the current conversation plus system prompt to the model
- Stream assistant text into the UI
- Accumulate partial tool call data
- Execute tools when requested
- Append tool results to the conversation
- Repeat until the turn completes or fails

This is the core orchestration layer and should remain simple enough to trace from top to bottom.

### 5. Tool Registry and Tool Executor

Responsibilities:

- Register available tools
- Expose machine-readable tool definitions
- Validate tool arguments
- Execute tool calls
- Return structured results and readable summaries

v1 tool set:

- `read`
- `glob`
- `grep`
- `edit`
- `write`
- `bash`

### 6. Terminal UI

Responsibilities:

- Render the application frame
- Render transcript messages
- Render loading and tool execution states
- Capture user input
- Support transcript scrolling

The UI should stay intentionally narrow. It is a stable shell around the conversation loop, not a full terminal IDE.

## Turn Lifecycle

The intended flow for one user turn is:

1. User submits a message from the input area
2. The message is appended to conversation state
3. The agent loop sends system prompt, conversation history, and tool definitions to the model
4. Streamed assistant text is rendered live in the transcript
5. If the model emits tool calls, the loop accumulates them until the stream segment completes
6. The tool executor validates and runs the requested tools
7. Tool results are appended to the conversation and shown in the transcript
8. The agent loop continues with the updated message history
9. When the model returns a normal stop condition, the final assistant message is committed

## Data Model

### Message Types

The system should support these message roles:

- `system`
- `user`
- `assistant`
- `tool`

### Tool Definition

Each tool should expose:

- `name`
- `description`
- `input schema`
- `call()`
- `renderToolCall()`
- `renderResult()`

This keeps the model-facing definition and the user-facing transcript behavior aligned.

### Tool Result

Each tool result should include at least:

- `output`
- `isError`

The executor may add local metadata such as a call summary and result summary for display.

## Directory Shape

A clean greenfield layout would be:

```text
src/
  api/
    client.ts
    types.ts
  core/
    messageLoop.ts
    query.ts
    systemPrompt.ts
    toolExecutor.ts
  tools/
    index.ts
    types.ts
    read.ts
    glob.ts
    grep.ts
    edit.ts
    write.ts
    bash.ts
  ui/
    App.tsx
    REPL.tsx
    components/
      MessageList.tsx
      TextInput.tsx
      ToolResult.tsx
  index.ts
  main.ts
```

## Error Handling Strategy

### Provider Errors

Provider failures should become visible transcript errors. They should not leave the UI in a stuck loading state.

### Tool Validation Errors

Bad tool arguments should produce tool-level error messages rather than crash the turn.

### Tool Runtime Errors

Tool exceptions should be caught and reported as structured tool failures.

### UI Recovery

After a failed turn, the input should return to a usable state.

## State Model

At minimum, the UI should track:

- completed transcript messages
- currently streaming assistant text
- whether the model is thinking
- whether tools are executing

This is enough for v1. More complex phase tracking can wait.

## Security and Safety Assumptions

v1 safety is based primarily on transparency, not policy enforcement.

That means:

- tool usage is visible
- command output is visible
- failures are visible

It does not yet mean:

- permission prompts for every risky action
- sandbox enforcement
- policy-based command filtering

## Testing Strategy

### Unit Tests

Prioritize:

- tool registration
- tool argument validation
- tool executor behavior
- message loop edge cases

### Manual Acceptance Tests

Every milestone should include a manual run that validates:

- startup works
- prompting works
- streaming works
- tool calls are visible
- failures are readable

## Done Criteria

A task is only done when:

- the requested change is implemented
- the change is verified with available evidence
- the outcome and remaining risks are reported clearly

## Future Expansion Points

If the product evolves, the safest extension points are:

- additional providers behind the provider client boundary
- additional local tools behind the tool registry
- richer transcript states in the UI
- explicit planning and verification phases in the agent loop

These should only be added if the core loop remains easy to understand.
