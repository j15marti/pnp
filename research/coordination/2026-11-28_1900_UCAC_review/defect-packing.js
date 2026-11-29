// node defect-packing.js compile.js benchmarks.json results.json
const fs=require('node:fs');
function packing(clauses,n) {
 const masks=clauses.map(c=>c.reduce((a,l)=>a^(1n<<BigInt(Math.abs(l)-1)),0n)),rhs=clauses.map(c=>1^c.reduce((a,l)=>a^Number(l<0),0));
 let live=clauses.map((_,i)=>i),cert=[],xorCount=0,pairCount=0;
 function ids(t){let a=[];for(let i=0;i<clauses.length;i++)if((t>>BigInt(i))&1n)a.push(i);return a}
 function pop(t){let n=0;while(t){t&=t-1n;n++}return n}
 while(live.length){let basis=new Map(),odd=[],even=[];for(let i of live){let a=masks[i],b=rhs[i],t=1n<<BigInt(i);while(a){let k=a.toString(2).length-1;if(!basis.has(k)){basis.set(k,[a,b,t]);break}let [u,v,w]=basis.get(k);a^=u;b^=v;t^=w;xorCount++}if(!a)(b?odd:even).push(t)}
 if(!odd.length)break;
 let best=odd[0],size=pop(best);for(let u of odd){let k=pop(u);if(k<size){best=u;size=k}for(let v of even){pairCount++;let t=u^v,j=pop(t);if(j<size){best=t;size=j}}}
 const a=ids(best);cert.push(a.map(i=>i+1));let used=new Set(a);live=live.filter(i=>!used.has(i));
 }
 // independent scalar replay of parity and disjointness, not using packed masks.
 let seen=new Set(),literalVisits=0;for(let group of cert){let count=Array(n).fill(0),neg=0;for(let id of group){if(seen.has(id))throw Error("overlap");seen.add(id);for(let l of clauses[id-1]){count[Math.abs(l)-1]^=1;neg^=Number(l<0);literalVisits++}}if(count.some(Boolean)||((group.length%2)^neg)!==1)throw Error("not odd dependency")}
 return {lower:cert.length,cert,xorCount,pairCount,literalVisits,unused:live.length};
}

function independentLift(G,saved){
 const n=G.types.length*4,root=Array.from({length:n},(_,i)=>i),sign=new Uint8Array(n);
 function find(a){if(root[a]===a)return [a,0];let [r,s]=find(root[a]);sign[a]^=s;root[a]=r;return [r,sign[a]]}
 function union(a,b,t){let [r,s]=find(a),[q,u]=find(b);if(r===q){if((s^u)!==t)throw Error("parity");return}if(r<q){root[q]=r;sign[q]=s^u^t}else{root[r]=q;sign[r]=s^u^t}}
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="E")for(let j=1;j<4;j++)union(4*v,4*v+j,0);for(const [a,b,s] of G.edges)union(a,b,s);
 const roots=[...new Set(root.map((_,i)=>find(i)[0]))].sort((a,b)=>a-b),ix=new Map(roots.map((x,i)=>[x,i]));
 const masses=new Map(saved.lift.masses);let rows=[],allowed=0,positive=0,intersections=0,comparisons=0;
 for(let v=0;v<G.types.length;v++)if(G.types[v]==="B"){let ports=Array.from({length:4},(_,j)=>find(4*v+j)),vs=[...new Set(ports.map(([r])=>ix.get(r)))].sort((a,b)=>a-b),m=masses.get(v),a=[];for(let w=0;w<2**vs.length;w++)if(ports.reduce((s,[r,p])=>s+(((w>>vs.indexOf(ix.get(r)))&1)^p),0)===2)a.push(w);if(!m||m.some(w=>!a.includes(w)))throw Error("row");allowed+=a.length;positive+=new Set(m).size;rows.push({v,vs,m})}
 // Check actual shared marginal distributions, independent of character method. Marginals on all pairwise intersections are equal iff all shared characters agree.
 for(let i=0;i<rows.length;i++)for(let j=0;j<i;j++){let a=rows[i],b=rows[j],s=a.vs.filter(v=>b.vs.includes(v));if(!s.length)continue;intersections++;function marginal(r){let c=Array(2**s.length).fill(0);for(let w of r.m){let k=s.reduce((k,v,i)=>k|(((w>>r.vs.indexOf(v))&1)<<i),0);c[k]++;comparisons++}return c.join(",")}if(marginal(a)!==marginal(b))throw Error("marginal mismatch")}
 return {rows:rows.length,allowed,positive,fullSupport:allowed===positive,intersections,comparisons};
}

function controls(){
 let seed=18638197,rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};let tests=[];
 for(let n of [8,10,12])for(let rep=0;rep<12;rep++){let scopes=[];for(let a=1;a<=n;a++)for(let b=a+1;b<=n;b++)for(let c=b+1;c<=n;c++)scopes.push([a,b,c]);for(let i=scopes.length-1;i>0;i--){let j=rand()%(i+1);[scopes[i],scopes[j]]=[scopes[j],scopes[i]]}
 const plant=rep%2===0,clauses=scopes.slice(0,Math.min(scopes.length,6*n)).map(s=>{let k=(rand()>>>12)%8;if(plant&&k===7)k=0;return s.map((v,i)=>((k>>i)&1)?-v:v)});
 let sat=false,min=clauses.length,minSat=null,allOddSAT=false;
 for(let x=0;x<2**n;x++){let even=0,ok=true;for(let c of clauses){let t=c.reduce((a,l)=>a+Number(((x>>(Math.abs(l)-1))&1)===(l>0?1:0)),0);if(t===0)ok=false;if(t%2===0)even++}min=Math.min(min,even);if(ok){sat=true;minSat=minSat===null?even:Math.min(minSat,even);if(even===0)allOddSAT=true}}
 let p=packing(clauses,n);if(p.lower>min||allOddSAT&&!sat||plant&&!sat)throw Error("control discrepancy");tests.push({n,rep,plant,sat,min,minSat,lower:p.lower,allOddSAT,clauses,cert:p.cert});
 }return tests;
}
const c=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(c.slice(c.indexOf('function compile('),c.indexOf('function auditLocal('))+';return compile;')();const inst=JSON.parse(fs.readFileSync(process.argv[3],'utf8')).instances.find(x=>x.id==='RANDOM-3CNF-40');const saved=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));const clauses=inst.dimacs.trimEnd().split('\n').slice(1).map(s=>s.split(/\s+/).map(Number).slice(0,-1));console.log(JSON.stringify({id:inst.id,n:inst.nvars,packing:packing(clauses,inst.nvars),liftReplay:independentLift(compile(inst).network,saved[1]),controls:controls()},null,2));
