import graph from '../../data/tree.json' with { type: 'json' }
import catalog from '../../data/sources.json' with { type: 'json' }
import requests from '../../data/originals.json' with { type: 'json' }
import queue from '../../data/queue.json' with { type: 'json' }

export { graph, catalog, requests, queue }
export const people = Object.fromEntries(graph.people.map((p) => [p.id, p]))
export const claims = Object.fromEntries(graph.claims.map((c) => [c.id, c]))
export const links = (id) => graph.claims.filter((c) => c.subject === id || c.object === id)
export const events = (id) =>
  graph.events.filter((e) => e.participants.includes(id)).sort((a, b) => a.when.localeCompare(b.when))
export const salfordLinks = ['C020', 'C021', 'C022', 'C023', 'C024', 'C025', 'C026', 'C027', 'C163', 'C164', 'C165']
export const salfordPeople = new Set(salfordLinks.flatMap((id) => [claims[id].subject, claims[id].object]))
export const other = (c, id) => (c.subject === id ? c.object : c.subject)
export const spouses = (id) =>
  links(id)
    .filter((c) => c.relation === 'married_to')
    .map((c) => other(c, id))
export const parents = (id) =>
  graph.claims.filter((c) => c.relation === 'parent_of' && c.object === id).map((c) => c.subject)
export const children = (id) =>
  graph.claims.filter((c) => c.relation === 'parent_of' && c.subject === id).map((c) => c.object)
export const identity = (id) =>
  links(id)
    .filter((c) => c.relation === 'possibly_same_as')
    .map((c) => other(c, id))
export const kind = (c, id) =>
  c.relation === 'parent_of'
    ? c.subject === id
      ? 'Child'
      : 'Parent'
    : c.relation === 'married_to'
      ? 'Spouse'
      : 'Possible match'
export const relation = (c) =>
  ({ parent_of: 'Parent and child', married_to: 'Marriage', possibly_same_as: 'Possible identity' })[
    c.relation
  ]
export const statusLabel = (status) => status[0].toUpperCase() + status.slice(1).replace('very-', 'very ')
export const groups = {
  strong: { label: 'Strong', grades: ['strong'], color: '#287660' },
  recorded: { label: 'Direct', grades: ['recorded', 'first-hand'], color: '#227681', dash: '12 3 2 3' },
  likely: { label: 'Likely', grades: ['likely'], color: '#bc801e', dash: '8 4' },
  reported: { label: 'Reported', grades: ['reported'], color: '#607ea4', dash: '5 4' },
  weak: { label: 'Weak', grades: ['weak', 'very-weak', 'unproven'], color: '#916aa0', dash: '2 5' },
  disputed: { label: 'Disputed', grades: ['disputed', 'rejected'], color: '#c35843', dash: '9 4 2 4' },
}
export const groupFor = (status) => Object.keys(groups).find((key) => groups[key].grades.includes(status))
export const explanation = {
  strong: 'Several identifying details agree without a substantial unresolved conflict.',
  recorded:
    'The cited record explicitly states this relationship. The identity across records still needs testing.',
  'first-hand': 'Sam reports this relationship from direct knowledge.',
  likely: 'The leading identification fits, but a specific check remains.',
  reported: 'A family source reports this relationship. Independent verification is still open.',
  weak: 'There are indirect clues and substantial alternatives.',
  unproven: 'Direct evidence connecting these records is missing.',
  'very-weak': 'An exploratory lead only. Keep it outside the established pedigree.',
  disputed: 'The available readings or family assignments conflict.',
  rejected: 'Evidence has ruled out this identification.',
}

