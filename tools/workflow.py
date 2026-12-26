"""Offline handovers, source provenance and change tracking."""
from collections import defaultdict
from datetime import date
from pathlib import Path
import json
import hashlib
import os
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DECISIONS = 'research/decisions/'
GRADES = {
    'first-hand': 'First-person account of this relationship.',
    'recorded': 'Explicit statement in one entry. Identity across records still needs testing.',
    'strong': 'Multiple consistent identifying details with no material unresolved conflict.',
    'likely': 'A plausible identification with a specific missing check.',
    'reported': 'An assertion in a secondary source awaiting independent confirmation.',
    'disputed': 'Conflicting assignments or readings remain unresolved.',
    'unproven': 'A connection is proposed but linking evidence is missing.',
    'weak': 'Indirect clues with substantial alternatives.',
    'very-weak': 'Exploratory lead only. Exclude from the established pedigree.',
    'rejected': 'Evidence rules out this particular identification. Retain the reasoning.',
}
ACTIONS = {'parent_of': 'parent of', 'married_to': 'married to',
           'possibly_same_as': 'possibly the same person as'}


def profile_index(people):
    """Validate profile paths before writing files, and map filenames to stable IDs."""
    index = {}
    for pid, person in people.items():
        filename = person['profile']
        assert re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)+[.]md', filename), filename
        assert filename not in index, f'Duplicate profile filename: {filename}'
        index[filename] = pid
    return index


def read(path):
    return (ROOT / path).read_text(encoding='utf-8')


def load(path):
    return json.loads(read(path))


def dump(data):
    return json.dumps(data, indent=2, ensure_ascii=False)


def handovers():
    return sorted((p.name for p in (ROOT/'sessions').glob('*.md')
                   if p.name not in {'README.md', 'TEMPLATE.md'}), key=lambda name: Path(name).stem, reverse=True)


def next_open(queue):
    return next((row for row in queue if row['status'] == 'open'), None)


def brief():
    queue = load('data/queue.json')
    row = next_open(queue)
    print('Latest handover: sessions/' + handovers()[0])
    for item in queue:
        if item['status'] == 'blocked' and item['impact'] == 'Critical':
            print(item['id'], item['title'], '· awaiting access')
            print(item['blocker'])
    if not row:
        print('No open work. Review blockers in NEXT_STEPS.md.')
        return
    key = row['id']
    print(key, row['title'], '·', row['impact'])
    print(row['action'], row['why'])
    print('Read research/investigations/' + key.lower() + '.md and research/negative-results/README.md')
    for item in load('data/originals.json'):
        if item['question'] == key and item['status'] == 'missing':
            print('Missing:', item['id'], item['record'])


def check_history(claims, catalog, baseline, changes, sessions):
    """Replay rather than accept an unexplained edit to the latest graph."""
    state = {k: dict(v) for k, v in baseline.items()}
    by_claim = defaultdict(list)
    previous = None
    for row in changes:
        k = row['claim']
        assert row['session'] in sessions, f'{k}: missing handover'
        when = date.fromisoformat(row['date'])
        assert row['session'].startswith(row['date']), k
        assert previous is None or when >= previous, f'{k}: out of sequence'
        previous = when
        assert row['from'] == state.get(k, {}).get('status'), f'{k}: wrong previous status'
        assert row['to'] in GRADES and row['to'] != row['from'], k
        assert isinstance(row['sources'], list) and row['sources'] and set(row['sources']) <= set(catalog), k
        assert isinstance(row['reason'], str) and len(row['reason'].strip()) >= 20, f'{k}: explain the change'
        if k not in state:
            state[k] = {f: row[f] for f in ('subject', 'relation', 'object')}
        state[k]['status'] = row['to']
        by_claim[k].append(row)
    assert set(state) == set(claims), 'Register new claims in changes.json. Retain rejected claims.'
    for k, c in claims.items():
        assert all(c[f] == state[k][f] for f in ('subject', 'relation', 'object')), f'{k}: claim ID reused'
        assert state[k]['status'] == c['status'], f'{k}: missing decision in changes.json'
        if by_claim[k]:
            cited = {r['source'] for r in c['evidence'] + c['counterevidence']}
            assert set(by_claim[k][-1]['sources']) <= cited, f'{k}: cite the deciding sources in the graph'
    return by_claim


