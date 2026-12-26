import React, { useState, useEffect, useRef } from 'react'
import { X, ArrowUpRight, ArrowLeft, ChevronRight, FileText, AlertCircle, GitFork } from 'lucide-react'
import {
  people,
  links,
  other,
  kind,
  relation,
  subtitle,
  statusLabel,
  groups,
  groupFor,
  explanation,
  graph,
  catalog,
  requests,
  queue,
  events,
  documents,
  sourceTitle,
  citation,
  sourceRows,
  pageLocators,
  archiveURL,
  readable,
} from './model'
import { SalfordSummary } from './Salford'
import { salfordLinks, salfordPeople, claims } from './model'
import { Cameo } from './Tree'

function Out({ href, children, className }) {
  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={14} />
    </a>
  )
}
export function Grade({ status }) {
  return (
    <span className="grade" style={{ '--grade': groups[groupFor(status)].color }}>
      <i />
      {statusLabel(status)}
    </span>
  )
}

function References({ rows }) {
  return (
    <div className="refs">
      {rows.map(({ source, locator }, i) => {
        const r = citation(source, locator)
        return (
          <Out key={i} href={r.image ? archiveURL(r.image) : readable(r.text)}>
            <FileText size={14} />
            <span>
              {sourceTitle(source)}
              {r.label ? ' · ' + r.label : ''}
            </span>
          </Out>
        )
      })}
    </div>
  )
}

