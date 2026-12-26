import { graph, people, parents, children, identity, spouses, groupFor } from './model.js'

export const WIDTH = 246,
  HEIGHT = 112,
  STEP = 276,
  ROW = 234
const bornOrder = [
  'bert-child-margaret',
  'bert-child-bert-w',
  'bert-child-leslie',
  'sidney',
  'bert-child-eric',
]
const uniq = (ids) => [...new Set(ids)]

// The whole-tree view has reserved lanes for parallel hypotheses. Keep identity
// candidates separate even if a later family history combines their biographies.
function wholeTree() {
  const positions = {}
  function place(id, x, y) {
    positions[id] = { x: x * STEP, y: y * ROW }
  }
  function row(y, x, ...ids) {
    ids.forEach((id, i) => place(id, x + 1.18 * i, y))
  }
  row(-2, -1.9, 'richard-1634', 'richard-bond', 'richard-1635')
  row(-1, -0.75, 'richard-kinlet', 'kinlet-mother')
  row(0, -0.6, 'william-1660', 'margaret-bond')
  row(1, -0.6, 'william-elder', 'margaret-bayton')
  row(2, -1.78, 'william-1725', 'william-mamble', 'elizabeth-mamble')
  row(3, -1.8, 'william-1694', 'thomas-1696')
  row(4, -2.96, 'thomas-1732', 'henginton', 'thomas-bayton', 'jane-bayton', 'jane-pitt')
  row(
    5,
    -0.6,
    'thomas-1730',
    'thomas-bayton-child-john',
    'thomas-bayton-child-elizabeth',
    'thomas-bayton-child-william',
  )
  // Record-role comparisons. Neither household is joined to the ancestral line.
  row(3, -6.5, 'elizabeth-samborne', 'richard-tailor', 'richard-sambourn-1735', 'elizabeth-perkins')
  row(8, -5.32, 'george-houton-1787', 'eleanor-dutton')
  // The Salford Priors baptism is an alternative to the Bayton child.
  row(4, -5.32, 'john-houton-1729', 'rachel-dofin-1729')
  place('tho-houton-1730', -4.14, 5)
  row(5.24, -2.96, 'mary-derling', 'thomas-howton-1748')
  row(6, -2.96, 'mary-salford', 'thomas-salford', 'thomas-arrow', 'ann')
  row(6, 2.5, 'isaac', 'ann-docker')
  row(6, -6, 'hannah-1736', 'angel')
  place('anne-angel-1742', -5.41, 7)
  row(7, -0.6, 'thomas-1759')
  row(7, 2.5, 'mary-1771')
  row(8, -0.6, 'thomas-bidford', 'mary-spragg')
  // Place each next couple inside its sibling row, leaving space for in-laws.
  const generations = [
    ['thomas-bidford', 'charles', 'elizabeth-malin'],
    ['charles', 'edward', 'elizabeth-monk'],
    ['edward', 'robert', 'florence'],
    ['robert', 'bert', 'ethel'],
    ['bert', 'sidney', 'diane'],
    ['sidney', 'mark'],
  ]
  generations.forEach(([parent, focus, partner], i) => {
    const y = 9 + i,
      others = children(parent).filter((p) => p !== focus)
    const left = others.slice(0, Math.ceil(others.length / 2))
    const right = others.slice(left.length)
    left.forEach((p, j) => place(p, j - left.length - 0.6, y))
    right.forEach((p, j) => place(p, j + 1.6, y))
    place(focus, -0.6, y)
    if (partner) place(partner, 0.6, y)
  })
  // Keep the two burials distinct from the people they may identify.
  place('thomas-1842', -1.78, 8)
  place('mary-1844', 1.76, 8)
  // Reserve space in the Bidford sibling row for the three documented spouses.
  row(9, -8.86, 'esther-marshall', 'thomas-bidford-child-john', 'thomas-bidford-child-edward',
    'thomas-bidford-child-job', 'mary-falknor', 'thomas-bidford-child-william', 'thomas-bidford-child-robert')
  row(8, 3.25, 'joseph-bidford-1825', 'ann-pool-1825')
  row(9, 1.64, 'thomas-bidford-child-joseph', 'thomas-bidford-child-richard', 'elizabeth-ward',
    'thomas-bidford-child-mary', 'thomas-bidford-child-nanny', 'thomas-bidford-child-thomas')
  row(9, 8.72, 'thomas-studley-1869', 'james', 'mrs-monk')
  // Leave a clear lane for the Studley household.
  place('elizabeth-jennings', 12.26, 9)
  row(10, 6.36, 'george-1841', 'george-studley-1850', 'ann-hemming-1850')
  place('george-bidford-1827', 6.36, 11)
  place('jane-bidford-1830', 9.9, 10)
  row(11, 8.72, 'james-summers-1853', 'jane-salford-1853')
  row(10, 11.08, 'richard-booden', 'anna')
  place('robert-monk', 13.44, 10)
  row(11, 11.08, 'dowell', 'ellen')
  place('sam', -0.6, 15)
  row(10, -8.85, 'jesse-father', 'eliza-edkins')
  row(11, -8.05, 'jesse', 'emily')
  place('stephen', 4.96, 10)
  row(9, -11.22, 'hannah-tibbs', 'charles-1819')
  row(10, -11.22, 'henry-1820', 'george-1823')

  // Keep marriages on the same row. Identity comparisons cross generations
  // of records without joining any of the three brides to Elisha as a child.
  row(4, 5.58, 'elisha-harbon-1727', 'alice-hews')
  row(5, 5, 'anne-harburn-1734', 'richard-harburn-1731', 'thomas-harbon-1728')
  row(6, 5, 'ann-harbon-1760', 'john-daniel-1760', 'richard-harbon-witness-1760',
    'alice-harbon-1760', 'john-smith-1760', 'ann-harbone-1751', 'joseph-phillips-1751')
  row(7, 5, 'ann-daniel-1767', 'richard-daniel-1764')
  row(7, 10.9, 'ann-phillips-1756', 'william-phillips-1755')
  row(8, 6.18, 'richard-daniel-1790', 'ann-horton-1790')

  // Keep the two marriages beside the child they could help identify.
  for (const pos of Object.values(positions)) {
    if (pos.y >= 9 * ROW && pos.x >= 4.95 * STEP) pos.x += 4.72 * STEP
  }
  place('charles-child-charles', 1.6, 10)
  row(10, 3.6, 'charles-child-robert-malin', 'robert-bidford-1852', 'ann-elizabeth-drinkwater-1852', 'ann-elizabeth-houghton-1871', 'thomas-drinkwater-1871')

  for (const pos of Object.values(positions)) {
    if (pos.y >= 9 * ROW && pos.x >= 10.9 * STEP) pos.x += 1.18 * STEP
  }
  place('hester-bidford-1821', 11.08, 10)
  place('esther-studley-1839', 11.08, 11)
  row(12, 11.08, 'william-studley-1839', 'william-studley-1841')

  // Keep future additions reachable until their lanes are curated.
  Object.keys(people)
    .filter((id) => !positions[id])
    .forEach((id, i) => place(id, i, 17))
  return positions
}