def check_prior(baseline, changes):
    """Check tracked history against a local Git revision when available."""
    if not (ROOT/'.git').exists():
        return
    ref = os.environ.get('RESEARCH_BASE') or 'HEAD'
    if ref != 'HEAD':
        assert re.fullmatch('[a-f0-9]{40}', ref)
        if ref == '0' * 40:
            return
    def git(*args):
        return subprocess.run(['git', *args], cwd=ROOT, stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE, check=True, encoding='utf-8').stdout
    if not git('ls-tree', ref, DECISIONS+'baseline.json'):
        return
    old = json.loads(git('show', ref+':'+DECISIONS+'changes.json'))
    assert baseline == json.loads(git('show', ref+':'+DECISIONS+'baseline.json')), 'Baseline is fixed'
    assert changes[:len(old)] == old, 'Append decisions instead of rewriting them'


def source_details(k, d):
    path = d['file']
    url = d.get('url')
    method = 'Extracted text, not verified line by line'
    original = 'Reference material only'
    lookup = d.get('lookup_url')
    if path.startswith('reports/'):
        method, original = 'Derived research output', 'Working copy retained'
    elif k == 'testimony':
        method, original = 'Paraphrased family account', 'No original audio or transcript held'
    elif path.startswith('sources/family/'):
        original = 'Supplied PDF retained. Underlying historical records require separate checks'
    elif '/freereg/entries/' in path:
        method, original = 'Third-party transcription', 'Register image not in this capture'
    elif '/freereg/searches/' in path:
        method, original = 'Search or coverage table', 'Discovery aid'
    elif '/civil/' in path:
        method, original = 'Expanded civil index rows', 'Certificate not in this capture'
    elif '/archives/' in path or '/probate/searches/' in path:
        method, original = 'Catalogue or index fields', 'Underlying document not in this capture'
        lookup, url = url, None
    elif '/probate/calendars/' in path:
        method, original = 'Machine OCR, check column order', 'Calendar sheet retained. No full grant in this item'
        if k in {'probate-additional-sheet', 'probate-1914-2'}:
            method += '. Houghton headings inspected for Edward in 1914'
    elif k == 'kinlet-register':
        method, original = 'OCR with 16 January line checked on leaf 36', 'Printed edition retained. Manuscript outstanding'
    elif '/printed/' in path:
        method = 'Machine text or published transcription' if '/catalogues/' not in path else 'Catalogue metadata'
        if path.endswith(('.json', '.txt')) and not path.endswith('.html.txt'):
            lookup, url = url, None
    elif path.endswith('.json'):
        method = 'Structured catalogue data'
    if url and url.endswith('/') and '/guides/' not in path and d.get('accessed') is None:
        lookup, url = url, None
    acquired = d.get('acquired') or d.get('accessed')
    for value in (acquired, d.get('verified')):
        if value:
            date.fromisoformat(value)
    return dict(acquisition_date=acquired, date_basis='recorded' if acquired else 'unknown',
                verified_date=d.get('verified'), original_url=d.get('original_url', url),
                lookup_url=d.get('lookup_url', lookup),
                transcription_quality=d.get('transcription_quality', method),
                original_status=d.get('original_status', original),
                preservation='cleaned HTML' if path.endswith('.html.txt') else 'local file')


def manifest(catalog, refs, originals):
    missing = defaultdict(list)
    for item in originals:
        if item['status'] == 'missing':
            for key in item['available_in']:
                missing[key].append(item['id'])
    records = {}
    for k, d in catalog.items():
        records[k] = dict(title=d['title'], file=d['file'], markdown=d['markdown'],
                          sha256=d['sha256'], **source_details(k, d),
                          cited_by=sorted(refs.get(k, [])), missing_originals=missing[k])
    return {'schema_version': 1, 'sources': records, 'original_requests': originals}


