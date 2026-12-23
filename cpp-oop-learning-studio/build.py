"""topics.md + content/*.txt + debug_src.py -> web/konular.json, web/hatalar.json, web/ders.js
Her çalışan örneği g++ ile derler, çıktısını karşılaştırır. Hata varsa dosya yazmaz."""
import difflib, re, json, subprocess, tempfile, os, sys, glob, hashlib
from concurrent.futures import ThreadPoolExecutor
from debug_src import D
from ders_oku import oku, tam
import parca as P
import sahne_oku as SO

R=os.path.dirname(os.path.abspath(__file__)); os.chdir(R)
md=open('topics.md').read(); err=[]
un=lambda s: re.sub(r'\\([_*\[\]&.~#<>|-])',r'\1',s)
HEAD=''.join(f'#include <{h}>\n' for h in 'iostream string vector array cmath limits climits utility cstddef stdexcept new'.split())

# --- müfredat (topics.md'den olduğu gibi)
units=[];topics={}
for m in re.finditer(r'^## Ünite (\d+): (.+?) \((Lecture .+?)\)\n(.*?)(?=^## )',md,re.S|re.M):
    n,t,l,b=int(m[1]),m[2],m[3],m[4]
    k=re.search(r'\*\*Kavramlar:\*\*(.*?)(?=\n\n|\Z)',b,re.S)
    units.append(dict(n=n,title=un(t),lecture=l,terms=un(k[1].strip()) if k else ''))
    for r in re.finditer(r'^\| (\d+\.\d+) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \| (.+?) \|$',b,re.M):
        name=un(r[2]).replace('`','').strip()
        topics[r[1]]=dict(id=r[1],unit=n,title=name.replace('★','').strip(),star='★' in name,level=r[3],
            pre=re.findall(r'\d+\.\d+',r[4]),slides=r[5],lecture=r[6])
zor=md.split('## Zorlanabileceğin konular')[1].split('\n## ')[0]
for r in re.finditer(r'^\| (\d+\.\d+) \| .+? \| (.+?) \|$',zor,re.M): topics[r[1]]['hard']=un(r[2])
miss=re.findall(r'^\| (.+?) \| (EKSİK.+?) \|$',md,re.M)

# --- anlatım
def parse(txt):
    out={}
    for blk in re.split(r'^# (?=\d+\.\d+$)',txt,flags=re.M)[1:]:
        L=blk.rstrip().split('\n'); t=dict(body=[],keys=[],code=None,quiz=[]); i=1; q=None
        while i<len(L):
            s=L[i]
            if s.startswith('~~~'):
                kind=s[3:].split(); j=i+1
                while L[j]!='~~~': j+=1
                src='\n'.join(L[i+1:j]); i=j
                if kind[0]=='ask': q['code']=src
                else: t['code']=dict(run=kind[0]=='run',solo=kind[0]=='solo',slide=kind[1],src=src,out='',stdin=s.split('<')[1] if '<' in s else '')
            elif s.startswith('> '): t['code']['out']+=('\n' if t['code']['out'] else '')+s[2:]
            elif s.startswith('? '): q=dict(q=s[2:],opts=[]); t['quiz'].append(q)
            elif s.startswith('* '): q['opts'].insert(0,s[2:]); q['ok']=q.get('ok',0)+1
            elif s.startswith('- '): (q['opts'] if q else t['keys']).append(s[2:])
            elif s.startswith('! '): q['why']=s[2:]
            elif s.strip(): t['body'].append(s)
            i+=1
        out[L[0]]=t
    return out
content={}
for f in sorted(glob.glob('content/u*.txt')): content.update(parse(open(f).read()))

ders={}
for f in sorted(glob.glob('ders/d*.txt')): ders.update(oku(open(f).read()))
def prog(s):
    using='using namespace std;\n' if 'std::' not in s and 'using ' not in s else ''
    if not re.search(r'\bint main\s*\(',s): s='int main() {\n'+'\n'.join('    '+x if x else x for x in s.split('\n'))+'\n}'
    return HEAD+using+s+'\n'