function family(focus) {
  const partner = spouses(focus)[0]
  const couple = partner
    ? graph.claims.find((c) => c.relation === 'married_to' && [c.subject, c.object].includes(focus))
    : null
  const center = couple ? [couple.subject, couple.object] : [focus]
  const map = {}
  function row(ids, x, y, step = STEP) {
    ids.forEach((id, i) => {
      map[id] = { x: x + (i - (ids.length - 1) / 2) * step, y: y * ROW }
    })
  }
  row(center, 0, 0, 348)
  const top = center.map((id) =>
    parents(id).sort((a, b) => Number(['anna', 'ann'].includes(a)) - Number(['anna', 'ann'].includes(b))),
  )
  top.forEach((ids, i) =>
    row(ids, top.length === 2 && top.every((t) => t.length) ? (i - 0.5) * 654 : map[center[i]].x, -1, 326),
  )
  const below = uniq(center.flatMap(children))
  if (center.includes('bert')) below.sort((a, b) => bornOrder.indexOf(a) - bornOrder.indexOf(b))
  row(below, 0, 1)
  // Resolve identity links in a dedicated row or to the side of the family.
  const matches = []
  let left = Math.min(...center.map((id) => map[id].x))
  for (const id of uniq(center.flatMap(identity)).filter((id) => !(id in map))) {
    // A possible match who also claims the child belongs beside the
    // parent. Putting them above would send a line through a third card.
    if (children(id).some((child) => below.includes(child))) {
      left -= 348
      map[id] = { x: left, y: 0 }
    } else matches.push(id)
  }
  if (center.includes('thomas-bidford')) {
    row(['thomas-1759', 'mary-1771'], 0, -1, 348)
    row(['thomas-1842', ...center, 'mary-1844'], 0, 0, 348)
  } else if (!top.flat().length) row(matches, 0, -1, 320)
  else if (!below.length) row(matches, 0, 1, 320)
  else
    matches.forEach((id, i) => {
      map[id] = { x: Math.max(...center.map((p) => map[p].x)) + 350 * (1 + i), y: 0 }
    })
  if (['charles-child-robert-malin', 'robert-bidford-1852', 'ann-elizabeth-drinkwater-1852', 'ann-elizabeth-houghton-1871', 'thomas-drinkwater-1871'].includes(focus)) {
    row(['charles', 'elizabeth-malin'], -320, -1, 348)
    row(['charles-child-robert-malin', 'robert-bidford-1852', 'ann-elizabeth-drinkwater-1852'], 0, 0, 348)
    row(['ann-elizabeth-houghton-1871', 'thomas-drinkwater-1871'], 174, 1, -348)
  }
  if (focus === 'thomas-bidford-child-joseph') {
    row(['joseph-bidford-1825', 'ann-pool-1825'], 174, 1, 348)
  }
  if (['hester-bidford-1821', 'esther-studley-1839', 'william-studley-1839', 'william-studley-1841'].includes(focus)) {
    row(['thomas-bidford-child-thomas'], -348, -1)
    row(['hester-bidford-1821', 'esther-studley-1839'], -174, 0, 348)
    row(['william-studley-1839', 'william-studley-1841'], 174, 1, 348)
  }
  if (focus === 'thomas-bidford-child-thomas') {
    row(['thomas-bidford', 'mary-spragg'], 0, -1, 350)
    row([focus, 'thomas-studley-1869'], 175, 0, 350)
    row(['george-bidford-1827', 'george-1841', 'george-studley-1850', 'ann-hemming-1850', 'jane-bidford-1830'], -80, 1, 320)
    row(['hester-bidford-1821'], -1040, 1)
    row(['esther-studley-1839'], -1040, 2)
    row(['william-studley-1839', 'william-studley-1841'], -880, 3, 320)
    row(['james-summers-1853', 'jane-salford-1853'], 400, 2, 320)
  } else if (focus === 'anne-harburn-1734') {
    // One baptism, three identity tests. Each proposed bride remains next to
    // the spouse actually named in that marriage entry.
    row(['elisha-harbon-1727', 'alice-hews'], 0, -1, 330)
    row(['thomas-harbon-1728', focus, 'richard-harburn-1731'], 0, 0, 330)
    row(['ann-harbone-1751', 'joseph-phillips-1751'], -690, 1, 328)
    row(['ann', 'thomas-arrow'], 0, 1, 328)
    row(['ann-harbon-1760', 'john-daniel-1760'], 690, 1, 328)
    row(['ann-phillips-1756', 'william-phillips-1755'], -690, 2, 328)
    row(['thomas-1759'], 0, 2)
    row(['ann-daniel-1767', 'richard-daniel-1764'], 690, 2, 328)
  } else if (focus === 'thomas-1759') {
    // Show both weddings without drawing an unsupported parental link.
    row(['mary-salford', 'thomas-salford', 'thomas-arrow', 'ann'], 0, -1, 315)
    row(['mary-derling', 'thomas-howton-1748'], -315, -1.76, 315)
  } else if (center.includes('thomas-howton-1748')) {
    row(['thomas-salford', 'mary-salford'], 0, 0.76, 348)
  }
  return map
}

