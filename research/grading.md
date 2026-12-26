# Grading one relationship

[Relationship files](investigations/claims/README.md) · [Decision history](decisions/history.md) · [Source quality](provenance.md)

The graph uses one assessment per claim. It describes how far the cited evidence goes. These are categories, not probability estimates. A claim can be explicit within a record while the supposed connection to Sam remains very weak.

## Apply the same test each time

1. Write the exact proposition. Separate a named parent in a baptism from the proposed identity of a later adult.
2. Group dependent copies by event. Inspect the earliest available version and the best competing explanation. Record conflicting sources under `counterevidence`.
3. If a material conflict is unresolved use `disputed`. If evidence rules the identification out use `rejected`. Otherwise use the direct evidence categories for statements confined to one source and the inference categories for connections across records.
4. Write a specific reason, a gap or limitation where relevant and the evidence that would change the result. A missing search hit can exclude a candidate only if coverage and identity justify it.

| Graph status | When it applies | Evidence needed to go further |
|---|---|---|
| first-hand | Direct family knowledge, such as [C001](investigations/claims/C001.md). | Check a contemporary record for anything outside the witness’s direct knowledge. |
| recorded | The entry explicitly names the relationship, as in [C044](investigations/claims/C044.md). | Verify the reading and establish any identity across records independently. |
| reported | A family source asserts the relationship. | Seek a contemporary record that actually identifies both parties. |
| strong | Several identifying details agree and there is no substantive unresolved contradiction. | Test plausible namesakes and scrutinise source independence. |
| likely | The leading identification fits but a specific check remains. | Obtain the missing identifying link. |
| unproven | A proposal lacks evidence connecting the two people or appearances. | Find a record bridging the households. |
| weak | Indirect clues support the proposal but substantial alternatives remain. | Resolve the alternatives and supply an identifying detail. |
| very-weak | A speculative lead such as [Richard in the bond](investigations/claims/C046.md). | Require independent connecting evidence before including the person in the pedigree. |
| disputed | Competing readings or assignments materially disagree. | Inspect the original and explain which reading is better and why. |
| rejected | A specific match has been ruled out by identifiable evidence. | Preserve the disproof. Reopen only if new evidence explains the conflict. |

## Record a change

[baseline.json](decisions/baseline.json) freezes the initial 149 claim IDs, endpoints, relationship types and grades. Append a row to [changes.json](decisions/changes.json) for **each** new claim or grade change. Update the corresponding claim and citations in the graph. Keep previous decisions intact. Record reversals as new rows.

| Field | Requirement |
|---|---|
| claim | Stable C-number. Do not reuse it for a different person or relationship. |
| date and session | ISO date and the matching handover filename, such as `2026-12-26-02.md`. |
| from and to | Previous and new status. For a new claim use JSON null for `from` and include `subject`, `relation` and `object`. |
| sources | Nonempty list of source IDs cited by this claim. Include decisive contrary evidence. |
| reason | Explain what changed, why the old grade no longer fits, and how alternatives were tested. |

The checker replays decisions, validates sources and handovers, compares the result with the graph and checks tracked history for edits. In a files-only download the Git comparison is unavailable. Human review is still needed to assess the argument. When evidence merely confirms an existing assessment, add the citation and explain the unchanged grade in the session.
