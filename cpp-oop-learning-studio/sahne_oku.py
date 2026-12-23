"""sahneler.txt -> web/sahneler.json. Her sahnenin kodu derlenip çalıştırılır; adımlarda yazdırılan metnin toplamı gerçek çıktıyla aynı olmalıdır."""
import re
def oku(txt):
    out=[]
    for b in re.split(r'^# (?=\d+\.\d+ )',txt,flags=re.M)[1:]:
        L=b.rstrip('\n').split('\n'); tid,title=L[0].split(' ',1); s=dict(id=tid,title=title,adres=False,code='',out='',steps=[]); i=1
        while i<len(L):
            l=L[i]
            if l=='adres': s['adres']=True
            elif l=='~~~':
                j=L.index('~~~',i+1); s['code']='\n'.join(L[i+1:j]); i=j
            elif l.startswith('> ') and not s['steps']: s['out']=l[2:]
            elif l.startswith('@ '):
                a,t=l[2:].split(' | ',1); s['steps'].append(dict(a=a,t=t,ops=[]))
            elif l: s['steps'][-1]['ops'].append(l)
            i+=1
        out.append(s)
    return out
def cevir(s):
    """Satır çapalarını satır numarasına, işlemleri listeye çevirir ve kimlikleri denetler."""
    L=s['code'].split('\n'); err=[]; live={}; frames=[]; text=''
    for st in s['steps']:
        m=re.match(r'(.*?)(?: ##(\d+))?$',st.pop('a')); hit=[k for k,l in enumerate(L) if (l.strip()==m[1] if m[1]=='}' else m[1] in l)]
        n=int(m[2] or 1)
        if len(hit)<n: err.append(f"{s['id']} satır yok: {m[1]}"); continue
        st['l']=hit[n-1]; ops=[]
        for o in st['ops']:
            if o.startswith('out '): text+=o[4:]; ops.append(['out',o[4:]]); continue
            if o==']':
                if not frames: err.append(s['id']+' fazla ]')
                else: 
                    fr=frames.pop(); live={k:v for k,v in live.items() if v!=len(frames)+1 or not k.startswith('s:')}
                ops.append([']']); continue
            c,r=o.split(' ',1)
            if c=='[': frames.append(r); ops.append(['[',r])
            elif c=='+':
                p=[x.strip() for x in r.split(';')]+['','']
                if p[0] in live: err.append(f"{s['id']} iki kez: {p[0]}")
                if '/' in p[0] and p[0].rsplit('/',1)[0] not in live: err.append(f"{s['id']} üst yok: {p[0]}")
                live[p[0]]=len(frames); ops.append(['+',p[0],p[1],p[2]])
            elif c=='=':
                a,v=[x.strip() for x in r.split(';')]
                if a not in live: err.append(f"{s['id']} yok: {a}")
                ops.append(['=',a,v])
            elif c=='>':
                a,b=r.split(' ')
                if a not in live or b not in live: err.append(f"{s['id']} ok: {r}")
                ops.append(['>',a,b])
            elif c=='-':
                if r not in live: err.append(f"{s['id']} silinecek yok: {r}")
                live={k:v for k,v in live.items() if k!=r and not k.startswith(r+'/')}; ops.append(['-',r])
            elif c=='~':
                a,b=r.rsplit(' ',1)
                if b not in live: err.append(f"{s['id']} etiket: {r}")
                ops.append(['~',a,b])
            elif c=='~-': ops.append(['~-',r])
            elif c=='*':
                if r not in live: err.append(f"{s['id']} vurgu: {r}")
                ops.append(['*',r])
            else: err.append(f"{s['id']} bilinmeyen işlem {o}")
        st['ops']=ops
    if text.split()!=s['out'].split(): err.append(f"{s['id']} adımların çıktısı {text!r}, beklenen {s['out']!r}")
    return err
