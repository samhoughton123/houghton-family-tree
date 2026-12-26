# Evidence, files and data model

[Catalogue](../sources/README.md) · [Earlier web references](links.md) · [Claim index](claims.md) · [Editing instructions](../AGENTS.md)

## What survived

The archive gathers the available research files and family statements. It has no complete browser history. The catalogue includes supporting searches, tools for finding records, earlier interpretations and unrelated names returned by queries. Its size measures preserved items, not independent witnesses.

- [The three family PDFs](../sources/family/README.md) are preserved as supplied. Two copies of the Thomas profile were identical. The family book begins with a cover, so printed page 65 is PDF page 66. The family account paraphrases Sam’s messages and records his corrections.
- [Kinlet](../sources/kinlet/kinlet-register.md) is a scanned printed edition. The 296 leaf files carry the text layer and viewer links. Each leaf has a page image. Every family book and supplied profile page also has a local preview. The [image manifest](../data/page-views.json) maps each JPEG to its PDF and page. [Leaf 36](../sources/kinlet/leaves/leaf-036.md) distinguishes a checked reading from OCR. Consult the [editorial introduction](../sources/kinlet/leaves/leaf-026.md) and [following page](../sources/kinlet/leaves/leaf-027.md). The [index](../sources/kinlet/leaves/leaf-274.md) derives from the edition.
- [Probate calendar sheets](../sources/probate/calendars/README.md) have PDF, JPEG and machine-readable text. Text recognition can merge adjacent columns. Compare the scan before citing a line. A calendar entry and a complete will answer different questions.
- [FreeREG](../sources/freereg/entries/README.md) supplies transcriptions. [FreeBMD](../sources/civil/README.md) supplies civil index entries. Registration quarters can differ from the date of an event. A shared page in an early marriage index can cover several couples. The Markdown expands ditto fields from saved rows. Check the original result before accepting a match.
- [Herefordshire catalogue](../sources/archives/herefordshire/README.md) JSON files retain the data responses. Catalogue links are lookup aids and can differ in paging and filters. The [probate listings](../sources/archives/probate/README.md) give index details. Neither collection contains full images of the two bonds or the three Bayton wills.
- Website captures ending in `.html.txt` are inert copies. Import removed scripts, forms, session fields, styling and embedded resources. Where necessary it retained the result data supplied to the page’s scripts. These copies differ from the network responses. Markdown favours result tables or visible text. Original URLs are included where recovered. A repeat-search link opens the search form. [Earlier bookmarks](links.md) supplement the catalogue.
- [Illustrated reports](../reports/current/README.md) and [earlier reports](../reports/earlier/README.md) retain the evolving interpretation. Extracted text can lose layout, graphics and reading order. Previous report text is preserved even where the assessment has changed. Use the live person and claim pages for current conclusions.
- [Capture aliases](../data/aliases.json) preserve the old working names for reused web files. [Excluded returns](../data/unavailable.json) list failed or generic pages. The [draft PDFs](../reports/drafts/README.md) retain earlier layout variants. Duplicate raster previews, site software, transient search-engine screens and intermediate OCR images were excluded. Exact capture dates were not reliably recorded for the legacy material.

## Reading the graph

[tree.json](../data/tree.json) has a version, a root person ID and three lists. People can represent distinct appearances in records while an identity is under investigation. The graph covers the working line, selected relatives and alternatives. The full book preserves additional collateral families.

| List | Meaning |
|---|---|
| people | Stable ID, displayed name, profile filename relative to the people directory, aliases, contextual note and optional printed page in the illustrated report. |
| claims | C-number, subject, relation, object, status, reasoning, evidence, counterevidence, gap and question ID. `parent_of` runs from parent to child. `married_to` and `possibly_same_as` are symmetric. |
| events | E-number, date or period, place, event type, participants, description and sources. A candidate can be included while identity is unresolved. |
| citations | Each points to a source ID and locator. A locator can be a printed page, PDF leaf, testimony heading, date, quarter or reference. An empty locator cites the item as a whole. |

[sources.json](../data/sources.json) maps each ID to its title, preserved file, Markdown path, status and SHA-256. Optional fields include URL, lookup URL, search summary, import name, related item and digest before cleaning. Compute the digest on the bytes of the archived file. Derivative page images sit beside their Markdown and trace to the parent PDF.

## How to read a status

| Status | Interpretation |
|---|---|
| first-hand | Sam reports a relationship directly. |
| recorded | The cited entry states the relationship within that record. A transcription may still be wrong. |
| strong | Several details agree and no decisive contradiction is known. |
| likely | A plausible identification with a specific missing check. |
| reported | A family source asserts the relationship. Independent verification remains open. |
| disputed | The available readings or assignments conflict. |
| unproven | An identity or relationship needs direct connecting evidence. |
| weak | Indirect support with substantial alternatives. |
| very-weak | An exploratory lead only. Exclude from any established pedigree. |

Status applies to one assertion. A recorded father in Kinlet can still have a very weak connection to the Bidford line. Dates such as 1659/60 retain historic year conventions in descriptions. The timeline sorts by the year beginning in January.

## Integrity checks

The offline checker verifies source hashes, references, supported relation types and statuses, unique claim and event IDs, local links, generated pages and Markdown anchors. It cannot establish historical truth, test remote access, read handwriting or verify whether an archive has surviving records. Capture timestamps and old URL parameters should be checked before attempting an exact repeat.

## Acquisition and original documents

The generated [source manifest](../sources/manifest.json) joins the catalogue to claim and event IDs, [targeted originals](../data/originals.json) and capture quality. Its `sources` object uses source IDs. The `original_requests` list identifies the underlying records to seek, including separate requests for each will and bond. Check [the readable list](../sources/originals.md) before repeating an order.

Edit [data/sources.json](../data/sources.json). Supply `acquired` or `accessed` in YYYY-MM-DD form when known. A later `verified` date is distinct from acquisition. A null date records an unknown date. Never infer it from the event, Git commit, file timestamp or profile printing date. The original import left most dates unknown.

Use `original_url` for a known source address and `lookup_url` for a catalogue, search form or replay aid. Existing `url` values are retained in the catalogue. The manifest separates likely source links from general lookup aids. A null address can indicate an offline source. Supply `transcription_quality` and `original_status` for specific checks. Otherwise the manifest uses conservative descriptions of the collection and format. A local file digest verifies preservation of bytes, not the reading or the pedigree.

See [assessment rules](grading.md) for the full grade vocabulary, including rejected identifications. A source-quality description never determines a relationship’s grade automatically.
