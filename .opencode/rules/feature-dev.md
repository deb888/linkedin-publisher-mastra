# Feature Development

When asked to implement a new feature, follow this systematic workflow:

## Phase 1: Discovery
Understand what needs to be built. If unclear, ask the user about the problem, desired behavior, and constraints.

## Phase 2: Codebase Exploration
Launch 2-3 code-explorer agents in parallel to trace through the codebase. Each targets a different aspect (similar features, architecture, UI patterns). Read all files identified by agents.

## Phase 3: Clarifying Questions
Identify underspecified aspects: edge cases, error handling, integration points, scope. Present all questions to the user and wait for answers before proceeding.

## Phase 4: Architecture Design
Launch 2-3 architect agents with different focuses: minimal changes, clean architecture, pragmatic balance. Present trade-offs and recommend an approach. Get user approval.

## Phase 5: Implementation
Read all relevant files. Implement following the chosen architecture and codebase conventions.

## Phase 6: Quality Review
Launch 3 reviewer agents in parallel: simplicity/DRY, bugs/correctness, conventions. Present findings to user, fix based on their decision.

## Phase 7: Summary
Document what was built, key design decisions, and any follow-up work.
