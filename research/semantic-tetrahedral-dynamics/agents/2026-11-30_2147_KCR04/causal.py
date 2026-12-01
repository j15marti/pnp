import itertools as it,random,json
import networkx as nx

def normalize(C):
    return {frozenset(c) for c in C if not any(-v in c for v in c)}
def q2sat(C,prefix):
    C=normalize(C)
    for v,univ in reversed(prefix):
        pos=[c-{v} for c in C if v in c];neg=[c-{-v} for c in C if -v in c]
        base={c for c in C if v not in c and -v not in c}
        C=normalize(base.union(pos,neg) if univ else base.union(a|b for a in pos for b in neg))
        assert all(len(c)<=2 for c in C)
    return not C

def evaluate(table,prefix,i=0,word=0):
    if i==len(prefix):return table[word]
    v,univ=prefix[i];a=evaluate(table,prefix,i+1,word);b=evaluate(table,prefix,i+1,word|(1<<(v-1)))
    return a and b if univ else a or b

def main():
    rng=random.Random(214704);words=0;games=0;true=0
    for t in range(300):
        n=1+t%7;H=nx.DiGraph();H.add_nodes_from(['s','t']+list(range(1,n+1)))
        for i in range(1,n+1):
            H.add_edge('s',i,capacity=rng.randrange(8));H.add_edge(i,'t',capacity=rng.randrange(8))
        for i,j in it.combinations(range(1,n+1),2):
            if rng.random()<.5:
                c=rng.randrange(1,8);H.add_edge(i,j,capacity=c);H.add_edge(j,i,capacity=c)
        R=nx.algorithms.flow.preflow_push(H,'s','t');m=R.graph['flow_value'];C=[]
        for u,v,a in R.edges(data=True):
            if a['capacity']<=a['flow'] or u=='t' or v=='s':continue
            if u=='s' and v=='t':C.append([])
            elif u=='s':C.append([v])
            elif v=='t':C.append([-u])
            else:C.append([-u,v])
        gauge={i:rng.randrange(2) for i in range(1,n+1)}
        C=[[(-v if gauge[abs(v)] else v) for v in cl] for cl in C]
        table=[]
        for word in range(1<<n):
            def z(i):return bool(word>>(i-1)&1)
            S={'s'}|{i for i in range(1,n+1) if z(i)^gauge[i]}
            value=sum(a['capacity'] for u,v,a in H.edges(data=True) if u in S and v not in S)
            valid=value==m;assert valid==all(any(z(abs(v))==(v>0) for v in cl) for cl in C);table.append(valid);words+=1
        for _ in range(12):
            order=list(range(1,n+1));rng.shuffle(order);prefix=[(v,rng.randrange(2)) for v in order];a=evaluate(table,prefix);b=q2sat(C,prefix);assert a==b;games+=1;true+=a
    print(json.dumps(dict(graphs=300,assignments=words,games=games,true=true,false=games-true)))
if __name__=='__main__':main()
