# Editorial SQL work

Use `sql/<topic>/` for active editorial work: the proposal and any preflight,
verification, or supporting material needed to review and execute that exact
bundle. This folder is not used by the website or its build.

## Retained bundles

These four bundles have no saved local execution/completion record and remain
unchanged. Their current backend status has not been checked by this cleanup.

| Topic | Files retained |
| --- | --- |
| `blackwatch-ipa/` | Proposal, preflight, and verification SQL |
| `dead-source-links-2026-11-09/` | Citation-repair proposal and verification SQL |
| `hopfenreiter-day-source-permalink/` | Source-permalink proposal |
| `lemke-opening/` | Entry, review, proposal, preflight, and verification |

## Retention

On 2 December 2026, an explicitly requested cleanup removed completed SQL
scripts and routine results from 32 bundles after reviewing their saved local
execution and verification evidence. Research, source assessments, held
candidates, and map provenance were retained under the ignored
[`audits/editorial-research/`](../audits/editorial-research/README.md) archive.
The earlier folder-relocation index was removed with the completed work.

Keep unfinished proposals and unique research. After completion is established,
completed scripts and routine logs can be removed during an authorized cleanup;
move research worth retaining to `audits/editorial-research/<topic>/`.
Do not delete the separate execution-attempt guards in
`.cache/beer-entry-attempts/` when cleaning SQL files.

Create only the files needed for a task. New proposals use
`sql/<topic>/<descriptive-name>-proposal.sql`. Existing proposal ignore rules
also apply within topic folders. All backend actions, including reads, still
require the explicit conversational approval in [AGENTS.md](../AGENTS.md).