os.makedirs('/tmp/cc',exist_ok=True)
def cc(src,run=True,stdin=''):
    h=hashlib.md5((src+str(run)+stdin).encode()).hexdigest(); c=f'/tmp/cc/{h}.json'
    if os.path.exists(c): return json.load(open(c))
    p=f'/tmp/cc/{h}'; open(p+'.cpp','w').write(src)
    a=['g++','-std=c++20','-fdiagnostics-color=never']+(['-fsanitize=address,undefined','-o',p] if run else ['-fsyntax-only'])+[p+'.cpp']
    r=subprocess.run(a,capture_output=True,text=True); res=[r.returncode,r.stderr.replace(p+'.cpp','ornek.cpp'),'','']
    if run and r.returncode==0:
        # sonsuz döngüler için süre ve çıktı sınırı
        x=subprocess.run(['bash','-c','ulimit -s 65536; set -o pipefail; timeout 5 "$0" | head -c 200000',p],input=stdin,capture_output=True,text=True,errors='replace')
        res[2]=x.stdout; res[3]=x.stderr+(f' exit {x.returncode}' if x.returncode else ''); os.remove(p)
    json.dump(res,open(c,'w')); return res
norm=lambda s:[l.rstrip() for l in s.strip().split('\n')]
stat=dict(run=0,ask=0,neg=0,frag=0,ders=0,bas=0)
def parca(tid,src,e):
    """Tek başına çalışmayan parçayı olduğu gibi veya en az bağlamla derler; sonucu 'tek', 'baglam', 'sema' olarak döndürür."""
    if tid in P.SEMA: return 'sema'
    if tid in P.TEK or tid in P.BAGLAM:
        x,y=P.BAGLAM.get(tid,('',''))
        r=cc(HEAD+x+src+y+'\n',False)
        if r[0]: e.append(f'{tid} parça derlenmedi: {r[1][:400]}')
        return 'tek' if tid in P.TEK else 'baglam'
    if tid=='4.1':
        for l in src.split('\n'):
            r=cc(HEAD+'int main() { int temperature{1}, score{1}, limit{1}, a{1}, b{1}; bool condition{true}; (void)(\n'+l+'\n); }\n',False)
            if r[0]: e.append('4.1 ifade derlenmedi: '+l)
        return 'baglam'
    if tid=='6.4':
        a,b=src.split('\n')[:2]
        if cc(HEAD+a+'\n',False)[0] or not cc(HEAD+b+'\n',False)[0]: e.append('6.4 geçerli/geçersiz satırlar beklenen gibi değil')
        return 'baglam'
    if tid=='6.2':
        with tempfile.TemporaryDirectory() as d:
            for n,x in re.findall(r'^// (\S+)\n(.*?)(?=^// \S+\.|\Z)',src,re.S|re.M): open(f'{d}/{n}','w').write(x)
            open(d+'/main.cpp','a').write('\n#include <iostream>\nint main() { std::cout << result; }\n')
            r=subprocess.run(['bash','-c',f'cd {d} && g++ -std=c++20 main.cpp math_utils.cpp -o p && ./p'],capture_output=True,text=True)
            if r.stdout!='7': e.append('6.2 üç dosya birlikte 7 vermedi: '+r.stderr[:300])
        return 'baglam'
    e.append(tid+' parça sınıflanmadı')
