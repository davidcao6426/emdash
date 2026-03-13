# CMP execution evidence

CMP-backed tasks store structured local execution evidence in `tasks.metadata.cmp.evidence`.

## Shape

- `validationRuns[]`
  - One entry per build, test, lint, or validation command.
  - Stores command, status, timestamps, and a short summary.
- `selfReview`
  - Stores the latest structured self-review summary separately from validation commands.
  - Keeps findings reusable for PR summary generation without scraping terminal output.
- `updatedAt`
  - Tracks the latest structured evidence write.

## Persistence rules

- Evidence lives inside existing task metadata, so no schema migration is required.
- Raw terminal logs remain in their existing session/log paths; structured evidence only stores concise summaries.
- New validation runs append to `validationRuns`.
- New self-review writes replace the previous `selfReview` block.

## Reuse

Future PR body or review-summary generation can read a single source:

- `task.metadata.cmp.evidence.validationRuns`
- `task.metadata.cmp.evidence.selfReview`