def verify(claims, catalog):
    queue, originals = load('data/queue.json'), load('data/originals.json')
    questions = {item['id'] for item in queue}
    assert len(questions) == len(queue)
    assert {c['question'] for c in claims.values() if c['question']} <= questions
    for item in queue:
        assert item['status'] in {'open', 'blocked', 'closed'}
        assert item['status'] != 'blocked' or item['blocker'].strip()
        assert item['action'].strip() and item['why'].strip()
    assert len({r['id'] for r in originals}) == len(originals)
    for r in originals:
        assert r['question'] in questions and r['record'].strip()
        assert r['claims'] and set(r['claims']) <= set(claims), r
        assert set(r['available_in'] + r['obtained_as']) <= set(catalog), r
        assert r['status'] in {'missing', 'obtained'} and bool(r['obtained_as']) == (r['status']=='obtained')
    sessions = handovers()
    for name in sessions:
        date.fromisoformat(name[:10])
        if name == '2026-12-26.md':  # First handover predates the template.
            continue
        body = read('sessions/'+name)
        assert name in read('research/log.md'), 'Log the session in research/log.md'
        for heading in re.findall('^## .+$', read('sessions/TEMPLATE.md'), re.M):
            section = body.split(heading+'\n', 1)
            assert len(section) == 2 and section[1].split('\n## ', 1)[0].strip(), (name, heading)
    original = read(DECISIONS+'baseline.json')
    digest = hashlib.sha256(original.encode('utf-8')).hexdigest()
    assert digest == '24cb1340febf039275183d656c93dfe93b44c2cf5ed97ace49460debdda1f601', 'Do not rewrite the initial grades'
    baseline = json.loads(original)
    changes = load(DECISIONS+'changes.json')
    check_history(claims, catalog, baseline, changes, sessions)
    check_prior(baseline, changes)


