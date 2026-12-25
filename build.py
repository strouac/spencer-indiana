#!/usr/bin/env python3
"""Builds index.html from template.html and data.py."""
import html, re, urllib.parse, pathlib
import data as d
e=lambda s:html.escape(s,quote=True)
def tel(p): return f'<a href="tel:{re.sub(r"[^0-9]","",p)}">{e(p)}</a>' if p else ''
def maps(name,addr):
    town='' if any(t in addr for t in ('Gosport','Patricksburg')) else ', Spencer'
    where=(addr if re.search(r'\d',addr) else name+' '+addr) if addr else name
    return 'https://www.google.com/maps/search/?api=1&query='+urllib.parse.quote_plus(f'{where}{town if "Spencer" not in where else ""}, Indiana'.replace('’',"'"))
def actions(n,a,p,u,m=True):
    w=f'<a href="{e(u)}" aria-label="{e(n)} website">Website</a>' if u else ''
    g=f'<a href="{e(maps(n,a))}" aria-label="Map for {e(n)}">Map</a>' if m else ''
    return '<p class="act">'+''.join(x for x in (tel(p),g,w) if x)+'</p>'
o={}
o['EAT']=''.join(f'<article class="card" data-g="{g}"><p class="kind">{e(k)}</p><h3>{e(n)}</h3><p>{e(t)}</p><p class="addr">{e(a)}</p>{actions(n,a,p,u)}</article>' for n,g,k,t,a,p,u in d.EAT)
cats=list(dict.fromkeys(b[1] for b in d.BIZ))
o['CATS']=''.join(f'<option>{e(c)}</option>' for c in cats)
o['NBIZ']=str(len(d.BIZ))
o['BIZ']=''.join(f'<li data-c="{e(c)}"><div><h3>{e(n)}</h3><p>{e(c)} · {e(a)}</p></div>{actions(n,a,p,u,not a.startswith("PO"))}</li>' for n,c,a,p,u in d.BIZ)
o['SCHOOLS']=''.join(f'<article class="card"><p class="kind">{e(g)}</p><h3>{e(n)}</h3><p>{e(a)}</p><p class="addr">{e(h)}</p>{actions(n,a,p,u)}</article>' for n,g,h,a,p,u in d.SCHOOLS)
o['TASKS']=''.join(f'<li><a href="{e(u)}"><b>{e(t)}</b><span>{e(w)}</span></a></li>' for t,w,u in d.TASKS)
o['NUMBERS']=''.join(f'<div><h3>{e(g)}</h3><ul>'+''.join(f'<li><span>{e(n)}</span>{tel(p)}</li>' for n,p in r)+'</ul></div>' for g,r in d.NUMBERS)
o['YEAR']=''.join(f'<li><p class="kind">{e(w)}</p><h4><a href="{e(u)}">{e(t)}</a></h4><p>{e(x)}</p></li>' for w,t,x,u in d.YEAR)
o['DATED']=''.join(f'<li data-d="{i}"><b>{e(l)}</b><span><a href="{e(u)}">{e(t)}</a><br>{e(w)}</span></li>' for i,l,t,w,u in d.DATED)
o['CREDITS']=''.join(f'<li><a href="https://commons.wikimedia.org/wiki/File:{urllib.parse.quote(f)}">{e(t)}</a> by {e(a)}, <a href="{e(lu)}">{e(l)}</a></li>' for t,a,l,lu,f in d.CREDITS)
o['CHECKED']=d.CHECKED
s=pathlib.Path('template.html').read_text()
for k,v in o.items(): s=s.replace('{{'+k+'}}',v)
assert '{{' not in s
pathlib.Path('index.html').write_text(s); print('index.html',len(s),'bytes;',len(d.EAT),'eat;',len(d.BIZ),'businesses')