def check(item):
    tid,t=item; e=[]
    c=t['code']
    if c and c['run']:
        r=cc(tam(c['src']),True,c['stdin']); stat['run']+=1
        if r[0]: e.append(f"{tid} derlenmedi: "+r[1][:500])
        elif norm(r[2])!=norm(c['out']) or r[3]: e.append(f"{tid} çıktı farklı: {r[2]!r} beklenen {c['out']!r} {r[3][:300]}")
        L=c['src'].split('\n')
        for k,l in enumerate(L):
            m=re.match(r'^(\s*)// (.*;)\s*// derlenmez',l)
            if m:
                stat['neg']+=1
                if cc(prog('\n'.join(L[:k]+[m[1]+m[2]]+L[k+1:])),False)[0]==0: e.append(f"{tid} 'derlenmez' denen satır derlendi: {l}")
    elif c:
        stat['frag']+=1
        c['how']=parca(tid,c['src'],e)
    for q in t['quiz']:
        if q.get('ok')!=1 or len(q['opts'])!=4 or len(set(q['opts']))!=4 or not q.get('why'): e.append(f"{tid} soru biçimi: {q['q']}")
        if 'code' in q:
            r=cc(prog(q['code'])); stat['ask']+=1; a=re.sub(r'[`]','',q['opts'][0])
            if r[0] or r[3] or r[2].split()!=a.split(): e.append(f"{tid} soru çıktısı {r[2]!r} cevap {a!r} {r[1][:300]}{r[3][:300]}")
    d=ders.get(tid)
    if not d: return e+([f'{tid} ders yok'] if '-y' not in sys.argv else [])
    def dene(ad,src,out,stdin=''):
        r=cc(tam(src),True,stdin); stat['ders']+=1
        if r[0]: e.append(f'{tid} {ad} derlenmedi: '+r[1][:600])
        elif norm(r[2])!=norm('\n'.join(out)) or r[3]: e.append(f'{tid} {ad} çıktı {r[2]!r} beklenen {out} {r[3][:200]}')
    if not d['why'] or not d['like'] or not d['lines'] or not d['alt']['text'] or not d['alt']['code']: e.append(f'{tid} eksik bölüm')
    if len(d['hints'])!=len(t['quiz']): e.append(f'{tid} ipucu sayısı')
    dene('başka örnek',d['alt']['code'],d['alt']['out'],d['alt']['stdin'])
    L=t['code']['src'].split('\n'); at=0
    for x in d['lines']:
        k=next((k for k in range(at,len(L)) if x[0] in L[k]),None)
        if k is None: e.append(f'{tid} satır bulunamadı: {x[0]}'); continue
        x.append(k); at=k+1
    if len(d['ex'])<3 or [x['k']=='soru' for x in d['ex']]!=[True]+[False]*(len(d['ex'])-1): e.append(f'{tid} alıştırma düzeni')
    for n,x in enumerate(d['ex']):
        if x['k']=='soru':
            if x.get('code'):
                r=cc(tam(x['code']),True,x['stdin']); stat['ders']+=1
                if r[0] or r[3] or r[2].split()!=x['ans'].split(): e.append(f"{tid} soru {n}: {r[2]!r} cevap {x['ans']!r} {r[1][:300]}{r[3][:200]}")
            if not x.get('why'): e.append(f'{tid} soru açıklaması yok')
        else:
            dene(f'çözüm {n}',x['sol'],x['out'],x['stdin'])
            if not x['hint']: e.append(f'{tid} çözüm {n} ipucu yok')
            if x['start']==x['sol']: e.append(f'{tid} {n} başlangıç kodu çözümle aynı')
            for m in x['must']:
                if not re.search(m,x['sol']): e.append(f'{tid} {n} desen çözümde yok {m}')
                if re.search(m,x['start']) and x['k']=='duzelt' and False: pass
            r=cc(tam(x['start'],'#include' in x['sol']),True,x['stdin']); stat['bas']+=1
            if r[0]==0 and norm(r[2])==norm('\n'.join(x['out'])) and not r[3] and all(re.search(m,x['start']) for m in x['must']): e.append(f'{tid} {n} başlangıç kodu zaten doğru')
    return e
if set(content)!=set(topics): err.append('eksik/fazla konu: '+str(set(content)^set(topics)))
with ThreadPoolExecutor(4) as ex:
    for e in ex.map(check,content.items()): err+=e
for i,t in topics.items():
    for p in t['pre']:
        if p not in topics: err.append(f'{i} ön koşul yok: {p}')
    if t['star']!=('hard' in t): err.append(f'{i} yıldız/neden uyuşmuyor')
    if len(content[i]['quiz'])!=(2 if t['star'] else 1): err.append(f'{i} soru sayısı')
    if not content[i]['code']: err.append(f'{i} kod yok')

