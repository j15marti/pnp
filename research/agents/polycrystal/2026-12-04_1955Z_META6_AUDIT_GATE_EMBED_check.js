function check() {
  let fixtures=0, gates=0, clauses=0, derived=0, localTrials=0, copyEqualities=0, maxRecords=0, semanticChecks=0;
  const norm=a=>{let s=new Set(a); for(let v of s)if(s.has(-v))return null;return [...s].sort((a,b)=>a-b)};
  const key=a=>a.join(",");
  function run(n,edges,charge){
    const P=[], G=new Map();let next=edges.length+1;
    function add(c,kind,p=[]){c=norm(c);if(c===null)return -1;P.push({c,kind,p});return P.length-1}
    function gate(op,a,b){const z=next++,ids=[];
      for(let av of [0,1])for(let bv of [0,1]){
        let zv=op==="xor"?av^bv:av&bv;
        let id=add([av?-a:a,bv?-b:b,zv?z:-z],"gate");if(id>=0)ids.push(id)
      }G.set(z,{op,a,b,ids});return z
    }
    function proof(target,ids){
      target=norm(target);if(!target)throw Error("taut target");
      const ban=new Set(target.map(Math.abs)),s=new Set(target.map(x=>-x));
      let active=[...new Set(ids)].filter(i=>i>=0&&!P[i].c.some(x=>s.has(x)));
      let vars=[...new Set(active.flatMap(i=>P[i].c.map(Math.abs)))].filter(x=>!ban.has(x));
      for(let v of vars){
        const pos=active.filter(i=>P[i].c.includes(v)),neg=active.filter(i=>P[i].c.includes(-v));
        const keep=active.filter(i=>!P[i].c.includes(v)&&!P[i].c.includes(-v)), seen=new Set(keep.map(i=>key(P[i].c)));
        for(let a of pos)for(let b of neg){localTrials++;let r=norm([...P[a].c.filter(x=>x!==v),...P[b].c.filter(x=>x!==-v)]);if(r&&!seen.has(key(r))){seen.add(key(r));keep.push(add(r,"res",[a,b,v]))}}
        active=keep;
      }
      let i=active.find(i=>P[i].c.every(x=>target.includes(x)));
      if(i===undefined)throw Error("local implication "+target+" "+JSON.stringify(active.map(i=>P[i].c)));
      return key(P[i].c)===key(target)?i:add(target,"weak",[i])
    }
    function eq(a,b,ids){if(a===b)return [];return [proof([-a,b],ids),proof([a,-b],ids)]}
    function defs(v){return G.get(Math.abs(v))?.ids||[]}
    const zero=gate("xor",1,1), row=[], lits=[];
    for(let i=0;i<n;i++){let occ=[];edges.forEach(([a,b],j)=>{if(a===i)occ.push(j+1);if(b===i)occ.push(j+1)});let cur=zero,chain=[cur];for(let x of occ){cur=gate("xor",cur,x);chain.push(cur)}row.push({occ,chain});lits.push(charge[i]?cur:-cur)}
    let out=lits[0],andChain=[];for(let i=1;i<lits.length;i++){out=gate("and",out,lits[i]);andChain.push(out)}
    const original=[...G.keys()], mapping=new Map(), eqs=new Map();
    const mapLit=v=>(v<0?-1:1)*(mapping.get(Math.abs(v))||Math.abs(v));
    // Actual audit's original gates and a preliminary decoder copy of the audit.
    for(let v of original){const {op,a,b}=G.get(v);mapping.set(v,gate(op,mapLit(a),mapLit(b)))}
    const asserted=add([out],"assert");
    for(let v of original){const {a,b}=G.get(v),u=mapping.get(v);let ids=[...defs(v),...defs(u),...(eqs.get(Math.abs(a))||[]),...(eqs.get(Math.abs(b))||[])];eqs.set(v,eq(v,u,ids));copyEqualities+=2}
    // derive all row units on original, then transfer to the copied gates.
    let curUnit=asserted;
    for(let i=lits.length-1;i>=1;i--){let z=andChain[i-1],{a,b}=G.get(z);let ub=proof([b],[curUnit,...defs(z)]);let ua=proof([a],[curUnit,...defs(z)]);row[i].unit=proof([mapLit(b)],[ub,...(eqs.get(Math.abs(b))||[])]);curUnit=ua}
    row[0].unit=proof([mapLit(lits[0])],[curUnit,...eqs.get(Math.abs(lits[0]))]);
    let cz=mapping.get(zero),zeroUnit=proof([-cz],defs(cz)),all=[],chain=[cz],u=zeroUnit,parity=0;
    for(let i=0;i<n;i++){let prev=chain.at(-1),ids=[u,row[i].unit,...row[i].chain.flatMap(v=>defs(mapping.get(v)))];for(let x of row[i].occ){all.push(x);let z=gate("xor",chain.at(-1),x);chain.push(z);ids.push(...defs(z))}
      parity^=charge[i];u=proof([parity?chain.at(-1):-chain.at(-1)],ids);
    }
    // Adjacent swaps preserve the total XOR. Each exchange is proved locally.
    for(let i=1;i<all.length;i++)for(let j=i;j>0&&all[j-1]>all[j];j--){
      const old=chain, k=j-1;[all[k],all[k+1]]=[all[k+1],all[k]];chain=old.slice(0,k+1);
      for(let l=k;l<all.length;l++)chain.push(gate("xor",chain.at(-1),all[l]));
      let equal=eq(old[k+2],chain[k+2],[...defs(old[k+1]),...defs(old[k+2]),...defs(chain[k+1]),...defs(chain[k+2])]);
      for(let l=k+3;l<chain.length;l++)equal=eq(old[l],chain[l],[...defs(old[l]),...defs(chain[l]),...equal]);
      u=proof([parity?chain.at(-1):-chain.at(-1)],[u,...equal]);
    }
    let v=zeroUnit;for(let j=0;j<all.length;j+=2){if(all[j]!==all[j+1])throw Error("not paired");v=proof([-chain[j+2]],[v,...defs(chain[j+1]),...defs(chain[j+2])])}
    const end=proof([],[u,v]);if(P[end].c.length)throw Error("not empty");
    // Verify every resolution/weakening step against parents.
    for(let i=0;i<P.length;i++){let {c,kind,p}=P[i];if(kind==="res"){let [a,b,x]=p;if(a>=i||b>=i||!P[a].c.includes(x)||!P[b].c.includes(-x)||key(norm([...P[a].c.filter(t=>t!==x),...P[b].c.filter(t=>t!==-x)]))!==key(c))throw Error("invalid res");derived++}else if(kind==="weak"){if(p[0]>=i||!P[p[0]].c.every(x=>c.includes(x)))throw Error("weak");derived++}}
    // All auxiliary gate axioms are ordinary circuit definitions; check the
    // copied audit on every assignment for small fixtures.
    if(edges.length<=9)for(let a=0;a<2**edges.length;a++){const val=new Map(edges.map((_,i)=>[i+1,(a>>i)&1]));const get=x=>x>0?val.get(x):1-val.get(-x);for(let [z,g] of G)val.set(z,g.op==="xor"?get(g.a)^get(g.b):get(g.a)&get(g.b));if(get(out)!==get(mapLit(out))||get(out)!==0)throw Error("semantic");semanticChecks++}
    fixtures++;gates+=G.size;clauses+=P.length;maxRecords=Math.max(maxRecords,P.length)
  }
  // deterministic graphs, degree <= 3, odd total charge.
  for(let n=2;n<=8;n++)for(let trial=0;trial<8;trial++){
    let edges=Array.from({length:n-1},(_,i)=>[i,i+1]);let degree=Array(n).fill(0);for(let [a,b] of edges){degree[a]++;degree[b]++}
    for(let a=0;a<n;a++)for(let b=a+2;b<n;b++)if(degree[a]<3&&degree[b]<3&&(a*17+b*11+trial*7+n)%5===0){edges.push([a,b]);degree[a]++;degree[b]++}
    let charge=Array.from({length:n},(_,i)=>(i*3+trial+n)%2);charge[0]^=charge.reduce((a,b)=>a^b,0)^1;run(n,edges,charge)
  }
  return {fixtures,gates,clauses,derived,localTrials,copyEqualities,maxRecords,semanticChecks};
}
console.log(check());
