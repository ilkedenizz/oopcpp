"""ders/dNN.txt okuyucusu. Biçim: = anlatım, ~ benzetme, : parça | satır açıklaması, h ipucu, + başka anlatım,
^ ek bilgi, @soru/@kod/@duzelt alıştırma, ~~~ kod, > çıktı, % cevap, ! açıklama, i ipucu, r zorunlu desen."""
import re
INC=[('string',r'std::(string|to_string|getline)\b'),('vector',r'std::vector'),('array',r'std::array'),('cmath',r'std::(abs|sqrt|pow)'),('limits',r'numeric_limits'),
 ('climits',r'\bU?INT_MAX|INT_MIN'),('utility',r'std::(move|swap|pair)'),('cstddef',r'std::(size_t|ptrdiff_t)'),('stdexcept',r'std::(invalid_argument|out_of_range|runtime_error|logic_error)'),('new',r'std::bad_alloc'),('exception',r'std::exception')]
def tam(s,ham=False):
    """Parçayı tek başına derlenen, düzgün görünen bir programa çevirir."""
    head='' if ham or re.search(r'^\s*#include',s,re.M) else '#include <iostream>\n'+''.join(f'#include <{h}>\n' for h,p in INC if re.search(p,s))+'\n'
    if not re.search(r'\bint main\s*\(',s) and not re.search(r'^\s*#include',s,re.M): s='int main() {\n'+'\n'.join('    '+x if x.strip() else '' for x in s.split('\n'))+'\n    return 0;\n}'
    return head+s+'\n'
def bol(s,fix):
    """//? … //. bölgelerinden başlangıç kodu ve çözüm üretir."""
    st,so,inn=[],[],False
    for l in s.split('\n'):
        t=l.strip()
        if t.startswith('//?'):
            inn=True; k=len(st)
            if not fix: st.append('@@'+t[3:].strip())
        elif t=='//.': inn=False
        elif inn and t.startswith('//-'):
            x=l.replace('//-','',1); st.append(x[1:] if x.startswith(' ') else x)
        elif inn: 
            so.append(l)
            if not fix and st and st[-1].startswith('@@'): st[-1]=re.match(r'\s*',l)[0]+'// SEN YAZ: '+st[-1][2:]
        else: st.append(l); so.append(l)
    assert not inn,'kapanmayan bölge: '+s
    return '\n'.join(st),'\n'.join(so)
def oku(txt):
    out={}
    for b in re.split(r'^# (?=\d+\.\d+$)',txt,flags=re.M)[1:]:
        L=b.rstrip().split('\n'); i=1; e=None
        t=dict(why=[],like=[],lines=[],hints=[],alt=dict(text=[],code='',out=[],stdin=''),extra=[],ex=[])
        while i<len(L):
            s=L[i]; c,r=s[:1],s[2:]
            if s.startswith('~~~'):
                stdin=s.split('<',1)[1] if '<' in s else ''; j=i+1
                while L[j]!='~~~': j+=1
                src='\n'.join(L[i+1:j]); i=j
                if e is None: t['alt'].update(code=src,stdin=stdin)
                elif e['k']=='soru': e.update(code=src,stdin=stdin)
                else: e['start'],e['sol']=bol(src,e['k']=='duzelt'); e['stdin']=stdin
            elif c=='=': t['why'].append(r)
            elif c=='~': t['like'].append(r)
            elif c==':': t['lines'].append([x.strip() for x in s[1:].rsplit(' | ',1)])
            elif c=='h': t['hints'].append(r)
            elif c=='+': t['alt']['text'].append(r)
            elif c=='^': t['extra'].append(r)
            elif c=='>': (t['alt'] if e is None else e)['out'].append(r)
            elif c=='@': k,q=s[1:].split(' ',1); e=dict(k=k,q=q,out=[],hint='',must=[]); t['ex'].append(e)
            elif c=='%': e['ans']=r
            elif c=='!': e['why']=r
            elif c=='i': e['hint']=r
            elif c=='r': e['must'].append(r)
            elif s.strip(): raise ValueError(L[0]+': '+s)
            i+=1
        out[L[0]]=t
    return out
