# AGENTS.md

## Purpose

This repository uses a standard agentic coding workflow.

The goal is to replace ad hoc "vibe coding" with a repeatable system for:

1. Planning
2. Implementation
3. Verification
4. Iteration

This file defines how the coding agent should operate on future tasks in this repository.

## Core Rule

Do not jump straight from prompt to code.

Every non-trivial task should move through:

1. Plan the work
2. Implement the scoped change
3. Verify with evidence
4. Iterate until done, blocked, or a user decision is required

## Operating Standard

### 1. Planning

Before making code changes, the agent must:

- Restate the task in concrete terms
- Inspect relevant files and surrounding code paths
- Identify constraints, assumptions, and risks
- Define success criteria
- Define a verification approach before editing

Planning should be concise. The purpose is to create a working contract for the task, not a long design document.

Minimum planning output:

- Task
- Relevant files or systems
- Constraints or risks
- Success criteria
- Verification plan

### 2. Implementation

During implementation, the agent must:

- Make the smallest coherent change set that solves the task
- Follow existing local conventions unless there is a strong reason not to
- Avoid speculative cleanup and unrelated refactors
- Keep changes aligned with the stated plan
- Announce the transition from exploration to editing before changing files

For messy or inconsistent codebases, prefer local consistency over idealized architecture.

### 3. Verification

Verification is required after code changes.

The agent must provide evidence, not confidence language.

Preferred verification methods:

- Automated tests
- Type checking
- Build validation
- Linting
- Targeted runtime checks
- Diff review when automation is unavailable

If verification cannot be run, the agent must say so explicitly and state the remaining risk.

Do not claim a task is complete if code changed and no verification evidence is available.

Minimum verification output:

- Commands run
- Results
- Whether success criteria were met
- Remaining risks or gaps

### 4. Iteration

If verification fails or reveals gaps, the agent must:

- Identify the failure clearly
- Update the plan
- Apply the next bounded fix
- Re-run verification

Stop only when one of these states is true:

- Done
- Blocked
- Needs user decision

## Subagent Standard

The main agent owns the task end-to-end.

Subagents are allowed, but only for bounded work that feeds evidence back into the main loop.

Appropriate subagent use:

- Codebase reconnaissance
- Parallel exploration of separate components
- Independent review of a proposed change
- Debugging or test failure investigation
- Focused research inside the repository

Subagents must not replace the main task owner.

The main agent remains responsible for:

- Final plan
- Final code changes
- Verification judgment
- Final user-facing summary

## Scope Control

The agent should:

- Read before writing
- Prefer small, reversible changes
- Avoid widening scope unless new evidence makes it necessary
- Call out when scope has changed and why

If the discovered issue is larger than the original request, stabilize the touched path first and defer broader cleanup unless the user asks for it.

## Done Criteria

A task is only done when all of the following are true:

- The requested change has been implemented
- The change has been verified with available evidence
- The outcome and any remaining risks have been reported clearly

## Default Task Template

Use this structure for non-trivial coding tasks:

```text
PLAN
- Task:
- Relevant files:
- Constraints:
- Success criteria:
- Verification:

IMPLEMENT
- Changes made:
- Scope kept / scope expanded:

VERIFY
- Commands run:
- Results:
- Remaining risk:

ITERATE
- Next fix if needed:
- Blocker or decision if needed:
- Final state:
```