// Compact labels are readings of the book, civil indexes and event records.
// Prefixes preserve distinctions between births, appearances and record dates.
const labels = {
  sam: ['Starting person', ''],
  mark: ['b. 1965', 'Birmingham'],
  sidney: ['b. 1943', 'Derby'],
  diane: ['m. 1964', 'Wednesbury'],
  bert: ['b. 1906', 'Birmingham'],
  ethel: ['m. 1930', 'Birmingham South'],
  robert: ['1872 – 1936', 'Birmingham'],
  florence: ['b. 1873', 'Birmingham'],
  dowell: ['Metal polisher', ''],
  ellen: ['Mother of Ethel', ''],
  edward: ['1839 – 1914', 'Bidford'],
  'elizabeth-monk': ['m. 1861', 'Handsworth'],
  charles: ['1799 – 1872', 'Bidford'],
  'elizabeth-malin': ['m. 1825', 'Stratford-on-Avon'],
  'bert-child-margaret': ['b. 1931', 'Birmingham South'],
  'bert-child-bert-w': ['b. 1933', 'Birmingham'],
  'bert-child-leslie': ['b. 1936', 'Birmingham'],
  'bert-child-eric': ['b. 1946', 'Birmingham'],
  'thomas-1842': ['Buried 1842 · 85', 'Studley → Bidford'],
  'mary-1844': ['Buried 1844 · 83', 'Littlewood Green'],
  'mary-spragg': ['Mother · 1799', 'Bidford'],
  'thomas-bidford': ['Father · 1799', 'Bidford'],
  'thomas-bidford-child-thomas': ['Labourer · 45 in 1841', 'Tomms Town, Studley'],
  'george-bidford-1827': ['Baptism · 1827', 'Bidford'],
  'hester-bidford-1821': ['Baptism · 1821', 'Bidford'],
  'esther-studley-1839': ['Mother · 1839', 'Littlewood Green'],
  'william-studley-1839': ['Baptism · 1839', 'Studley'],
  'william-studley-1841': ['Aged 2 · 1841', 'Tomms Town, Studley'],
  'jane-bidford-1830': ['Baptism · 1830', 'Bidford'],
  'charles-child-robert-malin': ['Bapt. 1830', 'Bidford on Avon'],
  'robert-bidford-1852': ['Groom · 1852', 'Bidford on Avon'],
  'ann-elizabeth-drinkwater-1852': ['Bride · 1852', 'Bidford on Avon'],
  'ann-elizabeth-houghton-1871': ['Bride · 1871', 'Bidford on Avon'],
  'thomas-drinkwater-1871': ['Groom · 1871', 'Bidford on Avon'],
  'joseph-bidford-1825': ['Groom · 1825', 'Bidford on Avon'],
  'ann-pool-1825': ['Bride · 1825', 'Bidford on Avon'],
  'jane-salford-1853': ['Bride · 1853', 'Salford Priors'],
  'james-summers-1853': ['Likely husband · 1853', 'Salford Priors'],
  'george-1841': ['Needle maker · 13', 'Studley · 1841'],
  'george-studley-1850': ['Needlemaker · 1850', 'Studley'],
  'ann-hemming-1850': ['Needlemaker · 1850', 'Studley'],
  'thomas-studley-1869': ['Burial · 1869', 'Studley'],
  'thomas-bayton': ['Father · 1726–32', 'Bayton'],
  'thomas-salford': ['Father? · 1759', 'Salford Priors'],
  'thomas-1759': ['Child · 1759', 'Salford Priors'],
  ann: ['Bride · 1756', 'Arrow · Harbone'],
  'anne-harburn-1734': ['Bapt. 1733/34', 'Bidford'],
  'ann-harbone-1751': ['Bride · 1751', 'Coughton · of Studley'],
  'joseph-phillips-1751': ['Groom · 1751', 'Coughton · of Studley'],
  'ann-phillips-1756': ['Buried 15 Apr 1756', 'Studley'],
  'william-phillips-1755': ['Bapt. 1755', 'Studley'],
  'ann-harbon-1760': ['Bride · 1 Nov 1760', 'Bidford'],
  'john-daniel-1760': ['Groom · 1 Nov 1760', 'Bidford'],
  'alice-harbon-1760': ['Bride · 10 Nov 1760', 'Bidford'],
  'john-smith-1760': ['Groom · 10 Nov 1760', 'Hinton'],
  'thomas-harbon-1728': ['Bapt. 1727/28', 'Bidford'],
  'richard-harburn-1731': ['Bapt. 1731', 'Bidford'],
  'richard-harbon-witness-1760': ['Witness · 1760', 'Bidford'],
  'elisha-harbon-1727': ['Groom · 1727', 'Wetherly'],
  'alice-hews': ['Bride · 1727', 'Bidford'],
  'richard-daniel-1764': ['Bapt. 1764', 'Bidford'],
  'ann-daniel-1767': ['Bapt. 1767', 'Bidford'],
  'richard-daniel-1790': ['Groom · 1790', 'Arrow'],
  'ann-horton-1790': ['Bride · 1790', 'Arrow'],
  'charles-1819': ['Groom · 1819', 'Alcester · of Bidford'],
  'hannah-tibbs': ['Bride · 1819', 'Alcester'],
  'thomas-arrow': ['Groom · 1756', 'Arrow'],
  'john-houton-1729': ['Marriage index · 1729', 'Salford Priors'],
  'rachel-dofin-1729': ['Marriage index · 1729', 'Salford Priors'],
  'tho-houton-1730': ['Baptism index · 1730', 'Salford Priors'],
  'thomas-1730': ['Bapt. 1729/30', 'Bayton'],
  'thomas-1732': ['Probate · 1732', 'Bayton'],
  'mary-derling': ['Bride · 1748', 'Bidford'],
  'thomas-howton-1748': ['Groom · 1748', 'Salford'],
  'mary-salford': ['Mother? · 1759', 'Salford Priors'],
  'william-mamble': ['Father · 1694', 'Mamble'],
  'william-1694': ['Child · 1694', 'Mamble'],
  'william-elder': ['Buried 1703', 'Bayton'],
  'william-1725': ['Probate · 1725', 'Bayton'],
  'richard-bond': ['Bond · 1634', 'Yarpole'],
  'richard-kinlet': ['Father · 1660', 'Kinlet'],
  'william-1660': ['Bapt. 1659/60', 'Kinlet'],
  'jesse-father': ['b. c. 1826', 'Long Marston'],
  jesse: ['Bapt. 1851', 'Bidford'],
  james: ['Coachman', 'Kinlet'],
  'mrs-monk': ['Wife of James', 'Birmingham'],
  'robert-monk': ['Age 23 · 1861', 'Birmingham'],
  'elizabeth-jennings': ['Bride · 1836', 'Handsworth'],
  anna: ['Mother of Florence', ''],
  'richard-booden': ['Cabman', ''],
}
const eventNames = {
  baptism: 'Bapt.',
  marriage: 'm.',
  'reported marriage': 'Marriage?',
  'birth index': 'b.',
  'census summary': 'Census',
  'census transcription': 'Census',
  'marriage index': 'm.',
  probate: 'Probate',
  bond: 'Bond',
}
export function subtitle(id) {
  if (labels[id]) return labels[id]
  const event = events(id)[0]
  if (event) return [(eventNames[event.kind] || event.kind) + ' ' + event.when.slice(0, 4), event.where]
  const par = parents(id)[0]
  return [par ? 'Child of ' + people[par].name.split(' ')[0] : people[id].note.split('.')[0], '']
}
export function searchPeople(q) {
  const needle = q.toLowerCase().trim()
  // Give a transcribed alias the same weight as a displayed name. Ties
  // retain graph order so adding a namesake does not hide a prior match.
  const score = (p) =>
    [[p.name, ...p.aliases], [p.id], [p.note], subtitle(p.id)]
      .findIndex((fields) => fields.some((a) => a.toLowerCase().includes(needle)))
  return graph.people
    .filter((p) => score(p) >= 0)
    .sort((a, b) => score(a) - score(b))
}
export const sourceRows = (c) => [...c.evidence, ...c.counterevidence]
export function documents(rows) {
  const map = new Map()
  for (const { source, locator } of rows) {
    if (!map.has(source)) map.set(source, { id: source, locators: new Set() })
    if (locator) map.get(source).locators.add(locator)
  }
  return Array.from(map.values(), (d) => ({ ...d, locators: [...d.locators] }))
}
export function sourceTitle(id) {
  const { title } = catalog[id]
  if (id.startsWith('bmd-')) {
    const fields = Object.fromEntries(
      title
        .split('• ')
        .pop()
        .split(' · ')
        .map((pair) => pair.split('=')),
    )
    const names = [fields.given, fields.surname].filter(Boolean).join(' ')
    const who =
      [names, fields.s_surname].filter(Boolean).join(' / ') || 'vol. ' + fields.vol + ', p. ' + fields.pgno
    return ['FreeBMD', fields.type, who, [...new Set([fields.start, fields.end])].join('–')].join(' · ')
  }
  if (id.startsWith('wills-'))
    return 'Probate index · ' + (id.endsWith('bayton') ? 'Bayton' : id.endsWith('mamble') ? 'Mamble' : id)
  if (id.startsWith('fr-'))
    return 'FreeREG · ' + title.replace(/^.*?• /, '').replace(/\b[a-z]/g, (m) => m.toUpperCase())
  return title.replaceAll('•', '·').replaceAll('\\|', '·')
}
export function citation(id, locator = '') {
  const entry = catalog[id],
    start = parseInt(locator),
    n = String(start).padStart(2, '0')
  let file = entry.file,
    text = entry.markdown,
    image,
    page,
    label = locator
  if (id === 'family-history' && start) {
    page = start + 1
    text = 'sources/family/pages/printed-' + n + '.md'
    image = text.replace('.md', '.jpg')
    label = 'p. ' + locator
  } else if (['edward-profile', 'thomas-profile'].includes(id) && start) {
    page = start
    image = 'sources/family/pages/' + id + '-' + start + '.jpg'
    label = 'p. ' + locator
  } else if (id === 'kinlet-register' && start) {
    page = start
    text = 'sources/kinlet/leaves/leaf-' + n.padStart(3, '0') + '.md'
    image = text.replace('.md', '.jpg')
    label = 'Leaf ' + locator
  }
  const fragment = page ? '#page=' + page : ''
  return { file, text, image, label, fragment, url: entry.url || entry.lookup_url }
}
export const archiveURL = (file) => './archive/' + file
export const readable = (text) => archiveURL(text + '.html')
export const allRows = [...graph.claims.flatMap(sourceRows), ...graph.events.flatMap((e) => e.sources)]

// A printed page range may span several scans and transcriptions.
export function pageLocators(id, locator) {
  if (id !== 'family-history' || !/^\d+-\d+$/.test(locator)) return [locator]
  const [a, b] = locator.split('-').map(Number)
  return Array.from({ length: b - a + 1 }, (_, i) => String(a + i))
}
