import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { readFileSync, readdirSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { dirname, resolve, extname, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import MarkdownIt from 'markdown-it'
import { allRows, citation, catalog, graph, pageLocators } from './src/model.js'
const root = fileURLToPath(new URL('../', import.meta.url))

// Serve and export only the public evidence used in this graph.
const files = new Map()
function add(path) {
  if (!path || files.has(path)) return
  const disk = resolve(root, path)
  if (
    !disk.startsWith(root) ||
    !existsSync(disk) ||
    (path !== 'INTERESTING_FACTS.md' && !/^(research|sources|people|reports)\//.test(path))
  )
    throw Error('Invalid archive path: ' + path)
  files.set(path, disk)
}
for (const row of allRows) {
  for (const locator of pageLocators(row.source, row.locator)) {
    const { file, text, image } = citation(row.source, locator)
    ;[file, text, image, catalog[row.source].markdown].forEach(add)
  }
}
graph.people.forEach((p) => add('people/' + p.profile))
graph.claims.forEach((c) => add('research/investigations/claims/' + c.id + '.md'))
add('INTERESTING_FACTS.md')
for (const [page] of readFileSync(resolve(root, 'INTERESTING_FACTS.md'), 'utf8').matchAll(
  /sources\/family\/pages\/printed-\d+\.md/g,
)) {
  add(page)
  add(page.replace('.md', '.jpg'))
}
for (const c of graph.claims)
  if (c.question) add('research/investigations/' + c.question.toLowerCase() + '.md')
add('research/questions.md')
add('reports/salford/parents-1759.pdf')
add('reports/salford/st-matthew-visit.pdf')
add('reports/salford/st-matthew-visit.md')
for (const name of ['thomas-baptism-window', 'thomas-coverage', 'three-williams', 'hemming-craner', 'maria-houghton-studley', 'alcester-district-comparisons', 'bidford-groom-1871', 'alcester-kin', 'drinkwater-weddings', 'joshua-robbins', 'oughton-crosschecks', 'alcester-west-burials', 'ludlow-richard-gap', 'neen-stary-households', 'pool-exhall', 'tomms-town-marys', 'joseph-age', 'oversley-children', 'cookhill-smith', 'key-hill-roberts', 'robert-moor-street', 'church-preen-kite', 'arrow-diphtheria', 'grafton-cantlow', 'daniel-1763', 'eckington-bailiff', 'marston-1822', 'calendar-gaps', 'executor-trades', 'weethley-arrow', 'arrow-soldiers', 'salford-copies', 'oliver-summers', 'george-probate', 'sambourne-eliza', 'henley-wootton', 'amelia-sanford', 'summers-studley',
  'welford-george', 'studley-census', 'jane-summers', 'slatter-settlement', 'job-houghton', 'studley-marriage',
  'esther-houghton', 'mary-burials', 'derling-probate', 'mamble-william', 'tomms-town', 'mary-or-ann', 'arrow-salford', 'round-stephens', 'wilkes-hill', 'george-hemming',
  'monk-jennings', 'woodchester', 'fladbury-ipsley', 'three-anns', 'cleeve-daniels', 'ann-phillips', 'edkins', 'rachel-dofin', 'monk-evidence',
  'salford-names', 'diocesan-returns', 'tibbs-family', 'coughton-followup', 'pitt-family',
  'salford-neighbours', 'lench-salford', 'mamble-1696', 'weethley', 'nancey',
  'sambourn-arrow', 'adult-thomas', 'george-eleanor', 'kinlet-kin', 'derling-family', 'alcester-session',
  'arrow-witnesses', 'salford-probate', 'hartlebury', 'spragg-heirs',
  'salford-1730', 'st-matthew', 'coughton-licence-1748', 'sprage-harton',
  'bayton-households', 'bayton-kinlet', 'studley-younger', 'tenants-and-rates', 'charles-elizabeth']) {
  add('research/investigations/' + name + '.md')
}
for (const key of ['cleeve-prior-marriages', 'peck-grice-1896', 'worcester-diocese-bundles', 'george-eatington-alderminster', 'worcester-digest-alcester',
  'mamble-monuments', 'phillimore-bradley-1767', 'wcro-salford-hubourn', 'wcro-angel-1742',
  'ludlow-richards-1584-1691', 'chelmarsh-wall-horton', 'lench-howton-marriages', 'neen-savage-haughtons',
  'hartlebury-order-book', 'ludlow-pitt-1716', 'neen-howton-1733-1760', 'ancestry-63053-locator',
  'wcro-dr0399-38', 'wcro-dr0399-249', 'wcro-dr0399-253', 'wcro-dr0399-254', 'wcro-dr0399-63',
  'wcro-dr0399-1', 'wcro-dr0399-2', 'wcro-dr0399-4']) {
  add(catalog[key].file)
  add(catalog[key].markdown)
}
// Keep the primary Studley and Arrow comparisons available without a connection.
for (const name of ['thomas-baptism-window', 'thomas-coverage', 'three-williams', 'hemming-craner', 'maria-houghton-studley', 'alcester-district-comparisons', 'bidford-groom-1871', 'alcester-kin', 'drinkwater-weddings', 'joshua-robbins', 'oughton-crosschecks', 'alcester-west-burials', 'ludlow-richard-gap', 'neen-stary-households', 'pool-exhall', 'tomms-town-marys', 'joseph-age', 'oversley-children', 'cookhill-smith', 'key-hill-roberts', 'robert-moor-street', 'church-preen-kite', 'arrow-diphtheria', 'grafton-cantlow', 'daniel-1763', 'eckington-bailiff', 'marston-1822', 'calendar-gaps', 'executor-trades', 'weethley-arrow', 'arrow-soldiers', 'salford-copies', 'oliver-summers', 'george-probate', 'sambourne-eliza', 'henley-wootton', 'amelia-sanford', 'summers-studley',
  'welford-george', 'studley-census', 'jane-summers', 'slatter-settlement', 'job-houghton', 'studley-marriage',
  'esther-houghton', 'mary-burials', 'derling-probate', 'mamble-william', 'tomms-town', 'george-hemming', 'wilkes-hill', 'mary-or-ann', 'arrow-salford',
  'round-stephens', 'studley-younger', 'woodchester', 'fladbury-ipsley', 'monk-jennings']) {
  const article = readFileSync(resolve(root, 'research/investigations/' + name + '.md'), 'utf8')
  for (const match of article.matchAll(/\]\(\.\.\/\.\.\/(sources\/[^)#]+\.md)(?:#[^)]*)?\)/g)) {
    const source = catalog[posix.basename(match[1], '.md')]
    if (source?.markdown === match[1]) {
      add(source.markdown)
      if (source.file) add(source.file)
    }
  }
}
add('research/grading.md')
add('research/investigations/peters-dofin.md')
for (const source of Object.values(catalog)) {
  if (/^(worcester-marriage-licences|salford-archive-checks|search-sp-)/.test(source.id) || source.id === 'bt') {
    add(source.file)
    add(source.markdown)
  }
}
add('research/investigations/bidford-studley.md')
add('research/investigations/census-households.md')
add('research/decisions/history.md')
for (const source of Object.values(catalog)) {
  if (source.file?.startsWith('sources/census/')) {
    add(source.file)
    add(source.markdown)
  }
}
add('reports/current/houghton-tree-and-bonds.pdf')
const git = 'https://github.com/samhoughton123/houghton-family-tree/blob/main/'
function render(path) {
  const md = new MarkdownIt({ html: false, linkify: false })
  const link = md.renderer.rules.link_open
  md.renderer.rules.link_open = (tokens, i, opts, env, self) => {
    const href = tokens[i].attrGet('href')
    if (!/^(https?:|#)/i.test(href)) {
      const [file, anchor] = href.split('#')
      const target = posix.normalize(posix.join(posix.dirname(path), file))
      const relative = files.has(target)
        ? file + (target.endsWith('.md') && !anchor ? '.html' : '')
        : git + target
      tokens[i].attrSet(
        'href',
        (anchor && file.endsWith('.md') ? git + target : relative) + (anchor ? '#' + anchor : ''),
      )
    }
    return link ? link(tokens, i, opts, env, self) : self.renderToken(tokens, i, opts)
  }
  const body = md.render(readFileSync(files.get(path), 'utf8'))
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Houghton · Archive document</title><style>body{margin:3rem auto;padding:0 22px;max-width:920px;background:#fbfaf6;color:#263934;font:16px/1.6 system-ui;overflow-wrap:anywhere}h1,h2{font-family:Georgia,serif;line-height:1.2}a{color:#206452}pre{white-space:pre-wrap;background:white;padding:16px;border:1px solid #ddd}table{display:block;overflow:auto;border-collapse:collapse}td,th{border:1px solid #ddd;padding:6px}img{max-width:100%}nav{font-size:13px;letter-spacing:.06em}</style><nav>HOUGHTON &nbsp; / &nbsp; FAMILY ARCHIVE</nav>' +
    body +
    '</html>'
  )
}
function bundledNotices() {
  const lock = JSON.parse(readFileSync(resolve(root, 'site/package-lock.json'), 'utf8'))
  const notices = []
  for (const [folder, info] of Object.entries(lock.packages)) {
    if (!folder || info.dev) continue
    const dir = resolve(root, 'site', folder)
    const license = readdirSync(dir).find((name) => /^license/i.test(name))
    if (license)
      notices.push(folder.slice(13) + ' ' + info.version + '\n' + readFileSync(resolve(dir, license), 'utf8'))
  }
  return notices.join('\n\n')
}

function archive() {
  return {
    name: 'family-archive',
    configureServer(server) {
      server.middlewares.use('/archive/', (req, res) => {
        const name = req.url.split('?')[0].slice(1)
        const path = name.replace(/\.md\.html$/, '.md')
        if (!files.has(path)) {
          res.statusCode = 404
          res.end('Archive file not included')
          return
        }
        res.setHeader(
          'Content-Type',
          name !== path
            ? 'text/html; charset=utf-8'
            : { '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.json': 'application/json' }[
                extname(path)
              ] || 'text/plain; charset=utf-8',
        )
        res.end(name !== path ? render(path) : readFileSync(files.get(path)))
      })
    },
    writeBundle(opts) {
      writeFileSync(resolve(opts.dir, 'THIRD-PARTY-NOTICES.txt'), bundledNotices())
      for (const [path, disk] of files) {
        const target = resolve(opts.dir, 'archive', path)
        mkdirSync(dirname(target), { recursive: true })
        copyFileSync(disk, target)
        if (path.endsWith('.md')) writeFileSync(target + '.html', render(path))
      }
    },
  }
}
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile(), archive()],
  server: { fs: { allow: [fileURLToPath(new URL('.', import.meta.url)), resolve(root, 'data')] } },
})