function Document({ doc }) {
  const { id, locators } = doc
  const main = citation(id, locators[0])
  const source = catalog[id]
  const ext = source.file.split('.').pop().toUpperCase()
  const scans = locators.flatMap((value) => pageLocators(id, value))
  return (
    <article className="document">
      <div className="doc-head">
        <FileText size={18} />
        <div>
          <h4>{sourceTitle(id)}</h4>
          <code>{id}</code>
        </div>
      </div>
      {main.image && (
        <Out className="preview" href={archiveURL(main.image)}>
          <img src={archiveURL(main.image)} alt={main.label} loading="lazy" />
        </Out>
      )}
      <p>{source.status}</p>
      {main.image ? (
        <div className="pages">
          {[...new Set(scans)].map((n) => {
            const r = citation(id, n)
            return (
              <React.Fragment key={n}>
                <Out href={archiveURL(r.image)}>{r.label}</Out>
                {scans.length > 1 && id === 'family-history' && <Out href={readable(r.text)}>Text {n}</Out>}
              </React.Fragment>
            )
          })}
        </div>
      ) : (
        locators.length > 0 && <p className="locator">{locators.join(' · ')}</p>
      )}
      <div className="doc-links">
        <Out href={archiveURL(main.file) + main.fragment}>
          {ext === 'PDF' ? 'Open PDF' : ext === 'MD' ? 'Raw notes' : 'Raw ' + ext}
        </Out>
        <Out href={readable(main.text)}>Read text</Out>
        {main.text !== main.file && <Out href={archiveURL(main.text)}>Markdown</Out>}
        {main.url && <Out href={main.url}>Online source</Out>}
      </div>
    </article>
  )
}
function PersonSummary({ p, open, showEdge }) {
  const connected = links(p.id)
  return (
    <>
      <h3>Overview</h3>
      <p>{p.note || 'Known from the relationships below. Further biographical details are still needed.'}</p>
      {!!p.aliases.length && <p className="note">Also recorded as {p.aliases.join(' · ')}</p>}
      {['thomas-bidford-child-thomas', 'thomas-studley-1869', 'george-1841'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/thomas-coverage.md')}>Where was Thomas after 1841?</Out>}
      {['thomas-bidford-child-thomas', 'thomas-studley-1869', 'george-1841'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/thomas-baptism-window.md')}>Did Thomas have a late baptism?</Out>}
      {['thomas-bidford-child-thomas', 'hester-bidford-1821', 'esther-studley-1839', 'william-studley-1839', 'william-studley-1841'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/three-williams.md')}>Which William lived with Thomas and George?</Out>}
      {['george-1841','george-studley-1850','ann-hemming-1850'].includes(p.id) && <>
        <Out className="text-link" href={readable('research/investigations/hemming-craner.md')}>George’s wedding and the two fathers</Out>
        <Out className="text-link" href={readable('research/investigations/maria-houghton-studley.md')}>Maria Houghton’s will and the witness question</Out>
      </>}
      {['thomas-bidford-child-thomas','joseph-bidford-1825','thomas-bidford-child-joseph','mary-1844'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/alcester-district-comparisons.md')}>Alcester deaths · another Mary in 1859 and Joseph in 1882</Out>}
      {['thomas-1759','ann','mary-derling'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/alcester-kin.md')}>Can the witnesses distinguish Ann from Mary?</Out>}
      {['thomas-bidford-child-joseph', 'joseph-bidford-1825', 'ann-pool-1825', 'thomas-bidford-child-richard'].includes(p.id) && (
        <>
          <Out className="text-link" href={readable('research/investigations/pool-exhall.md')}>The 1825 marriage and the Grafton family</Out>
          <Out className="text-link" href={readable('research/investigations/joseph-age.md')}>The age conflict in the 1881 workhouse</Out>
          <Out className="text-link" href={readable('research/investigations/cookhill-smith.md')}>Joseph the smith and Joseph the labourer</Out>
        </>
      )}
      {['charles', 'elizabeth-malin', 'charles-child-robert-malin', 'robert-bidford-1852', 'ann-elizabeth-drinkwater-1852', 'ann-elizabeth-houghton-1871', 'thomas-drinkwater-1871'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/drinkwater-weddings.md')}>Ann Elizabeth at two weddings · ages, fathers and children</Out>}
      {['thomas-bidford-child-joseph', 'joseph-bidford-1825', 'ann-pool-1825'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/joshua-robbins.md')}>Joshua’s estate and the two John Robbins marriages</Out>}
      {['thomas-bidford-child-thomas', 'mary-1844', 'thomas-studley-1869'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/alcester-west-burials.md')}>Mary and Thomas across the county boundary</Out>}
      {['thomas-1759','thomas-bidford','ann','mary-derling'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/oughton-crosschecks.md')}>Joseph Orton and Joseph Houghton in 1768</Out>}
      {['richard-1634','richard-1635','richard-kinlet','william-1660'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/ludlow-richard-gap.md')}>Missing years in Ludlow</Out>}
      {['charles', 'elizabeth-malin', 'charles-child-robert-malin'].includes(p.id) && (
        <>
          <Out className="text-link" href={readable('research/investigations/key-hill-roberts.md')}>Which Robert was buried in 1862?</Out>
          <Out className="text-link" href={readable('research/investigations/robert-moor-street.md')}>The brewer and his neighbour at 89 and 90 Moor Street</Out>
        </>
      )}
      {['mary-spragg', 'mary-1844', 'thomas-bidford-child-thomas', 'thomas-studley-1869'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/tomms-town-marys.md')}>Three Marys at Studley and the two 1862 registrations</Out>}
      {['ann', 'ann-harbon-1760', 'john-daniel-1760', 'richard-daniel-1764', 'ann-daniel-1767', 'thomas-1759'].includes(p.id) && (
        <>
          <Out className="text-link" href={readable('research/investigations/grafton-cantlow.md')}>Could the 1763 burial change the Daniel family?</Out>
          <Out className="text-link" href={readable('research/investigations/daniel-1763.md')}>Was Ann Daniel a child?</Out>
        </>
      )}
      {['thomas-bidford-child-thomas', 'thomas-studley-1869'].includes(p.id) && (
        <>
          <Out className="text-link" href={readable('research/investigations/eckington-bailiff.md')}>The 1861 bailiff and the ages of the two men</Out>
          <Out className="text-link" href={readable('research/investigations/marston-1822.md')}>Who married at Marston in 1822?</Out>
        </>
      )}
      {p.id === 'thomas-1759' && <Out className="text-link" href={readable('research/investigations/salford-copies.md')}>Do other parishes record this baptism?</Out>}
      {['george-1841', 'george-studley-1850', 'george-bidford-1827'].includes(p.id) && (
        <>
          <Out className="text-link" href={readable('research/investigations/weethley-arrow.md')}>Five children buried at Arrow</Out>
          <Out className="text-link" href={readable('research/investigations/arrow-diphtheria.md')}>What the Registrar-General recorded in Arrow</Out>
          <Out className="text-link" href={readable('research/investigations/oversley-children.md')}>Fanny, the workhouse and the parish boundary</Out>
          <Out className="text-link" href={readable('research/investigations/executor-trades.md')}>Eliza’s executors and the undated George</Out>
        </>
      )}
      {['jane-bidford-1830', 'jane-salford-1853', 'james-summers-1853'].includes(p.id) && <Out className="text-link" href={readable('research/investigations/oliver-summers.md')}>The Summers family at Littlewood Green</Out>}
      {['thomas-bidford-child-thomas', 'george-1841', 'george-studley-1850', 'george-bidford-1827', 'ann-hemming-1850', 'thomas-studley-1869', 'jane-bidford-1830', 'jane-salford-1853', 'james-summers-1853'].includes(p.id) && (
        <>
          <h3>Tomms Town, Studley</h3>
          <Out className="text-link" href={readable('research/investigations/tomms-town.md')}>Two Thomases, the baptism gap and the deaths</Out>
          <Out className="text-link" href={readable('research/investigations/studley-census.md')}>George’s age, trade and other candidates</Out>
          <Out className="text-link" href={readable('research/investigations/jane-summers.md')}>Jane’s likely marriage and the search for her father</Out>
          <Out className="text-link" href={readable('research/investigations/studley-marriage.md')}>Who married Thomas?</Out>
          <Out className="text-link" href={readable('research/investigations/george-probate.md')}>The Weethley child and the two deaths</Out>
          <Out className="text-link" href={readable('research/investigations/summers-studley.md')}>Which Jane was buried at Studley?</Out>
          <Out className="text-link" href={readable('research/investigations/george-hemming.md')}>George, Ann Hemming and the 1866 death</Out>
        </>
      )}
      {['Parent', 'Spouse', 'Child', 'Possible match'].map((group) => {
        const rows = connected.filter((c) => kind(c, p.id) === group)
        if (!rows.length) return null
        return (
          <section key={group}>
            <h3>
              {
                {
                  Parent: p.id === 'thomas-1759' ? 'Proposed parents' : 'Parents',
                  Spouse: 'Marriage',
                  Child: 'Children',
                  'Possible match': 'Possible matches',
                }[group]
              }{' '}
              <span>{rows.length}</span>
            </h3>
            {rows.map((c) => {
              const target = other(c, p.id)
              return (
                <div className="rel-card" key={c.id}>
                  <button className="rel-title" onClick={() => open(target)}>
                    <Cameo id={target} size={33} />
                    <strong>{people[target].name}</strong>
                    <ChevronRight size={16} />
                  </button>
                  <button className="inspect-link" onClick={() => showEdge([c])}>
                    <Grade status={c.status} />
                    <span>{c.id} · Inspect link</span>
                    <ChevronRight size={13} />
                  </button>
                  <p>{c.reason}</p>
                  {c.gap && <p className="note">{c.gap}</p>}
                  <References rows={c.evidence.slice(0, 1)} />
                </div>
              )
            })}
          </section>
        )
      })}
    </>
  )
}
function EdgeSummary({ c }) {
  return (
    <>
      <div className="assess">
        <Grade status={c.status} />
        <span>{c.id}</span>
      </div>
      <p className="note">{explanation[c.status]}</p>
      <h3>Supporting evidence</h3>
      <p>{c.reason}</p>
      <References rows={c.evidence} />
      {c.counterevidence.length > 0 && (
        <>
          <h3>Competing evidence</h3>
          <References rows={c.counterevidence} />
        </>
      )}
      {c.gap && (
        <div className="gap">
          <AlertCircle size={18} />
          <div>
            <strong>What remains open</strong>
            <p>{c.gap}</p>
          </div>
        </div>
      )}
      {c.question && (
        <Out
          className="text-link"
          href={readable('research/investigations/' + c.question.toLowerCase() + '.md')}
        >
          {c.question} · {queue.find((q) => q.id === c.question)?.title}
        </Out>
      )}
    </>
  )
}
function Details({ p, c }) {
  const q = c && queue.find((q) => q.id === c.question)
  const ids = c ? [c.id] : links(p.id).map((r) => r.id)
  const originals = requests.filter((r) => r.claims.some((id) => ids.includes(id)) && r.status === 'missing')
  const timeline = p
    ? events(p.id)
    : graph.events.filter((e) => e.participants.includes(c.subject) && e.participants.includes(c.object))
  return (
    <>
      {p && (
        <>
          <h3>Archive profile</h3>
          <p>
            {p.name} · <code>{p.id}</code>
          </p>
          <Out className="text-link" href={readable('people/' + p.profile)}>
            Full profile
          </Out>
          {p.report_page && (
            <Out
              className="text-link"
              href={archiveURL('reports/current/houghton-tree-and-bonds.pdf#page=' + (p.report_page + 1))}
            >
              Illustrated report · p. {p.report_page}
            </Out>
          )}
        </>
      )}
      {c && (
        <>
          <h3>Relationship</h3>
          <p>
            {relation(c)} · <code>{c.id}</code>
          </p>
          <Out className="text-link" href={readable('research/investigations/claims/' + c.id + '.md')}>
            Open case file
          </Out>
        </>
      )}
      {q && (
        <>
          <h3>
            {q.id} · {q.title}
          </h3>
          <p>{q.action}</p>
          <p className="note">{q.why}</p>
        </>
      )}
      {!!timeline.length && (
        <section>
          <h3>{p ? 'Timeline' : 'Shared records'}</h3>
          {timeline.map((e) => (
            <article key={e.id} className="event">
              <strong>
                {e.when} · {e.where}
              </strong>
              <p>
                {e.kind} · {e.description}
              </p>
              <References rows={e.sources} />
            </article>
          ))}
        </section>
      )}
      {!!originals.length && (
        <>
          <h3>Originals to find</h3>
          {originals.map((r) => (
            <p className="original" key={r.id}>
              {r.record}
            </p>
          ))}
        </>
      )}
      <Out className="text-link" href={readable('research/grading.md')}>
        How evidence is graded
      </Out>
    </>
  )
}
export default function Inspector({ selection, open, move, showEdge, back, close, canBack, compare }) {
  const [tab, setTab] = useState('Evidence')
  const scroll = useRef(null)
  const p = selection.type === 'person' ? people[selection.id] : null
  const c = p ? null : selection.records.find((r) => r.id === selection.id)
  const related = p ? salfordPeople.has(p.id) : salfordLinks.includes(c.id)
  const context = p?.id === 'thomas-1759'
    ? ['C025', 'C163', 'C164', 'C165'].flatMap((id) => sourceRows(claims[id])) : []
  const guides = related ? ['worcester-marriage-licences', 'salford-archive-checks', 'bt']
    .map((source) => ({ source, locator: '' })) : []
  const docs = documents([
    ...(p ? [...links(p.id).flatMap(sourceRows), ...events(p.id).flatMap((e) => e.sources)] : sourceRows(c)),
    ...context, ...guides,
  ])
  useEffect(() => {
    scroll.current.scrollTop = 0
  }, [tab, selection.id])
  const sub = p ? subtitle(p.id).filter(Boolean) : []
  return (
    <aside className="inspector" aria-label="Evidence inspector">
      <div className="panel-heading">
        {canBack && (
          <button aria-label="Previous selection" onClick={back}>
            <ArrowLeft size={18} />
          </button>
        )}
        <span>{p ? 'Person profile' : relation(c)}</span>
        <button className="close" aria-label="Close inspector" onClick={close}>
          <X size={20} />
        </button>
      </div>
      {p ? (
        <div className="person-heading">
          <Cameo id={p.id} size={65} />
          <div>
            <h2>{p.name}</h2>
            <div className="meta">{sub.join(' · ')}</div>
          </div>
          <button
            className="focus"
            onClick={() => move(p.id)}
            title="Show this family group"
            aria-label="Show this family group"
          >
            <GitFork size={18} />
          </button>
        </div>
      ) : (
        <div className="edge-heading">
          {selection.branches?.length > 1 && (
            <label className="child-picker">
              Child
              <select
                value={c.object}
                onChange={(e) => {
                  const records = selection.branches.find((rs) => rs[0].object === e.target.value)
                  showEdge(records, records.find((r) => r.subject === c.subject).id, selection.branches)
                }}
              >
                {selection.branches.map(([r]) => (
                  <option key={r.id} value={r.object}>
                    {people[r.object].name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {selection.records.length > 1 && (
            <div className="parents-tabs">
              {selection.records.map((r) => (
                <button
                  key={r.id}
                  aria-pressed={r.id === c.id}
                  onClick={() => showEdge(selection.records, r.id, selection.branches)}
                >
                  {people[r.subject].name}
                </button>
              ))}
            </div>
          )}
          {[c.subject, c.object].map((id, i) => (
            <React.Fragment key={id}>
              {i > 0 && (
                <div className="connector">
                  {
                    {
                      parent_of: 'Parent of',
                      married_to: 'Married to',
                      possibly_same_as: 'Possibly the same person as',
                    }[c.relation]
                  }
                </div>
              )}
              <button className="edge-name" onClick={() => open(id)}>
                <Cameo id={id} size={37} />
                <span>
                  {people[id].name}
                  <small>{subtitle(id).join(' ')}</small>
                </span>
                <ChevronRight size={18} />
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
      <div className="tabs">
        {['Evidence', 'Documents', 'Details'].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
            {t === 'Documents' && <span>{docs.length}</span>}
          </button>
        ))}
      </div>
      <div className="panel-body" ref={scroll}>
        {tab === 'Evidence' && related && <SalfordSummary compare={compare} />}
        {tab === 'Evidence' && (p ? <PersonSummary {...{ p, open, showEdge }} /> : <EdgeSummary c={c} />)}
        {tab === 'Documents' && (
          <>
            <p className="note">
              Sources for {p ? 'this person’s events and relationships' : 'this specific link'}, including
              conflicting readings. {context.length > 0 && "Includes both candidate weddings for comparison."}
            </p>
            {related && <p className="note">The archive guides and search log explain where to look. They carry no weight for parentage.</p>}
            {docs.map((d) => (
              <Document key={d.id} doc={d} />
            ))}
          </>
        )}
        {tab === 'Details' && <Details p={p} c={c} />}
      </div>
    </aside>
  )
}
