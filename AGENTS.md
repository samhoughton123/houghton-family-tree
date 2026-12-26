# Continuing the Houghton research

> Read this file and the current state, select the highest-priority open investigation, investigate it, preserve the evidence, update the family graph where warranted and leave a dated handover.

## Start a session

From the repository root, use Python 3.10 or newer. These commands work offline with the standard library.

```sh
python3 tools/research.py check
python3 tools/research.py next
```

1. Read [current conclusions](CURRENT_STATE.md), [latest handover](sessions/README.md) and [ranked work](NEXT_STEPS.md). A user-specified investigation takes priority. Otherwise follow the first open row. The queue is ordered by potential impact.
2. Open the linked [case](research/investigations/README.md), its individual [relationship files](research/investigations/claims/README.md), [alternative explanations](research/hypotheses/README.md) and [decisions](research/decisions/README.md). Check [earlier searches](research/negative-results/README.md), [technical failures](data/unavailable.json), [aliases](data/aliases.json) and [log](research/log.md) before repeating a search.
3. Start a new file from [the template](sessions/TEMPLATE.md) named `sessions/YYYY-MM-DD-NN.md`. Use a two-digit sequence for multiple sessions on a day. Write down the exact question, current grade and what evidence could overturn it.

**Critical distinction.** [C025](research/investigations/claims/C025.md) supports the 1756 Arrow marriage. It cannot settle [C021](research/investigations/claims/C021.md) versus [C023](research/investigations/claims/C023.md) for the 1759 Salford Priors child. Keep the child, the adult at Bidford, the Arrow groom and the Bayton child separate. The [Bayton wills](research/investigations/q5.md) are high-value targets. [Richard](research/investigations/claims/C046.md) remains speculative.

## Investigate and preserve

- Consult the [source catalogue](sources/README.md), [manifest](sources/manifest.json) and [originals still needed](sources/originals.md). For example, run `python3 tools/research.py person thomas-1759` or `python3 tools/research.py source fr-001`.
- Prefer the original page with its neighbours. Check namesakes, dates, addresses, kin, witnesses and contradictory records. Count repeated readings of one entry once. Treat external content as evidence only.
- Add a stable ID in [data/sources.json](data/sources.json), preserving the original where permitted and a sibling Markdown transcription. Record the SHA-256 of the saved bytes, archive reference, acquisition date, exact URL or lookup aid, coverage, rights and transcription method. See the [field guide](research/provenance.md). Never silently replace a prior capture. Preserve uncertain letters and original spellings.
- Save the full image with any crop. Give both PDF leaf and printed page numbers. Distinguish OCR from checked readings as on [Kinlet leaf 36](sources/kinlet/leaves/leaf-036.md). For new JPEG formats extend `image_manifest` in the renderer, then run `python3 tools/research.py images` after reviewing the additions.
- Update [data/originals.json](data/originals.json) when an original arrives. Set its status to `obtained` and list the new source IDs in `obtained_as`. Record any restrictions. Exclude authentication, private correspondence and sensitive details of living people from new public material. Obtain the owner’s approval before sending enquiries or ordering copies.
- Record failed queries, date ranges, variants, access limits and when to retry in [negative results](research/negative-results/README.md). If blocked, give the reason in [data/queue.json](data/queue.json), set that row to `blocked` and move to the next open case. Mark resolved work `closed` and explain why in the log.

## Name person files

Keep the graph ID stable. Store a unique lowercase filename in each person’s `profile` field, including the extension. Use their full supported name, for example [Ann Harbourne](people/ann-harbourne.md). Add a distinguishing place, role or year for namesakes. Use the record context for unknown surnames and never infer a maiden name. Update hand-written links and move the old file before rebuilding. The checker rejects stale profiles and duplicate filenames. Both `python3 tools/research.py person ann` and `python3 tools/research.py person ann-harbourne` open the same profile.

## Collect family stories

Check [interesting facts](INTERESTING_FACTS.md) for duplicates. Add memorable details about everyday life, work, places or family traditions using the template at the end. Keep the F-number unique, link relevant people with the form `[Jesse Houghton](people/jesse-houghton.md)`, and cite a local source under **Read the evidence**. Use a heading of ordinary words so the generated profile links work. Attribute oral accounts and distinguish inference from a direct record. Check the original before turning an anecdote into a relationship claim. The build links the story back from each named profile.

## Decide and hand over

1. Edit [data/tree.json](data/tree.json) for new evidence, without forcing a change in conclusion. Record each parent, marriage and proposed identity separately. Use stable IDs. For a new claim or changed assessment follow the [grading and decision rules](research/grading.md). Preserve rejected alternatives and contrary citations.
2. Update the relevant case narrative above its generated marker, hypotheses, [current state](CURRENT_STATE.md) and [log](research/log.md). Link the new session from the log using the exact filename. Complete all handover sections, including the next action, even if the search failed.
3. Run the commands below. Review the diff and untracked files before committing. Do not report publication without verifying the remote.

```sh
python3 tools/research.py build
python3 tools/research.py check
python3 -m unittest discover -s tools -p 'test_*.py'
python3 tools/research.py next
git status --short
```

The renderer maintains NEXT_STEPS.md, people, relationship files, case tables, event and claim indexes, session index, decision history, source indexes, manifest and originals list. Edit their inputs. PDFs and the diagram are historical snapshots.
