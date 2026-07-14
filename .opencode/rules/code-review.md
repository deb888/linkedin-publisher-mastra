# Code Review PR

When asked to code review a pull request, follow this workflow:

## Steps

1. **Eligibility check** — Verify the PR is not closed, not a draft, needs review, and hasn't already been reviewed.

2. **Find project rules** — Locate any `AGENTS.md` or `CLAUDE.md` files relevant to the changed directories.

3. **Summarize the PR** — View the PR and return a summary of the change.

4. **Parallel review (5 agents)**:
   - Agent #1: Audit CLAUDE.md/AGENTS.md compliance
   - Agent #2: Scan for obvious bugs (changes only, no extra context)
   - Agent #3: Read git blame + history for context
   - Agent #4: Check previous PRs touching these files
   - Agent #5: Verify code comment compliance

5. **Score each issue** (0–100 scale):
   - 0: False positive
   - 25: Possible but unverified
   - 50: Real but minor
   - 75: Highly confident, important
   - 100: Absolutely certain

6. **Filter** — Keep only issues scored ≥80. Stop if none remain.

7. **Re-check eligibility**.

8. **Comment** — Use `gh` to post results. Keep brief, no emojis, link code with full SHAs.

## False Positive Examples

- Pre-existing issues
- Apparent bugs that aren't actually bugs
- Pedantic nitpicks a senior engineer wouldn't call out
- Issues a linter/typechecker would catch
- General quality concerns (coverage, security, docs) unless in CLAUDE.md
- Changes that are likely intentional

## Notes

- Use `gh` for all GitHub interactions
- Make a todo list first
- Always cite and link each issue with full commit SHA
- Do not run build/typecheck — CI handles that
