# CMP AdoFlow Command Runner Note

This note records what the command runner story implements.

## Implemented in this story

- `AdoFlowService` can build command specs for:
  - `priority`
  - `breakdown`
  - `task-lock`
  - `pr`
  - `link`
  - `design-sync`
- `AdoFlowService` can execute commands through `dotnet run --project ...`
- stdout JSON is parsed into typed results
- command failures are normalized into error kinds:
  - `auth_error`
  - `command_not_found`
  - `invalid_json`
  - `timeout`
  - `ado_validation_error`
  - `ado_conflict`
  - `unknown_error`
- command output is truncated before logging to reduce noisy diagnostics

## Not implemented in this story

- IPC exposure to renderer
- task pickup integration
- board loading integration
- PR action UI wiring
- retry policy beyond basic normalization

## Validation performed

- focused `vitest` coverage for:
  - command spec building
  - successful JSON parsing
  - invalid JSON normalization
  - lock conflict normalization
  - timeout normalization

## Next story

The next story should wire this service into the main-process flow used by CMP task pickup and bootstrap.
