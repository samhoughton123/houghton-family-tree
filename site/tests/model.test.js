import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { layout, WIDTH, HEIGHT } from '../src/layout.js'
import {
  graph,
  people,
  claims,
  links,
  groupFor,
  explanation,
  searchPeople,
  allRows,
  sourceRows,
  documents,
  citation,
  pageLocators,
} from '../src/model.js'

const full = layout('tree', 'sam')
function checkDiagram({ nodes, edges, positions }) {
  for (const a of nodes)
    for (const b of nodes) {
      if (a.id >= b.id) continue
      assert.ok(
        Math.abs(a.position.x - b.position.x) >= WIDTH || Math.abs(a.position.y - b.position.y) >= HEIGHT,
        'Cards overlap: ' + a.id + ' and ' + b.id,
      )
    }
  const visible = graph.claims.filter((c) => positions[c.subject] && positions[c.object])
  const drawn = edges.flatMap((e) => e.data.records)
  assert.deepEqual(drawn.map((c) => c.id).sort(), visible.map((c) => c.id).sort())
  for (const { data } of edges) {
    assert.ok(data.group)
    for (const c of data.records) {
      assert.ok(explanation[c.status])
      assert.equal(groupFor(c.status), data.group)
      assert.equal(c.object, data.records[0].object)
    }
    if (data.bus) assert.ok(data.bus.branches.includes(data.records))
    else if (data.src.y !== data.dst.y) assert.ok(Number.isFinite(data.lane))
  }
}

test('Full tree covers all people and claims exactly once', () => {
  assert.deepEqual(full.nodes.map((n) => n.id).sort(), Object.keys(people).sort())
  checkDiagram(full)
})
test('Every person has a usable family view with all their relationships', () => {
  for (const id of Object.keys(people)) {
    const g = layout('family', id)
    checkDiagram(g)
    for (const c of links(id)) assert.ok(g.positions[c.subject] && g.positions[c.object], id + ' ' + c.id)
  }
})
test('Search recognises family spellings and places', () => {
  assert.equal(searchPeople('Michael Sydney')[0].id, 'sidney')
  assert.equal(searchPeople('Harbone')[0].id, 'ann')
  assert.ok(searchPeople('Salford Priors').some((p) => p.id === 'thomas-1759'))
})
test('Marriage, maternity and speculative identity keep their own assessments', () => {
  assert.equal(claims.C025.status, 'strong')
  assert.equal(claims.C023.status, 'disputed')
  assert.deepEqual(
    documents(sourceRows(claims.C023)).map((d) => d.id),
    ['thomas-profile', 'family-history'],
  )
  assert.equal(claims.C046.status, 'very-weak')
  assert.notEqual(claims.C046.subject, claims.C046.object)
})
test('Page and leaf references preserve the correct numbering', () => {
  assert.equal(citation('family-history', '65').fragment, '#page=66')
  assert.deepEqual(pageLocators('family-history', '62-65'), ['62', '63', '64', '65'])
  assert.match(citation('kinlet-register', '36').image, /leaf-036.jpg$/)
  assert.equal(citation('kinlet-register', '36').fragment, '#page=36')
})
test('Every citation resolves to an original, text and any referenced scans', () => {
  for (const row of allRows)
    for (const loc of pageLocators(row.source, row.locator)) {
      const { file, text, image } = citation(row.source, loc)
      assert.ok(file && text)
      for (const path of [file, text, ...(image ? [image] : [])])
        assert.ok(existsSync(new URL('../../' + path, import.meta.url)), path)
    }
})

test('Census sources stay attached to the right identities and conflicts', () => {
  for (const [id, source] of [
    ['C157', 'cen-1841-studley'],
    ['C158', 'cen-1841-studley'],
    ['C148', 'cen-1891-bell-inn'],
    ['C160', 'cen-1861-monk-lodger'],
  ]) assert.ok(sourceRows(claims[id]).some((row) => row.source === source), id)
  assert.ok(claims.C010.counterevidence.some((row) => row.source === 'cen-1891-turner-street'))
  assert.equal(claims.C160.relation, 'possibly_same_as')
  assert.ok(searchPeople('Jennings').some((p) => p.id === 'elizabeth-jennings'))
  assert.notEqual(people['robert-monk'].profile, people.robert.profile)
})

test('Monk sibling lines with different grades can be selected separately', () => {
  for (const view of [full, layout('family', 'james')]) {
    const lanes = view.edges.filter((e) => ['C049', 'C050', 'C161', 'C162'].includes(e.id))
    assert.equal(new Set(lanes.map((e) => e.data.lane)).size, 4)
  }
})

test('Thomas’s family view keeps both weddings separate from the disputed parents', () => {
  const family = layout('family', 'thomas-1759')
  const visible = family.edges.flatMap((e) => e.data.records.map((r) => r.id))
  for (const id of ['C021','C022','C023','C024','C025','C163','C164','C165']) assert.ok(visible.includes(id), id)
  assert.equal(claims.C163.relation, 'married_to')
  for (const id of ['C164','C165']) assert.equal(claims[id].relation, 'possibly_same_as')
})

test('The two Salford record pairs line up for comparison', () => {
  for (const view of [full, layout('family','thomas-1759'),layout('family','mary-derling')]) {
    for (const id of ['C164', 'C165']) {
      const {src, dst, kind} = view.edges.find((e) => e.id === id).data
      assert.equal(kind, 'possibly_same_as')
      assert.equal(src.x, dst.x)
      assert.ok(Math.abs(src.y - dst.y) > HEIGHT + 32)
    }
  }
})

