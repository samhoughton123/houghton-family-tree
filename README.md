# The Houghton family research archive

[Family stories and interesting facts](INTERESTING_FACTS.md) · [Current state](CURRENT_STATE.md) · [Next steps](NEXT_STEPS.md) · [Document audit](research/document-audit.md) · [Case files](research/investigations/README.md) · [Last session](sessions/README.md)

Follow Sam Houghton’s paternal line from Birmingham back to Bidford-on-Avon. The most important open question is **who the parents of Thomas Houghton were at Salford Priors in 1759**. A marriage at Arrow, a baptism at Bayton and a seventeenth-century bond each document a different event. Connecting the people in those records is the work still to do.

[Start with Sam](people/sam.md) · [Browse 97 people](people/README.md) · [Review 149 claims](research/claims.md) · [Open questions](research/questions.md) · [Both bonds](research/bonds.md) · [Source catalogue](sources/README.md) · [Agent handover](AGENTS.md)

[![Illustrated family tree with uncertain branches](reports/current/houghton-tree-and-bonds-image.png)](reports/current/houghton-tree-and-bonds.pdf)

[Open the illustrated report](reports/current/houghton-tree-and-bonds.pdf) · [Read the text](reports/current/houghton-tree-and-bonds.md) · [Enlarge the diagram](reports/current/houghton-tree-and-bonds-image.png)

[Research workflow](AGENTS.md) · [Evidence grades](research/grading.md) · [Source manifest](sources/manifest.json) · [Outstanding originals](sources/originals.md) · [Decision history](research/decisions/history.md)

## Trace the line one relationship at a time

Each name opens a page with separate evidence for **parents**, **marriage**, **children** and **possible identity matches**. Each claim has a permanent number. Follow its source link to inspect a page, record or search result. The graph keeps competing identifications separate, even where an older diagram combines them.

| Child or person under investigation | What the evidence supports | Where to check |
|---|---|---|
| [Sam](people/sam.md) → [Mark](people/mark.md) | Sam identifies his father. | [Family account](sources/family/testimony.md#close-family) |
| [Mark](people/mark.md) → [Sidney](people/sidney.md) and [Diane](people/diane.md) | Family account and twin registrations fit. Sam knows his grandfather as Michael Sydney. The index gives Sidney M. | [Birth index](sources/civil/bmd-wil.md) · [Name check](research/questions.md#q3) |
| [Sidney](people/sidney.md) → [Bert](people/bert.md) and [Ethel Dowell](people/ethel.md) | The book and Dowell registrations agree on a sibling group including Bert W. | [Book p. 65](sources/family/pages/printed-65.md) · [Births](sources/civil/bmd-dow.md) |
| [Bert](people/bert.md) → [Robert Monk Houghton](people/robert.md) and [Florence Booden](people/florence.md) | Likely. Bert’s 1906 entry needs a certificate. The 1914 entry names Thomas. | [Book p. 62](sources/family/pages/printed-62.md) · [1906](sources/civil/bmd-ber.md) · [1914](sources/civil/bmd-boo.md) |
| [Robert](people/robert.md) → [Edward](people/edward.md) and [Elizabeth Monk](people/elizabeth-monk.md) | Strong household and marriage evidence. | [Book p. 59](sources/family/pages/printed-59.md) · [Edward profile](sources/family/edward-profile.md) · [Marriage](sources/freereg/entries/fr-072.md) |
| [Edward](people/edward.md) → [Charles](people/charles.md) and [Elizabeth](people/elizabeth-malin.md) | Baptism and marriage records support the family. Check Elizabeth’s maiden name separately. | [Baptism](sources/freereg/entries/fr-071.md) · [Marriage](sources/freereg/entries/fr-072.md) |
| [Charles](people/charles.md) → [Thomas](people/thomas-bidford.md) and [Mary](people/mary-spragg.md) | Charles’s 1799 baptism names both parents. Mary’s surname Spragg comes from the book. | [Bidford baptism](sources/freereg/entries/fr-000.md) · [Book p. 52](sources/family/pages/printed-52.md) |
| [Thomas at Bidford](people/thomas-bidford.md) ↔ [Thomas at Salford Priors](people/thomas-1759.md) | The book joins the adult to the child. Independent evidence is missing. | [C020 and alternatives](research/questions.md#q2) |
| [Child in 1759](people/thomas-1759.md) | The book names Thomas and Mary. The profile points to Thomas and Ann. The 1756 wedding supports the pairing with Ann Harbourne. | [Book p. 1](sources/family/pages/printed-01.md) · [Profile](sources/family/thomas-profile.md) · [Arrow marriage](sources/freereg/entries/fr-001.md) |
| [Arrow groom](people/thomas-arrow.md) ↔ [Bayton child](people/thomas-1730.md) | Unproven. Thomas and Jane are named parents at Bayton in 1729/30. Jane’s identification as Pitt also needs checking. | [Baptism](sources/freereg/entries/fr-002.md) · [Marriage surname](sources/freereg/entries/fr-006.md) |
| [Thomas of Bayton](people/thomas-bayton.md) ↔ [Mamble child](people/thomas-1696.md) | The 1697 birth is a profile claim. The nearby 1696 entry has an uncertain surname. William and Elizabeth remain candidates. | [Mamble](sources/freereg/entries/fr-062.md) · [Three estates](research/questions.md#q5) |
| [William of Mamble](people/william-mamble.md) → [William the elder](people/william-elder.md) | Weak. The elder’s burial and a probate listing give no explicit parent-child link. Margaret’s relationship remains open. | [Burial](sources/freereg/entries/fr-033.md) · [Probate](sources/archives/probate/wills-hwbayton.md) |
| [William at Kinlet](people/william-1660.md) → [Richard](people/richard-kinlet.md) | Richard is named in the baptism. The connection to Bayton is very weak. Richard’s identification with the 1634 bond holder is also very weak. | [Printed register](sources/kinlet/leaves/leaf-036.md) · [Conflicting reading](sources/freereg/entries/fr-075.md) · [Bonds](research/bonds.md) |

## Pick up the research

1. Read the [investigation log](research/log.md) for what was tried and the [event timeline](research/events.md) for what happened to the families.
2. Start with [Q1](research/questions.md#q1). Record the full entry and its neighbours before changing the graph.
3. Consult the [family papers](sources/family/README.md), [earlier reports](reports/earlier/README.md) and [capture notes](research/provenance.md). Reports are interpretations of the underlying sources.
4. For software or bulk review, open the [relationship graph](data/tree.json), [source manifest](sources/manifest.json) and [editing guide](AGENTS.md). Run `python3 tools/research.py check` offline.

This collection contains personal information about living relatives. Handle it with care. Original records, website content and family papers retain their respective rights. Public access does not grant a blanket licence to republish them.
