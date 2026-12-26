#!/usr/bin/env python3
"""Offline research index. Python 3.10+, no network or nonstandard libraries."""
from pathlib import Path
import workflow
import sys, json, hashlib, re, os
from collections import defaultdict,Counter
from urllib.parse import unquote

ROOT=Path(__file__).resolve().parents[1]
def load(name):
    return json.loads((ROOT/'data'/f'{name}.json').read_text(encoding='utf-8'))
graph=load('tree')
catalog=load('sources')
people={p['id']:p for p in graph['people']}
profiles=workflow.profile_index(people)
claims=graph['claims']
events=graph['events']
refs=defaultdict(set)
for record in claims+events:
    for section in ('sources','evidence','counterevidence'):
        for citation in record.get(section,[]):
            refs[citation['source']].add(record['id'])

def rel(folder,target):
    return os.path.relpath(target,folder).replace(os.sep,'/')
def person(pid):
    return f"[{people[pid]['name']}]({people[pid]['profile']})"
def citations(rows,folder):
    result=[]
    for row in rows:
        k=row['source']; loc=row['locator']; s=catalog[k]
        dest=s['markdown']
        if k=='family-history' and loc: dest+='#printed-page-'+loc.split('-')[0]
        if k in ['edward-profile','thomas-profile'] and loc:dest+='#page-'+loc
        if k=='kinlet-register' and loc:dest='sources/kinlet/leaves/leaf-'+loc.zfill(3)+'.md'
        if k=='testimony' and loc:dest+='#'+loc.lower().replace(' ','-')
        result.append(f"[{k}{' · '+loc if loc else ''}]({rel(folder,dest)})")
    return ' · '.join(result)

