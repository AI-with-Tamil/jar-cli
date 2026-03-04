# Jar Coder Milestones

## Planning Rule

Build Jar Coder in thin vertical slices.

Each milestone must have:

- a user-visible outcome
- a clear done condition
- a verification method

Do not build large internal layers without a usable end-to-end flow.

## Delivery Standard

Every non-trivial milestone task should follow:

1. Planning
2. Implementation
3. Verification
4. Iteration

### Planning

Before changing code:

- restate the task
- inspect relevant files
- identify constraints and risks
- define success criteria
- define the verification method

### Implementation

While changing code:

- keep scope bounded
- prefer the smallest coherent change set
- avoid unrelated cleanup

### Verification

After changing code:

- provide evidence through tests, checks, or targeted manual validation
- report commands run and results
- report remaining risks when verification is partial

### Iteration

If verification fails:

- identify the failure
- update the plan
- make the next bounded fix
- verify again

Stop only at `done`, `blocked`, or `needs decision`.

## Subagent Rule

Subagents are allowed only for bounded work such as reconnaissance, parallel exploration, review, or debugging investigation.

The main agent remains responsible for:

- the final plan
- the final change set
- the verification judgment
- the final summary

## Scope Control

For every milestone:

- read before writing
- prefer small, reversible changes
- avoid widening scope unless new evidence makes it necessary
- call out scope changes explicitly

## Milestone 0: Product Definition

### Goal

Define the product before writing code.

### Deliverables

- `PRD.md`
- `ARCHITECTURE.md`
- `MILESTONES.md`

### Acceptance Criteria

- Product scope is clear
- v1 goals and non-goals are explicit
- Main system components are defined
- Delivery order is defined

### Verification

- Review the three documents together for consistency

## Milestone 1: Bare CLI Bootstrap

### Goal

Start the application from the terminal with valid configuration.

### Scope

- CLI entrypoint
- model flag
- environment variable validation
- basic startup and exit path

### Acceptance Criteria

- The user can launch the program from the terminal
- Missing credentials produce a clear error
- The chosen model can be overridden by flag

### Verification

- Run the CLI with and without required environment variables

## Milestone 2: Plain Chat Loop

### Goal

Support a single prompt and streamed model response without tools.

### Scope

- provider client
- chat request handling
- streaming response handling
- simple transcript rendering

### Acceptance Criteria

- The user can send a message and receive a streamed response
- The UI stays usable during streaming
- Provider failures are shown clearly

### Verification

- Run a prompt manually and confirm streamed output appears in the transcript

## Milestone 3: First Tool End-to-End

### Goal

Prove the full model-to-tool-to-model loop with one safe tool.

### Scope

- tool registry
- tool schema exposure
- tool execution path
- `read` tool only

### Acceptance Criteria

- The model can request the `read` tool
- The tool runs successfully on a real file
- The tool result is shown in the transcript
- The assistant can continue after the tool result

### Verification

- Ask the assistant to inspect a known local file

## Milestone 4: Stable Terminal Shell

### Goal

Make the product feel like a bounded application instead of terminal output spam.

### Scope

- fixed app frame
- transcript region
- input region
- loading state
- resize handling

### Acceptance Criteria

- The transcript stays inside the app shell
- The input remains consistently available
- Long responses do not destroy layout stability

### Verification

- Run the app and test normal input, long output, and terminal resize behavior

## Milestone 5: Minimum Useful Toolset

### Goal

Expand from one tool to the smallest genuinely useful coding toolset.

### Scope

- `glob`
- `grep`
- `edit`
- `write`
- `bash`

Recommended order:

1. `glob`
2. `grep`
3. `edit`
4. `write`
5. `bash`

### Acceptance Criteria

- The assistant can search for files and text
- The assistant can make targeted edits
- The assistant can create a file
- The assistant can run shell commands and return results

### Verification

- Run one manual task per tool using real repository files

## Milestone 6: Observability and Trust

### Goal

Make agent behavior visible enough that the user can understand what happened.

### Scope

- tool call summaries
- tool result summaries
- visible thinking state
- visible tool execution state
- readable error presentation

### Acceptance Criteria

- Users can tell which tool ran
- Users can see whether it succeeded or failed
- Failure output is readable without inspecting logs

### Verification

- Run successful and failing tool scenarios and inspect the transcript

## Milestone 7: Robust Error Handling

### Goal

Keep ordinary failures from breaking the session.

### Scope

- provider failure handling
- bad tool argument handling
- malformed tool call handling
- shell timeout handling
- UI state recovery after failure

### Acceptance Criteria

- Common failures become visible messages
- The interface does not remain stuck in loading mode
- The next user prompt can still be submitted after failure

### Verification

- Trigger controlled failure cases and confirm the app recovers

## Milestone 8: Verification Discipline

### Goal

Add enough automated and manual checks that the system can be changed safely.

### Scope

- unit tests for tool registry and tool execution
- tests for core loop edge cases
- a manual smoke-test checklist for the full app

### Acceptance Criteria

- Core behaviors have basic automated coverage
- A documented smoke test exists for the product
- Releases can be checked with a repeatable verification routine

### Verification

- Run the test suite
- Run the smoke test checklist

## Milestone 9: v1 Release Readiness

### Goal

Prepare the product for initial release as a small but coherent coding assistant.

### Scope

- documentation cleanup
- install and usage instructions
- known limitations
- basic release packaging

### Acceptance Criteria

- A new user can install and run the product
- The product scope is documented honestly
- Known limitations are visible

### Verification

- Follow installation steps from a clean environment

## Defer Until After v1

Do not prioritize these before the core loop is stable:

- multi-agent orchestration
- long-term memory
- complex diff engines
- approval systems for every action
- multiple providers
- background jobs
- advanced theming

## Execution Principle

At the end of each milestone, ask:

- Is there a real user-visible improvement
- Is the system still easy to explain
- Was the milestone verified with evidence

If any answer is no, do not move on yet.

Milestone completion also requires:

- the scoped work is implemented
- verification evidence exists
- remaining risks are reported clearly
