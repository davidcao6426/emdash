# CMP Prompt Builder

## Goal

Provide a deterministic CMP bootstrap prompt that combines:

- the policy base from `strato-execute-prompt.md`
- runtime Azure task context needed for agent startup

## Design

The prompt builder is split into two layers:

1. `buildCmpBootstrapPrompt`
- pure string builder
- deterministic section ordering
- no filesystem dependency

2. `CmpPromptService`
- loads `strato-execute-prompt.md`
- resolves the policy prompt path from:
  - explicit path
  - `EMDASH_CMP_POLICY_PROMPT`
  - known sibling CMP repo locations

## Runtime Context

The builder currently supports:

- Work Item ID
- title
- repo
- bucket
- branch
- target branch
- specRef
- acceptance criteria
- validation expectations

## Security

- PAT or token values are not part of the prompt builder contract
- the builder only accepts policy text plus task context
- the final prompt always reminds the agent not to surface secrets in prompts, logs, or summaries

## Intended Integration

Later CMP pickup flow should:

1. load Azure task context through AdoFlow
2. resolve the CMP policy prompt from the CMP repo
3. build the final startup prompt through `CmpPromptService`
4. store the result into task metadata and use it as the initial agent prompt
