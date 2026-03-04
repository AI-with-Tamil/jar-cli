# Jar Coder PRD

## Product Summary

Jar Coder is a terminal-first AI coding assistant for developers who want to inspect code, search repositories, edit files, and run shell commands without leaving the terminal.

The product should feel like a small, reliable application rather than a raw chat log. Its value comes from combining a constrained toolset, visible agent behavior, and a stable terminal interface.

## Problem Statement

Developers want AI assistance inside the terminal, but most current options fail in one of two ways:

- They behave like generic chat tools and do not integrate well with local coding workflows
- They provide strong capabilities, but hide tool actions, errors, and execution state behind opaque automation

Jar Coder should solve this by providing:

- A terminal-native coding workflow
- Visible tool execution and readable failures
- A stable transcript and input experience
- A codebase small enough to understand and extend

## Target Users

### Primary User

A developer who is comfortable in the terminal and wants direct help with local software engineering tasks.

Common traits:

- Works primarily from the shell
- Wants fast code inspection and lightweight editing
- Values clarity and trust over decorative UI
- Prefers tools that show their work

### Secondary User

A builder or learner studying how agent loops, local tools, and terminal UIs fit together.

Common traits:

- Wants an end-to-end reference implementation
- Prefers simple architecture over abstract frameworks
- Learns by tracing a working system

## Product Goals

### 1. Terminal-Native Workflow

The user should be able to ask for code exploration, file edits, and command execution without leaving the terminal.

### 2. Observable Agent Behavior

The user should be able to tell what the assistant is doing, which tools were used, and whether each step succeeded or failed.

### 3. Stable Application Feel

The interface should feel like a bounded terminal app with a persistent shell, transcript region, and input region.

### 4. Small, Teachable System

The implementation should remain small enough that a developer can follow the system from CLI startup through model streaming, tool execution, and UI rendering.

### 5. Disciplined Delivery

The product should be built through a repeatable engineering workflow rather than ad hoc implementation. Non-trivial work should be planned, implemented in bounded scope, verified with evidence, and iterated until done or blocked.

## Core User Workflows

### Ask a Coding Question

The user asks the assistant to explain a file, summarize a code path, or answer a technical question based on local project context.

### Search the Codebase

The user asks the assistant to find files, symbols, or text patterns. The assistant searches locally and responds with relevant results.

### Modify Code

The user asks the assistant to make a targeted code change. The assistant reads the relevant files, edits the necessary content, and reports the result.

### Run a Command

The user asks the assistant to execute a shell command. The assistant runs the command and returns stdout, stderr, or the failure state.

### Review Prior Activity

The user reviews the transcript to understand prompts, responses, tool calls, tool outputs, and visible error states.

## v1 Scope

Version 1 should include:

- CLI startup with model selection
- One active conversation per session
- Streaming assistant responses
- A local toolset for file reading, search, editing, writing, and shell commands
- A fixed terminal UI with transcript and input
- Visible tool execution and readable failures

## Functional Requirements

### Delivery Workflow

Non-trivial engineering tasks for Jar Coder must:

- Start with a concise plan
- Define success criteria before editing
- Define a verification approach before editing
- Produce verification evidence after changes
- Iterate when verification fails or reveals gaps

Task completion requires:

- the requested change is implemented
- the change is verified with available evidence
- remaining risks are reported clearly

### CLI

The system must:

- Start from a command-line entrypoint
- Accept a model override flag
- Validate required credentials before launching

### Conversation Loop

The system must:

- Maintain in-memory conversation state for the current session
- Send system, user, assistant, and tool messages to the model
- Stream assistant output into the interface
- Detect tool calls from the model
- Execute tools and continue the loop until completion

### Tool System

The system must:

- Register tools in one place
- Expose tool schemas in a structured format
- Support a minimal but useful local toolset:
  - `read`
  - `glob`
  - `grep`
  - `edit`
  - `write`
  - `bash`
- Return structured success and error results
- Avoid crashing the full session on tool validation or runtime failures

### Interface

The system must:

- Render user, assistant, tool, and error messages distinctly
- Show streaming response text
- Show when the assistant is thinking or executing tools
- Keep transcript and input in stable positions
- Support transcript scrolling

### Error Handling

The system must:

- Surface provider failures clearly
- Surface tool failures clearly
- Recover cleanly from ordinary errors without breaking the session shell

## Non-Functional Requirements

### Responsiveness

- Streaming should feel immediate
- Transcript updates should remain readable during long turns
- Tool execution states should remain visible during work

### Simplicity

- The codebase should stay small and navigable
- Core control flow should remain understandable without deep abstraction

### Reliability

- Common failures should become visible transcript events rather than crashes
- Resize behavior should remain predictable

### Transparency

- Tool actions should be visible
- Errors should be specific enough to debug

## Non-Goals

Jar Coder v1 is not intended to be:

- A cloud IDE
- A multi-user collaboration platform
- A full file tree explorer
- A background job system
- A desktop GUI outside the terminal
- A multi-provider orchestration framework
- A persistent project memory system

## Success Metrics

Jar Coder is successful when:

- A developer can complete common code inspection and editing tasks without leaving the terminal
- Users can understand what the assistant did by reading the transcript
- The app remains usable through common failure scenarios
- The codebase remains small enough to serve as a learning reference
- The engineering workflow remains systematic rather than exploratory and unbounded

## Risks and Open Questions

- How much safety and approval logic should exist for risky tool actions
- Whether exact-string editing is sufficient for early versions
- Whether conversation history should persist across sessions
- How much structure the agent should expose beyond tool-level visibility
- How to add capability without losing simplicity
- How much of the planning, verification, and iteration workflow should remain an engineering practice versus becoming first-class product behavior