def render():
    yield from workflow.emit({c['id']:c for c in claims}, people, catalog, refs, citations)
    stories = defaultdict(list)
    book = (ROOT/'INTERESTING_FACTS.md').read_text(encoding='utf-8')
    sections = re.split(r'^## (.+)$', book.split('## Add a story')[0], flags=re.M)
    seen_stories = set()
    for title, body in zip(sections[1::2], sections[2::2]):
        code = re.search(r'\bF[0-9]{3,}\b', body)
        assert code and code[0] not in seen_stories, title
        seen_stories.add(code[0])
        assert '**Read the evidence**' in body and '](sources/' in body, title
        anchor = re.sub(r'[^\w -]', '', title.lower()).replace(' ', '-')
        for filename in set(re.findall(r'\]\(people/([\w-]+\.md)\)', body)):
            if filename == 'README.md':
                continue
            key = profiles[filename]
            stories[key].append(f"- [{title}](../INTERESTING_FACTS.md#{anchor}) · {code[0]}")
    order=list(people)
    idx=['# People','[Overview](../README.md) · [Questions](../research/questions.md) · [Timeline](../research/events.md)',
         'Filenames use the person’s known name, plus context for namesakes or missing surnames. Short IDs remain stable when filenames change. Select a name to see the evidence for each relationship. The printed report combines some identities that are separate hypotheses here.']
    listing=['| Person | ID | Context |','|---|---|---|']
    for pid in order:
        p=people[pid]
        listing.append(f"| {person(pid)} | `{pid}` | {p['note']} |")
        lines=[f"# {p['name']}",f"[All people](README.md) · [Family tree](../README.md) · `{pid}`",p['note']]
        if p['aliases']:lines.append('Other readings or spellings include '+', '.join(p['aliases'])+'.')
        if p['report_page']:lines.append(f"[Illustrated evidence, printed p. {p['report_page']}](../reports/current/houghton-tree-and-bonds.pdf#page={p['report_page']+1})")
        for heading,kind,reverse in [('Parents','parent_of',True),('Marriage','married_to',None),('Children','parent_of',False),('Possible identity matches','possibly_same_as',None)]:
            lines.append('## '+heading); empty=True
            for c in claims:
                if c['relation']!=kind:continue
                a,b=c['subject'],c['object']
                if pid not in [a,b] or (reverse is True and pid!=b) or (reverse is False and pid!=a):continue
                empty=False;other=b if a==pid else a
                lines.extend([f"### {person(other)} · {c['status']} · [{c['id']}](../research/investigations/claims/{c['id']}.md)",c['reason'],citations(c['evidence'],'people')])
                if c['counterevidence']:lines.append('**Compare** '+citations(c['counterevidence'],'people'))
                if c['gap']:lines.append('**Open point**  '+c['gap'])
                if c['question']:lines.append(f"[Investigation {c['question']}](../research/questions.md#{c['question'].lower()})")
            if empty:lines.append('No claim entered in this graph.')
        items=[e for e in events if pid in e['participants']]
        if items:
            lines.append('## Events')
            for e in items:
                lines.append(f"**{e['when']} · {e['where']}**  {e['description']}  \n{citations(e['sources'],'people')}")
        if stories[pid]:
            lines += ['## Family stories', '\n'.join(stories[pid])]
        if pid=='edward':
            lines+=['## Probate search','[1914 calendar inspection and excluded matches](../research/negative-results/README.md)']
        yield 'people/'+p['profile'],'\n\n'.join(lines)
    yield 'people/README.md','\n\n'.join(idx+['\n'.join(listing)])
    review=['# Relationship claims','','[People](../people/README.md) · [Open questions](questions.md) · [Evidence grades](grading.md) · [Case files](investigations/claims/README.md)']
    for c in claims:
        def name(k):
            return f"[{people[k]['name']}](../people/{people[k]['profile']}) (`{k}`)"
        action={'parent_of':'is a parent of','married_to':'married','possibly_same_as':'may be the same person as'}[c['relation']]
        review+=['','## '+c['id'],'',f"[Relationship file](investigations/claims/{c['id']}.md)",'',f"{name(c['subject'])} {action} {name(c['object'])} · **{c['status']}**",'',c['reason'],'',citations(c['evidence'],'research')]
        if c['counterevidence']:review+=['','**Compare** '+citations(c['counterevidence'],'research')]
        if c['gap']:review+=['',c['gap']]
        if c['question']:review+=['',f"[Investigation {c['question']}](questions.md#{c['question'].lower()})"]
    yield 'research/claims.md','\n'.join(review)
    lines=['# Event chronology','','[Overview](../README.md) · [History of the investigation](log.md)','','Years start in January. Quarters are registrations. Where a row says reported, consult the original before relying on it.','','| When | Place | Event | Evidence |','|---|---|---|---|']
    for e in sorted(events,key=lambda e:e['when']):
        lines.append(f"| {e['when']} | {e['where']} | <a id=\"{e['id'].lower()}\"></a>**{e['id']} · {e['kind']}** · {e['description']} | {citations(e['sources'],'research')} |")
    yield 'research/events.md','\n'.join(lines)
    groups=defaultdict(list)
    for sid,s in sorted(catalog.items()):groups[str(Path(s['markdown']).parent)].append(sid)
    hub=['# Source catalogue','','[Start here](../README.md) · [Source manifest](manifest.json) · [Outstanding originals](originals.md) · [Catalogue data](../data/sources.json) · [Acquisition notes](../research/provenance.md)','','Each group has an index of Markdown, preserved files and claim/event IDs. A search return can contain unrelated people. Unlinked items are retained for context or future review.','']
    for folder,keys in sorted(groups.items()):
        lines=['# '+folder.replace('/',' / '),'',f"[Catalogue]({rel(folder,'sources/README.md')}) · [Claim and event IDs]({rel(folder,'data/tree.json')})",'','| Text | Preserved file | Cited by |','|---|---|---|']
        for k in keys:
            s=catalog[k]
            title=s['title'].replace('|','/').replace('[','(').replace(']',')').replace('*','\\*')
            def link_to(ref):
                page='research/claims.md' if ref.startswith('C') else 'research/events.md'
                return f'[{ref}]({rel(folder,page)}#{ref.lower()})'
            lines.append(f"| [{title}]({Path(s['markdown']).name}) | [`{k}`]({Path(s['file']).name}) | {', '.join(map(link_to,sorted(refs[k]))) or 'Context'} |")
        if folder=='sources/kinlet':lines[4:4]=['[All 296 leaves](kinlet-register.md) · [Checked 1660 entry](leaves/leaf-036.md)','']
        if folder=='sources/family':lines[4:4]=['[Page 1](pages/printed-01.md) · [Page 52](pages/printed-52.md) · [Page 59](pages/printed-59.md) · [Page 62](pages/printed-62.md) · [Page 65](pages/printed-65.md)','']
        yield folder+'/README.md','\n'.join(lines)
        hub.append(f"- [{folder}]({rel('sources',folder)}/README.md) · {len(keys)} source{'s' if len(keys)!=1 else ''}")
    yield 'sources/README.md','\n'.join(hub)

def image_manifest():
    # JPEGs are page previews. Covers count as PDF page one.
    views={}
    for img in sorted((ROOT/'sources').rglob('*.jpg')):
        path=img.relative_to(ROOT).as_posix()
        stem=img.stem
        if stem.startswith('leaf-'):
            parent,page='kinlet-register',int(stem.split('-')[-1])
        elif stem=='cover' or stem.startswith('printed-'):
            parent='family-history'
            page=1 if stem=='cover' else 1+int(stem.split('-')[-1])
        elif '-profile-' in stem:
            parent,number=stem.rsplit('-',1)
            page=int(number)
        elif stem.startswith('probate-'):
            parent,page=stem,1
        else:
            raise ValueError(f'Add a source mapping for {img}')
        assert catalog[parent]['file'].endswith('.pdf')
        views[path]=dict(source=parent,pdf_page=page,sha256=hashlib.sha256(img.read_bytes()).hexdigest())
    return views

