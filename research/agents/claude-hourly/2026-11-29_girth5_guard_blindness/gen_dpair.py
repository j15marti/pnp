# Native-shaped variant: fourth ports of tables 2i,2i+1 share one carrier (a direct signed B-B edge),
# which adds the XOR-6 row abc(2i) + abc(2i+1) = const. Hypergraph still Berge girth >= 5.
import json, random, sys
sys.path.insert(0,'.')
from gen import gen
out=[]
for (n,m) in ((60,12),(120,30),(240,70)):
    for s in range(3):
        T=gen(n,m,'girth5',4242+s); T=T[:len(T)//2*2]; r=random.Random(99+s)
        out.append({'n':n,'m':len(T),'mode':'girth5-dpair','seed':4242+s,'tables':T,'dpair':True,'dsign':[r.randrange(2) for _ in range(len(T)//2)]})
json.dump(out,open('instances_dpair.json','w'))
