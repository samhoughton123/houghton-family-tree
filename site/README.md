# Houghton Family Tree

Explore the [family graph](../data/tree.json) in React Flow. The viewer reads the research archive and makes no changes to the evidence.

## Run locally

Use Node.js 22.12 or newer and a checkout of the **whole repository**. From the repository root run

```sh
cd site
npm ci
npm run dev
```

Open the local address Vite prints. To check the data and produce a portable copy, run the following in this folder.

```sh
npm test
npm run build
npm run preview
```

Keep the contents of `dist/` together. The built `index.html` includes the app and fonts. The adjacent `archive/` includes the referenced files. You can serve that folder locally or open the built HTML in a browser that allows local files. Online catalogues and additional repository links require an internet connection. Treat the portable copy with the same care as the family papers it contains.

## Explore the evidence

Choose **Salford 1759** in the header, or **1759** on small screens. The direct URL fragment is `#salford`. The comparison opens from the related profiles and lines too. The purple **Same person?** links compare two records within a generation. Click one to check the evidence for merging those profiles. The header totals profiles, including candidate identities. Select a marriage or identity link to inspect it, or use **View Thomas in the tree** for both couples. **Print** produces a linked one-page comparison. The [printable copy](../reports/salford/parents-1759.pdf) and its PNG should be refreshed from this view when the evidence changes. Check the guide and claim links before publishing.

- Start with Bert Houghton and Ethel Dowell. Choose **Find Sam** to start from Sam or press **/** to search by name, alias, place or a year shown on a card. The tree logo returns to Bert.
- Click a person to compare parents, marriages, children and possible matches. Choose **Inspect link** or click the line in the tree to see its exact grade, reasoning, conflicting sources and remaining questions.
- Rings indicate a marriage. A question mark marks a possible identity. For a shared sibling line, select a child and then either parent. The neutral horizontal line groups the children. The coloured lines carry the grades.
- **Documents** opens stored scans, PDF pages, text, raw captures and online sources where available. **Details** includes profiles, case files, recorded events and outstanding requests. An index, transcript or family account may be the only copy on file.
- Add `#studley` to the address and reload to see [Thomas, George and Jane](../reports/studley/george-and-jane.png). Select a line for its evidence. The separate Georges and Janes distinguish records whose identities need checking.
- Try searching for **Ann Harbone**. Compare the [1756 marriage](../research/investigations/claims/C025.md) with the [1759 maternity claim](../research/investigations/claims/C023.md).
- Choose **Full tree** to follow the branches across generations. Drag to pan and scroll or pinch to zoom. **Fit tree** shows the entire layout. Use **Family group**, the arrows on cards or the branch icon in the sidebar to focus on close relatives. Use Escape to close the inspector.

The legend highlights groups of [evidence grades](../research/grading.md). Direct covers recorded and first-hand statements. Weak includes very weak and unproven claims. Disputed includes rejected claims. Each assessment applies to one link. Illustrative silhouettes are decorative. Positions, colours and proximity do not establish ancestry.

- Use `#william` for the boy in Tomms Town and Esther’s son. Open the page with `#joseph` for the comparison of the baptism and the 1825 wedding. Use `#person/charles-child-robert-malin` to see the 1852 and 1871 weddings. Substitute any exact person ID from the graph and reload. An unknown ID opens the default family.

## Maintain the viewer

Follow [AGENTS.md](../AGENTS.md) for research changes. Rebuild the archive first, then restart Vite and rebuild the site.

- [model.js](src/model.js) reads the graph, catalogue, queue and missing originals. Keep compact card labels in sync with the evidence. Printed family book pages have a one-page PDF offset. Kinlet references already use PDF leaves.
- [layout.js](src/layout.js) derives family groups and reserves lanes for namesakes in the full tree. New people without assigned positions appear on a fallback row. Check their placement before sharing a new build.
- [Tree.jsx](src/Tree.jsx) draws the cards and selectable lines. [Inspector.jsx](src/Inspector.jsx) displays the claims and their sources. [main.jsx](src/main.jsx) handles navigation, history and search.
- [Vite configuration](vite.config.js) packages cited files and generates HTML readings of Markdown. Keep the archive allowlist narrow. Add a locator rule and a [test](tests/model.test.js) when introducing a new scan collection.
- For a browser check, open Bert’s pages 62–65, switch parents on Sidney’s shared line, inspect Ann’s disputed link, then switch between Full tree and Family group on a narrow screen.
