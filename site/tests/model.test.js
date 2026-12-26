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