test('The Arrow groom has distinct Bayton and Salford baptism candidates', () => {
  const visible = layout('family', 'thomas-arrow').edges.flatMap((e) => e.data.records)
  for (const id of ['C027', 'C169']) {
    assert.ok(visible.some((c) => c.id === id))
    assert.equal(claims[id].relation, 'possibly_same_as')
  }
  assert.notEqual(claims.C027.subject, claims.C169.subject)
  assert.ok(searchPeople('Dofin').some((p) => p.id === 'rachel-dofin-1729'))
})

test('Sambourn spouses and the two 1787 weddings stay separate', () => {
  assert.notEqual(claims.C170.subject, claims.C171.subject)
  assert.notEqual(claims.C170.object, claims.C171.object)
  assert.equal(claims.C172.relation, 'possibly_same_as')
  assert.equal(claims.C172.status, 'weak')
  assert.notEqual(claims.C173.subject, claims.C019.subject)
  assert.notEqual(claims.C173.object, claims.C019.object)
  for (const id of ['C170', 'C171', 'C172', 'C173']) {
    assert.ok(full.edges.some((e) => e.data.records.some((c) => c.id === id)))
  }
})

test('The Angel grant identifies a daughter without resolving the 1759 maternity dispute', () => {
  const child = 'anne-angel-1742'
  assert.deepEqual(
    graph.claims.filter((c) => c.object === child && c.relation === 'parent_of').map((c) => c.subject).sort(),
    ['angel', 'hannah-1736'],
  )
  for (const c of [claims.C174, claims.C175]) {
    assert.equal(c.status, 'likely')
    assert.ok(c.evidence.some((row) => row.source === 'wcro-angel-1742'))
  }
  for (const c of [claims.C021, claims.C023]) {
    assert.equal(c.status, 'disputed')
    assert.ok(!c.evidence.some((row) => row.source === 'wcro-salford-hubourn'))
  }
})

test('The Alcester marriage and the identity of its groom have distinct grades', () => {
  assert.equal(claims.C176.status, 'recorded')
  assert.equal(claims.C016.status, 'reported')
  assert.equal(claims.C181.status, 'unproven')
  assert.equal(claims.C181.subject, 'charles-1819')
  assert.equal(claims.C181.object, 'charles')
})

test('One Bidford child can be compared to three separate brides with their own families', () => {
  const view = layout('family', 'anne-harburn-1734')
  const visible = view.edges.flatMap((e) => e.data.records.map((c) => c.id))
  for (const id of ['C182','C187','C188','C189','C192','C025','C023','C193','C199','C200','C201']) {
    assert.ok(visible.includes(id), id)
  }
  assert.deepEqual(['C201','C200','C199'].map((id) => claims[id].object),
    ['ann-harbone-1751','ann','ann-harbon-1760'])
  assert.equal(claims.C199.status, 'weak')
  assert.equal(claims.C200.status, 'unproven')
  assert.equal(claims.C201.status, 'unproven')
  assert.ok(searchPeople('Ann Harbone').some((p) => p.id === 'ann-harbone-1751'))
  assert.ok(searchPeople('Ann Daniel').some((p) => p.id === 'ann-harbon-1760'))
})

test('Studley keeps the baptism, census, wedding and unassigned burial distinct', () => {
  const view = layout('family', 'thomas-bidford-child-thomas')
  checkDiagram(view)
  const ids = view.edges.flatMap(e => e.data.records.map(c => c.id))
  for (const id of ['C138', 'C139', 'C205', 'C206', 'C207', 'C208', 'C209', 'C210', 'C211', 'C212']) assert.ok(ids.includes(id))
  assert.equal(claims.C205.status, 'likely')
  assert.equal(claims.C208.status, 'weak')
  assert.equal(claims.C209.status, 'unproven')
  assert.equal(claims.C210.status, 'likely')
  assert.equal(claims.C211.status, 'weak')
  assert.equal(claims.C212.status, 'weak')
  assert.notEqual(people['jane-salford-1853'].profile, people['jane-bidford-1830'].profile)
})

test('Joseph’s wedding and baptism remain distinct claims', () => {
  const view = layout('family', 'thomas-bidford-child-joseph')
  checkDiagram(view)
  const ids = view.edges.flatMap((e) => e.data.records.map((r) => r.id))
  assert.ok(ids.includes('C213') && ids.includes('C214'))
  assert.equal(claims.C213.status, 'recorded')
  assert.equal(claims.C214.status, 'weak')
  assert.notEqual(claims.C214.subject, claims.C214.object)
})

test('Bidford weddings have separate spouse and identity claims', () => {
  const view = layout('family', 'charles-child-robert-malin')
  checkDiagram(view)
  const ids = view.edges.flatMap((e) => e.data.records.map((r) => r.id))
  for (const id of ['C215', 'C216', 'C217', 'C218']) assert.ok(ids.includes(id))
  assert.deepEqual(['C215', 'C216','C217','C218'].map(id => claims[id].status), ['recorded','recorded','weak','likely'])
})

test('Studley records Esther as mother without inventing William’s father or grandparents', () => {
  for (const id of ['thomas-bidford-child-thomas', 'william-studley-1841']) {
    const view = layout('family', id)
    checkDiagram(view)
    const shown = view.edges.flatMap(e => e.data.records.map(r => r.id))
    for (const key of ['C219','C220','C221','C222']) assert.ok(shown.includes(key))
  }
  assert.equal(claims.C219.status, 'recorded')
  assert.equal(claims.C220.status, 'likely')
  assert.equal(claims.C221.status, 'weak')
  assert.equal(claims.C222.status, 'weak')
  const williamParents = graph.claims.filter(c => c.relation === 'parent_of' && c.object.startsWith('william-studley-'))
  assert.deepEqual(williamParents.map(c => c.subject), ['esther-studley-1839'])
})