export function layout(mode, focus) {
  const positions = mode === 'tree' ? wholeTree() : family(focus)
  const nodes = Object.entries(positions).map(([id, p]) => ({
    id,
    type: 'person',
    position: { x: p.x - WIDTH / 2, y: p.y - HEIGHT / 2 },
    width: WIDTH,
    height: HEIGHT,
    ariaLabel: people[id].name,
    data: { id },
  }))
  const claims = graph.claims.filter((c) => positions[c.subject] && positions[c.object])
  const parentLinks = claims.filter((c) => c.relation === 'parent_of')
  const grouped = new Map()
  const edges = []
  for (const c of claims) {
    const perChild = parentLinks.filter((x) => x.object === c.object)
    // A child drop represents both claims when a couple has several children.
    // Do not bundle competing households or different grades into one line.
    const sameParents = perChild.length === 2 && perChild.every((x) => x.status === c.status)
    const bundle =
      c.relation === 'parent_of' &&
      sameParents &&
      perChild.every((x) => parentLinks.filter((y) => y.subject === x.subject).length > 1)
    if (bundle && perChild[0] !== c) continue
    const records = bundle ? perChild : [c]
    const src = positions[c.subject],
      dst = positions[c.object]
    const key = records
      .map((x) => x.subject)
      .sort()
      .join('/')
    const data = { records, src, dst, group: groupFor(c.status), kind: c.relation }
    if (bundle) {
      if (!grouped.has(key)) grouped.set(key, [])
      grouped.get(key).push(data)
    } else if (c.relation === 'parent_of') {
      data.offset =
        (perChild
          .slice()
          .sort((a, b) => positions[a.subject].x - positions[b.subject].x)
          .indexOf(c) -
          (perChild.length - 1) / 2) *
        60
    }
    edges.push({
      id: c.id,
      source: c.subject,
      target: c.object,
      type: 'line',
      data,
      ariaLabel: records
        .map(
          (r) =>
            people[r.subject].name +
            ' ' +
            r.relation.replaceAll('_', ' ') +
            ' ' +
            people[r.object].name +
            ', ' +
            r.status,
        )
        .join('. '),
    })
  }
  // Separate the horizontal runs of competing parent and identity links.
  for (const { data } of edges) {
    if (data.src.y === data.dst.y || data.bus) continue
    // Siblings can have different grades for each parent. Give all four
    // lines a common ordering so the two middle paths do not coincide.
    const pair = data.kind === 'parent_of' ? parents(data.records[0].object) : []
    const peers = edges
      .map((e) => e.data)
      .filter(
        (d) =>
          !d.bus &&
          d.src.y === data.src.y &&
          d.dst.y === data.dst.y &&
          (d.src === data.src ||
            d.dst === data.dst ||
            (pair.length === 2 && d.kind === 'parent_of' && pair.includes(d.records[0].subject) &&
              pair.every((id) => parents(d.records[0].object).includes(id)))),
      )
      .sort((a, b) => a.src.x - b.src.x || a.dst.x - b.dst.x)
    data.lane = (peers.indexOf(data) - (peers.length - 1) / 2) * Math.min(26, 76 / peers.length)
    if (mode === 'tree' && data.src.y >= 9 * ROW && peers.length < 4) data.lane += 31
  }
  for (const items of grouped.values()) {
    items.sort((a, b) => a.dst.x - b.dst.x)
    const xs = items[0].records.map((c) => positions[c.subject].x)
    const x = (Math.min(...xs) + Math.max(...xs)) / 2
    const y = (items[0].src.y + items[0].dst.y) / 2
    const childXs = items.map((it) => it.dst.x)
    const branches = items.map((it) => it.records)
    items.forEach((it, i) => {
      it.bus = {
        x,
        y,
        branches,
        from: i === 0 ? Math.min(...childXs, x) : (childXs[i - 1] + childXs[i]) / 2,
        to: i === items.length - 1 ? Math.max(...childXs, x) : (childXs[i + 1] + childXs[i]) / 2,
        xs,
        stem:
          i === childXs.reduce((best, v, j) => (Math.abs(v - x) < Math.abs(childXs[best] - x) ? j : best), 0),
        married: spouses(it.records[0].subject).includes(it.records[1].subject),
      }
    })
  }
  return { nodes, edges, positions }
}

export function bounds(positions) {
  const pts = Object.values(positions)
  const x = pts.map((p) => p.x),
    y = pts.map((p) => p.y)
  return {
    x: (Math.max(...x) + Math.min(...x)) / 2,
    y: (Math.max(...y) + Math.min(...y)) / 2,
    w: Math.max(...x) - Math.min(...x) + WIDTH,
    h: Math.max(...y) - Math.min(...y) + HEIGHT,
  }
}