def validate():
    workflow.verify({c['id']:c for c in claims}, catalog)
    actual = {p.name for p in (ROOT/'people').glob('*.md')} - {'README.md'}
    assert actual == set(profiles), ('Missing or stale profile files', actual ^ set(profiles))
    images=load('page-views')
    assert images==image_manifest(), 'Review changed or missing page images'
    for key,n in [('family-history',78),('edward-profile',3),('thomas-profile',3),('kinlet-register',296)]:
        assert sorted(v['pdf_page'] for v in images.values() if v['source']==key)==list(range(1,n+1)),key
    for folder in ['sources','reports']:
        files={p.relative_to(ROOT).as_posix() for p in (ROOT/folder).rglob('*') if p.is_file() and p!=ROOT/'sources/manifest.json' and p.suffix not in {'.md','.jpg'}}
        assert files<={d['file'] for d in catalog.values()},'Uncatalogued files in '+folder
    assert len(people)==len(graph['people']) and graph['root'] in people
    ids=set()
    for row in claims+events:
        assert row['id'] not in ids,row['id']
        ids.add(row['id'])
    assert set(refs)<=set(catalog),set(refs)-set(catalog)
    seen=set()
    for c in claims:
        a,b=c['subject'],c['object']
        assert a in people and b in people and a!=b and c['evidence'],c
        assert c['relation'] in ['parent_of','married_to','possibly_same_as']
        assert c['status'] in workflow.GRADES and c['reason'].strip(),c
        if c['relation']!='parent_of':a,b=sorted((a,b))
        triple=(a,c['relation'],b)
        assert triple not in seen,triple
        seen.add(triple)
        if c['question']:assert '\n## '+c['question']+'\n' in (ROOT/'research/questions.md').read_text()
        if c['relation']=='possibly_same_as':assert c['status'] not in ['recorded','strong']
    for e in events:assert e['sources'] and set(e['participants'])<=set(people)
    for k,d in catalog.items():
        assert k==d['id'] and (ROOT/d['markdown']).is_file(),k
        assert hashlib.sha256((ROOT/d['file']).read_bytes()).hexdigest()==d['sha256'],k
    for dest,content in render():
        assert (ROOT/dest).read_text(encoding='utf-8')==content.strip()+'\n','Regenerate '+dest
    from functools import lru_cache
    @lru_cache(None)
    def anchors(path):
        md=path.read_text(encoding='utf-8')
        labels={re.sub(r'[^\w -]','',v.lower()).replace(' ','-') for v in re.findall(r'^#+ (.+)$',md,re.M)}
        return labels | set(re.findall(r'<a id="([^"]+)">',md))
    for path in ROOT.rglob('*.md'):
        if path.is_relative_to(ROOT/'site/node_modules') or path.is_relative_to(ROOT/'site/dist'):continue
        s=re.sub('(?s)~~~~.*?~~~~|\x60\x60\x60.*?\x60\x60\x60','',path.read_text(encoding='utf-8'))
        for link in re.findall(r'\]\(([^ )\n]+)\)',s):
            if link.startswith(('http:','https:','mailto:','#')):continue
            target=path.parent/unquote(link.split('#')[0])
            assert target.exists() and target.resolve().is_relative_to(ROOT),(path,link)
            if '#' in link and target.suffix=='.md':
                assert link.split('#',1)[1] in anchors(target),(path,link)
    print(f"OK: {len(people)} people, {len(claims)} claims, {len(events)} events, {len(catalog)} sources, {len(images)} page images. Generated pages, paths and source hashes verified.")
if __name__=='__main__':
    if not __debug__:sys.exit('Run without -O for integrity checks')
    arg=sys.argv[1:]
    if arg==['next']:workflow.brief()
    elif arg==['images']:
        (ROOT/'data/page-views.json').write_text(json.dumps(image_manifest(),indent=2)+'\n',encoding='utf-8')
    elif arg==['build']:
        for dest,s in render():
            (ROOT/dest).parent.mkdir(exist_ok=True,parents=True)
            (ROOT/dest).write_text(s.strip()+'\n',encoding='utf-8')
    elif arg==['check']:validate()
    elif len(arg)==2 and arg[0]=='person':
        pid = profiles.get(arg[1], profiles.get(arg[1]+'.md', arg[1]))
        if pid not in people:
            sys.exit('Unknown person. Try find TEXT.')
        print((ROOT/'people'/people[pid]['profile']).read_text(encoding='utf-8'))
    elif len(arg)==2 and arg[0]=='source' and arg[1] in catalog:
        k=arg[1];print(json.dumps(catalog[k],indent=2,ensure_ascii=False));print('Claims / events:',*sorted(refs[k]))
    elif len(arg)==2 and arg[0]=='find':
        for k,p in people.items():
            if arg[1].lower() in str(p).lower():print(k,p['name'],p['note'],'people/'+p['profile'])
    else:sys.exit('Use next, build, images, check, person ID, source ID, or find TEXT')
