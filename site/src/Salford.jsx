import React, { useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, GitFork, Printer, X } from 'lucide-react'
import { archiveURL, claims, readable, statusLabel } from './model'

const git = 'https://github.com/samhoughton123/houghton-family-tree/blob/main/'
function Source({ path, children }) {
  const local = ['research/investigations/mary-or-ann.md', 'research/investigations/arrow-salford.md',
    'sources/archives/warwickshire/wcro-salford-register-check.md'].includes(path)
  return <a href={local ? readable(path) : git + path} target="_blank" rel="noreferrer">{children} <ArrowUpRight size={12} /></a>
}
function Link({ id, inspect, children }) {
  return (
    <a href={git + 'research/investigations/claims/' + id + '.md'}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return
        e.preventDefault()
        inspect(id)
      }}>
      {children}{!['C020','C027'].includes(id) && <span> · {statusLabel(claims[id].status)}</span>}
    </a>
  )
}

export function SalfordSummary({ compare }) {
  return <section className="salford-summary">
    <strong>Who were Thomas’s parents?</strong>
    <p>The baptism index confirms Thomas in 1759. It names neither parent.
      “Same person?” compares two records within one generation. Both proposed mothers remain possible.</p>
    <button onClick={compare}><GitFork size={16} />Compare the two marriages</button>
  </section>
}