# --- hata avı
sec=re.split(r'^### (?=\d+\. )',md.split('## Slaytlarda dikkat edilecek kodlar')[1].split('### Anlatımda')[0],flags=re.M)[1:]
bugs=[]
for d,s in zip(D,sec):
    assert int(s.split('.')[0])==d['n']
    src,tid=re.search(r'^(Lecture .+?) \(konu ([\d.]+)\)',s,re.M).groups()
    wrap=lambda c:d.get('head','')+c+d.get('tail','')
    r=cc(wrap(d['code']),True,d.get('stdin','')); f=cc(wrap(d['fixed']),True,d.get('stdin',''))
    if (r[0]==0)!=bool(d.get('compiles')): err.append(f"hata {d['n']}: özgün kodun derlenme durumu beklenen gibi değil {r[1][:300]}")
    if f[0] or f[3] or norm(f[2])!=norm(d['out']): err.append(f"hata {d['n']}: düzeltilmiş kod {f}")
    L=d['code'].split('\n'); F=d['fixed'].split('\n')
    bad=[[L.index(x) for x in g] for g in d['bad']]
    bugs.append(dict(n=d['n'],title=d['title'],goal=d['goal'],note=d.get('note',''),source=src,topic=tid,code=L,bad=bad,hints=d['hints'],
        ask=d['ask'],opts=d['opts'],why=d['why'],fixed=F,added=[j for tag,_,_,a,b in difflib.SequenceMatcher(None,L,F,False).get_opcodes() if tag!='equal' for j in range(a,b)],
        compiler=[m for m in re.findall(r'error: (.+)',r[1])][:3],outnote=d.get('outnote','Çıktı:'),out=d['out'],
        reason=un(re.search(r'\*\*Neden:\*\* (.+)',s)[1]),extra=d.get('extra',''),compiles=bool(d.get('compiles'))))
scenes=SO.oku(open('sahneler.txt').read())
for x in scenes:
    r=cc(tam(x['code']))
    if r[0] or r[3] or r[2].split()!=x['out'].split(): err.append(f"sahne {x['id']}: {r[2]!r} {r[1][:400]}{r[3][:300]}")
    err+=SO.cevir(x)
    if x['id'] not in topics: err.append('sahne konusu yok '+x['id'])
print(len(scenes),'görsel sahne,',sum(len(x['steps']) for x in scenes),'adım')
nq=sum(len(t['quiz']) for t in content.values()); stars=sum(t['star'] for t in topics.values())
if (len(units),len(topics),len(bugs),stars,nq)!=(13,129,9,27,156): err.append(f'sayılar {len(units),len(topics),len(bugs),stars,nq}')
print(f'{len(units)} ünite, {len(topics)} konu, {stars} yıldız, {len(bugs)} hatalı kod, {nq} soru, {len(miss)} eksik satırı; ',stat)
from collections import Counter
print('parçalar:',dict(Counter(t['code'].get('how') for t in content.values() if not t['code']['run'])))
if err: print(len(err),'HATA'); print('\n'.join(err)); sys.exit(1)
if '-y' in sys.argv: sys.exit(0)
order=list(topics)
rows=[]
for i in order:
    t={**topics[i],**content[i]}
    if t['code']['run']: t['code']['full']=tam(t['code']['src'])
    d=ders[i]; t['lesson']=dict(why=d['why'],like=d['like'],extra=d['extra'],lines=d['lines'])
    for q,h in zip(t['quiz'],d['hints']): q['hint']=h
    t['alt']=dict(text=d['alt']['text'],src=d['alt']['code'],out='\n'.join(d['alt']['out']),full=tam(d['alt']['code']),stdin=d['alt']['stdin'])
    t['ex']=[dict(k=x['k'],q=x['q'],**(dict(code=x.get('code',''),ans=x['ans'],why=x['why'],stdin=x.get('stdin','')) if x['k']=='soru' else dict(start=tam(x['start'],'#include' in x['sol']),sol=tam(x['sol']),out='\n'.join(x['out']),stdin=x['stdin'],hint=x['hint'],must=x['must']))) for x in d['ex']]
    for q in t['quiz']: q.pop('ok')
    rows.append(json.dumps(t,ensure_ascii=False))
open('web/konular.json','w').write('[\n'+',\n'.join(rows)+'\n]\n')
open('web/hatalar.json','w').write('[\n'+',\n'.join(json.dumps(b,ensure_ascii=False) for b in bugs)+'\n]\n')
open('web/uniteler.json','w').write('[\n'+',\n'.join(json.dumps(u,ensure_ascii=False) for u in units)+'\n]\n')
open('web/sahneler.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in scenes)+'\n]\n')
for b in bugs: print(b['n'],b['source'],b['topic'],b['compiler'])
