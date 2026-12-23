import tarfile,re,gzip,io,os
keep=re.compile(r'^(include/c\+\+/v1/(?!__cxx03|experimental|__pstl)|include/wasm32-wasip1/|include/(__std|__float|std|float\.h|limits\.h|inttypes\.h|iso646|tgmath|mm_malloc|unwind|varargs)[^/]*|lib/wasm32-wasip1/(crt1.*|libc\+\+\.a|libc\+\+abi\.a|libc\.a|libm\.a)$|lib/wasm32-unknown-wasip1/libclang_rt\.builtins\.a)')
_g=tarfile.TarInfo.get_info
def gi(self):
    d=_g(self); d['name']=d['name'].rstrip('/'); return d
tarfile.TarInfo.get_info=gi
i=tarfile.open('package/gen/llvm-resources.tar');b=io.BytesIO();o=tarfile.open(fileobj=b,mode='w',format=tarfile.USTAR_FORMAT);n=0
dirs=set()
for m in i:
    if m.isdir(): 
        o.addfile(m) if (keep.match(m.name.rstrip('/')+'/') or m.name.rstrip('/') in('include','lib','share','include/c++','include/c++/v1','lib/wasm32-wasip1','lib/wasm32-unknown-wasip1','include/wasm32-wasip1')) else None
    elif keep.match(m.name): o.addfile(m,i.extractfile(m)); n+=1
o.close();os.makedirs('out',exist_ok=True)
open('out/res.tar','wb').write(b.getvalue());print(n,len(b.getvalue()),len(gzip.compress(b.getvalue(),9)))