def emit(claims, people, catalog, refs, cite):
    queue = load('data/queue.json')
    originals = load('data/originals.json')
    changes = load(DECISIONS+'changes.json')
    sessions = handovers()
    history = check_history(claims, catalog, load(DECISIONS+'baseline.json'), changes, sessions)
    yield 'sources/manifest.json', dump(manifest(catalog, refs, originals))

    lines = ['# Outstanding original records', '',
             '[Manifest](manifest.json) · [Priorities](../NEXT_STEPS.md) · [Source notes](../research/provenance.md)', '',
             'These are targeted requests. Missing means that the archive lacks the specified document. Survival and availability may be unknown. No order is implied.', '',
             '| Case | Record | Status | Starting points | Claims |', '|---|---|---|---|---|']
    for item in originals:
        q = item['question']
        records = ' · '.join(f"[{k}](../{catalog[k]['markdown']})" for k in item['available_in']+item['obtained_as'])
        links = ' · '.join(f'[{k}](../research/investigations/claims/{k}.md)' for k in item['claims'])
        lines.append(f"| [{q}](../research/investigations/{q.lower()}.md) | {item['id']} · {item['record']} | {item['status']} | {records} | {links} |")
    yield 'sources/originals.md', '\n'.join(lines)

    lines = ['# Next steps', '', '[Current state](CURRENT_STATE.md) · [Handover](sessions/README.md) · [Search limits](research/negative-results/README.md) · [Originals](sources/originals.md)', '']
    selected = next_open(queue)
    waiting = [item for item in queue if item['status'] == 'blocked' and item['impact'] == 'Critical']
    for item in waiting:
        lines += [f"**Highest priority awaiting access · [{item['title']}](research/investigations/{item['id'].lower()}.md)**", '', item['action'], '', item['blocker'], '']
    if selected:
        label = "Available while waiting" if waiting else "Start with"
        lines += [f"**{label} · {selected['id']} · {selected['title']}**", '', selected['action'], '']
    else:
        lines += ['No case is open. Review the blocked cases before selecting further work.', '']
    lines += ['| Rank | Investigation | Impact | Why it matters | Next action |','|---|---|---|---|---|']
    for rank, item in enumerate(queue, 1):
        k = item['id']
        task = item['blocker'] if item['status']=='blocked' else item['action']
        lines.append(f"| {rank} | [{k} · {item['title']}](research/investigations/{k.lower()}.md) · {item['status']} | {item['impact']} | {item['why']} | {task} |")
    lines += ['', 'Work down the list of open cases. Record any access obstacle and a fallback. Ask for approval before ordering documents or contacting an archive. End with a [session handover](sessions/TEMPLATE.md).']
    yield 'NEXT_STEPS.md', '\n'.join(lines)

    lines = ['# Session handovers', '', '[Next steps](../NEXT_STEPS.md) · [Template](TEMPLATE.md) · [Log](../research/log.md)', '']
    for i, name in enumerate(sessions):
        heading = read('sessions/'+name).splitlines()[0].lstrip('# ')
        lines.append(f"- {'**Latest** · ' if not i else ''}[{heading}]({name})")
    yield 'sessions/README.md', '\n'.join(lines)

    lines = ['# Confidence history', '', '[Grading rules](../grading.md) · [Reasoning](README.md) · [Initial assessments](baseline.json) · [Changes](changes.json)', '',
             'The baseline records the assessments in revision c7c570d. The original tree and investigation log preserve the context for judgments that predate this ledger.', '']
    if not changes:
        lines.append('No confidence grades have changed since the baseline.')
    for row in reversed(changes):
        k = row['claim']
        lines += [f"## {row['date']} · [{k}](../investigations/claims/{k}.md)", '',
                  f"**{row['from'] or 'new'} → {row['to']}** · [Handover](../../sessions/{row['session']})", '',
                  row['reason'], '', ' · '.join(f"[{sid}](../../{catalog[sid]['markdown']})" for sid in row['sources']), '']
    yield DECISIONS+'history.md', '\n'.join(lines)

    root = 'research/investigations'
    index = ['# Investigation files', '', '[Queue](../../NEXT_STEPS.md) · [All relationships](claims/README.md) · [Alternatives](../hypotheses/README.md) · [Previous searches](../negative-results/README.md)', '']
    for item in queue:
        q = item['id']
        path = f'{root}/{q.lower()}.md'
        group = [c for c in claims.values() if c['question']==q]
        index.append(f"- [{q} · {item['title']}]({q.lower()}.md) · {item['status']} · {len(group)} claims")
        mark = '<!-- generated links -->'
        lines = [read(path).split(mark)[0].rstrip(), '', mark, '', f"## {item['status'].title()} · {item['impact']} priority", '',
                 item['action'], '', '[Earlier searches](../negative-results/README.md) · [Handover](../../sessions/README.md)', '']
        for r in originals:
            if r['question']==q:
                lines.append(f"- [{r['id']}](../../sources/originals.md) · {r['record']} · {r['status']}")
        lines += ['','## Affected relationships','','| Claim | People | Assessment |','|---|---|---|']
        for c in group:
            k, a, b = c['id'], c['subject'], c['object']
            lines.append(f"| [{k}](claims/{k}.md) | [{people[a]['name']}](../../people/{people[a]['profile']}) (`{a}`) {ACTIONS[c['relation']]} [{people[b]['name']}](../../people/{people[b]['profile']}) (`{b}`) | {c['status']} |")
        yield path, '\n'.join(lines)
    yield root+'/README.md', '\n'.join(index)

    folder = root+'/claims'
    index = ['# Relationship files', '', '[Investigations](../README.md) · [Grades](../../grading.md) · [Decision history](../../decisions/history.md)', '',
             'Each row opens the evidence for one relationship. A dash means no priority investigation has been assigned.', '',
             '| Claim | Relationship | Grade | Case |', '|---|---|---|---|']
    for k, c in claims.items():
        a, b, q = c['subject'], c['object'], c['question']
        action = ACTIONS[c['relation']]
        def person(pid):
            return f"[{people[pid]['name']}](../../../people/{people[pid]['profile']}) (`{pid}`)"
        pair = f'{person(a)} · {action} · {person(b)}'
        case = f'[{q}](../{q.lower()}.md)' if q else '—'
        index.append(f"| [{k}]({k}.md) | {pair} | {c['status']} | {case} |")
        lines = [f"# {k} · {people[a]['name']} · {people[b]['name']}", '', pair, '',
                 f"**{c['status']}** · {GRADES[c['status']]}", '', '[All relationships](README.md) · [Grading rules](../../grading.md) · [Decisions](../../decisions/history.md)', '',
                 '## Supporting evidence', '', c['reason'], '', cite(c['evidence'],folder),
                 '', '## Conflicts and limits', '', cite(c['counterevidence'], folder) or 'No contrary citation is recorded.']
        if c['gap']:
            lines += ['', c['gap']]
        if q:
            lines += ['', f'Follow {case} · [Competing explanations](../../hypotheses/README.md)']
        else:
            test = {'parent_of':'Look for a birth or baptism naming this parent. Check the other parent, place and dates for a namesake.',
                    'married_to':'Inspect the full marriage entry for both spouses, residence, status and witnesses.',
                    'possibly_same_as':'Trace both appearances independently and test for overlapping households.'}
            lines += ['', test[c['relation']]]
        for r in originals:
            if k in r['claims']:
                lines += ['', f"- [{r['id']}](../../../sources/originals.md) · {r['record']} · {r['status']}"]
        if history[k]:
            lines += ['', '## Grade changes']
            for row in history[k]:
                lines += ['', f"[{row['date']}](../../../sessions/{row['session']}) · {row['from'] or 'new'} → {row['to']} · {row['reason']}"]
        yield f'{folder}/{k}.md', '\n'.join(lines)
    yield folder+'/README.md', '\n'.join(index)