export default function Salford({ close, inspect, child, brides }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return createPortal(
    <dialog className="salford" ref={ref} aria-labelledby="salford-title" onCancel={close}
      onClick={(e) => { if (e.target === ref.current) close() }}>
      <article>
        <div className="case-tools">
          <span>Houghton family archive</span>
          <a href={archiveURL('reports/salford/st-matthew-visit.pdf')} target="_blank" rel="noreferrer">Warwick visit pack (PDF)</a>
          <button onClick={() => window.print()}><Printer size={16} />Print</button>
          <button aria-label="Close comparison" onClick={close}><X size={20} /></button>
        </div>
        <div className="case-body">
          <div className="case-label">Salford Priors &nbsp; / &nbsp; Parentage under review</div>
          <h2 id="salford-title">Who were Thomas Houghton’s parents?</h2>
          <p className="case-intro">The <Source path="sources/archives/warwickshire/wcro-salford-register-check.md">1759 index</Source> names Thomas Houghton alone. <Source path="research/investigations/mary-or-ann.md">Independent evidence</Source> leaves both parents open.</p>
          <div className="case-pair">
            <section>
              <div className="case-label">26 October 1748 &nbsp; · &nbsp; Coughton</div>
              <h3>Thomas Howton &amp; Mary Derling</h3>
              <p>The groom’s abode was <b>Salford</b> and Mary’s parish was <b>Bidford</b>. They <a href="https://www.freereg.org.uk/search_records/64d9d7dcf493fd1c4c799bd7/thomas-howton-mary-derling-marriage-warwickshire-coughton-1748-10-26" target="_blank" rel="noreferrer">married by licence</a> at St Peter’s. Three index entries describe one wedding.</p>
              <p>The <Source path="sources/family/pages/printed-01.md">family book, p. 1</Source> names Thomas and Mary. It gives no surname for the mother. The eleven years between the wedding and baptism are untraced.</p>
              <p><Source path="research/investigations/derling-family.md">Mary Darling in 1720</Source> could be the bride. The same name appears at Great Alne and Kinwarton. Check for a shared entry. A Mary Houghton burial in 1748 needs an exact date.</p>
              <div className="case-links"><Link id="C163" inspect={inspect}>Marriage</Link><Link id="C165" inspect={inspect}>Mary’s identity</Link></div>
            </section>
            <section>
              <div className="case-label">27 June 1756 &nbsp; · &nbsp; Arrow</div>
              <h3>Thomas Houghton &amp; Ann Harbourne</h3>
              <p>The <a href="https://www.freereg.org.uk/search_records/5ed233dff493fdb0aab10317/thomas-houghton-ann-harbone-marriage-warwickshire-arrow-1756-06-27" target="_blank" rel="noreferrer">Holy Trinity transcription</a> spells her name <b>Ann Harbone</b>. The wedding preceded the baptism year by three years. Neither residence appears in the transcript.</p>
              <p><Source path="research/investigations/arrow-salford.md">James Cope of Salford</Source> also married here. His 1761 banns appear only under Arrow in our search. Missing Salford banns carry little weight.</p>
              <p>The <Source path="research/investigations/arrow-witnesses.md">two Arrow witnesses</Source> may have married each other in 1760. Neither is identified as Ann’s relative.</p>
              <div className="case-links"><Link id="C025" inspect={inspect}>Marriage</Link><Link id="C023" inspect={inspect}>Motherhood</Link></div>
            </section>
          </div>
          <div className="case-join" aria-hidden="true"><span>?</span></div>
          <section className="case-child">
            <div className="case-label">Disputed parentage</div>
            <h3>Thomas Houghton</h3>
            <p>Baptism indexed · 1759 · Salford Priors. The day comes from the family history.</p>
            <button onClick={child}>View Thomas in the tree <GitFork size={15} /></button>
          </section>
          <div className="case-context">
            <section>
              <h3>Why the spelling and places matter</h3>
              <p>Bidford transcriptions use <Source path="sources/freereg/entries/fr-054.md">Houton in 1788</Source> and <Source path="sources/freereg/entries/fr-000.md">Houghton in 1799</Source>. Howton is a plausible variant. Spelling alone cannot identify a family.</p>
              <p>If “Salford” meant Salford Priors, the 1748 couple connects the reported baptism parish with the later family’s home. The <Link id="C020" inspect={inspect}>child-to-adult link</Link> is weak. A possible 1842 burial at 85 suggests birth around <span style={{whiteSpace:"nowrap"}}>1756–57</span>. <Source path="research/investigations/adult-thomas.md">Compare the 1831 return and age evidence</Source>.</p>
            </section>
            <section>
              <h3>What “by licence” means</h3>
              <p>A licence allowed the wedding without the usual public announcements in church, called banns. The <b>allegation</b> was a declaration that the couple could legally marry. The <b>bond</b> provided a financial guarantee.</p>
              <p>Look for ages, occupations, addresses, previous marriages and the person who guaranteed the bond. A guarantor could be a friend or relative. The <Source path="sources/guides/worcester-marriage-licences.md">archive guide</Source> explains why these papers often outlast the licence.</p>
            </section>
          </div>
          <section className="case-child">
            <div className="case-label">Which bride was Elisha and Alice’s daughter?</div>
            <h3>Anne Harburn · Bidford, 1733/34</h3>
            <p><Link id="C201" inspect={inspect}>1751 · Ann Harbone</Link> married Joseph Phillips. <Source path="research/investigations/ann-phillips.md">His wife may have died</Source> 73 days before the Arrow wedding.</p>
            <p><Link id="C200" inspect={inspect}>1756 · Ann Harbone</Link> married Thomas Houghton. Her age would fit. Neither parent is named.</p>
            <p><Link id="C199" inspect={inspect}>1760 · Ann Harbon</Link> married John Daniel. <Source path="research/investigations/three-anns.md">Richard Harbon witnessed two weddings</Source> nine days apart. Was he Anne’s brother?</p>
            <p><Source path="research/investigations/cleeve-daniels.md">Ann and John Daniel appear in a 1787 memorial index at Cleeve Prior</Source>. Their ages are unknown.</p>
            <button onClick={brides}>Compare the three brides in the tree <GitFork size={15} /></button>
          </section>
          <p><b>Who died before 1759?</b> At Salford Priors the <Source path="sources/archives/warwickshire/wcro-bmb-h.md">index lists burials</Source> for Mary Houghton in 1748 and Ann Houghton in 1757. Look for the day and a named spouse in DR0399/2. Neither woman has been identified. <Source path="research/investigations/coughton-followup.md">Mary’s timeline</Source> · <Source path="research/investigations/salford-names.md">Earlier Salford families</Source></p>
          <div className="case-impact"><b>What could change?</b> If Mary Derling was the mother, we must check whether the 1748 and 1756 grooms were different men or one man who remarried. Reassess the <Link id="C027" inspect={inspect}>Bayton link</Link> before tracing back through William, Margaret or Richard. Ann Peters belongs to a separate, earlier hypothesis.</div>
          <h3 className="case-next">The two records we need most</h3>
          <div className="case-tasks">
            <p><b>01 &nbsp; The 1748 allegation and bond</b>Check the weeks before 26 October for both names and the parish of Salford. Verify the groom and any sureties. <a href="https://www.explorethepast.co.uk/2026/03/marriagelicences/" target="_blank" rel="noreferrer">Archive guide</a></p>
            <p><b>02 &nbsp; The original 1759 baptism</b>Check all of 1759, using 19 November only as a lead. Even “Mary” alone would leave her surname open. <Source path="research/investigations/salford-neighbours.md">Compare Elizabeth Habourn and Ann Hubourn</Source>, also indexed as children that year. <Source path="sources/guides/bt.md#page-7">Transcript guide</Source></p>
          </div>
          <div className="case-foot">
            <Source path="research/investigations/q1.md">Research notes &amp; references</Source>
            <a className="case-local" href={readable('research/investigations/q1.md')} target="_blank" rel="noreferrer">Saved evidence ↗</a>
            <span>Reviewed 26 December 2026</span>
          </div>
        </div>
      </article>
    </dialog>, document.body)
}
