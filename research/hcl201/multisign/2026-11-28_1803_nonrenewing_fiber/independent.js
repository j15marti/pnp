function independent(G){
 const n=G.types.length*4,pa=Int32Array.from({length:n},(_,i)=>i),delta=new Uint8Array(n),sz=new Int32Array(n).fill(1);let finds=0,unions=0,checks=0;
 function find(x){let y=0;while(pa[x]!==x){finds++;y^=delta[x];x=pa[x]}return [x,y]}
 function join(a,b,s){unions++;let [x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==s)throw Error("cycle");return}if(sz[x]>sz[y])[x,y]=[y,x];pa[x]=y;delta[x]=u^v^s;sz[y]+=sz[x]}
 for(const [a,b,s] of G.edges)join(a,b,s);
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
 const m=new Map(),all=new Set();for(let i=0;i<n;i++)all.add(find(i)[0]);
 for(let i=0;i<G.types.length;i++)if(G.types[i]==="B"){
 let ps=[0,1,2,3].map(j=>find(4*i+j)),scope=[...new Set(ps.map(x=>x[0]))].sort((a,b)=>a-b);let w=[];
 for(let x=0;x<2**scope.length;x++){checks++;if(ps.reduce((t,[a,b])=>t+(((x>>scope.indexOf(a))&1)^b),0)===2)w.push(x)}
 const key=scope.join(",");if(m.has(key))m.get(key).w=m.get(key).w.filter(x=>w.includes(x));else m.set(key,{s:scope,w});
 }
 let fs=[...m.values()],count=new Map();for(let f of fs)for(let v of f.s)count.set(v,(count.get(v)||0)+1);
 let graph=new Map(),removed=0;
 for(let f of fs){let keep=f.s.filter(x=>count.get(x)>1);removed+=f.s.length-keep.length;let words=new Set(f.w.map(w=>keep.reduce((a,v,j)=>a|(((w>>f.s.indexOf(v))&1)<<j),0)));
 if(keep.length!==3||words.size!==6)throw Error("not three-point complement support");let holes=[0,1,2,3,4,5,6,7].filter(w=>!words.has(w));if((holes[0]^holes[1])!==7)throw Error("holes not complements");
 for(let a of keep){if(!graph.has(a))graph.set(a,new Set());for(let b of keep)if(a!==b)graph.get(a).add(b)}
 }
 let seen=new Set(),components=0;for(let a of graph.keys())if(!seen.has(a)){components++;let q=[a];seen.add(a);while(q.length){let x=q.pop();for(let y of graph.get(x))if(!seen.has(y)){seen.add(y);q.push(y)}}}
 let r=graph.size-components,d=2*fs.length;
 return {carriers:all.size,owners:fs.length,removed,remaining:graph.size,components,quotientRank:r,quotientDimension:d,codim:d-r,finds,unions,checks};
}

function feedback(x){
 const C=x.dimacs.trim().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1)),n=x.nvars;
 let rows=C.map(c=>{let t=0n,f=0n;for(let l of c){if(l>0)t|=1n<<BigInt(l-1);else f|=1n<<BigInt(-l-1)}return [t,f]});let allSatConflict=rows.filter(([t,f])=>t&f).length;
 const evalRows=(a)=>{let e=0,res=0,hist={};for(let c of C){let k=0,s=0;for(let l of c){let v=a[Math.abs(l)-1],b=l>0?v:1-v;if(b){k++;s+=l>0?1:-1}}if(!k)e++;if(k&&((s%3+3)%3===0))res++;hist[k]=(hist[k]||0)+1}return {e,res,hist}};
 let guards=[];for(let i=0;i<5;i++)guards.push(i===4?[0,0,0,0]:[...Array(i).fill(0),1]);
 const runs=[];for(let g of guards)for(let start of [0,1]){let seqs=[];
 for(let mode of ["direct","table","table-residue"]){let a=Array(n).fill(start);g.forEach((v,i)=>a[i]=v);let flips=[],cost=0,cur=evalRows(a);cost+=C.reduce((s,c)=>s+c.length,0);
 while(cur.e>0){let best=null;for(let i=g.length;i<n;i++){a[i]^=1;let e=0,res=0;if(mode==="direct"){for(let c of C){let yes=false;for(let l of c){cost++;if((a[Math.abs(l)-1]===1)===(l>0)){yes=true;break}}if(!yes)e++}}else{let z=evalRows(a);cost+=C.reduce((s,c)=>s+c.length,0);e=z.e;res=z.res}a[i]^=1;
 if(e>=cur.e)continue;if(!best||e<best.e||(e===best.e&&mode==="table-residue"&&res<best.res))best={i,e,res};}
 if(!best)break;a[best.i]^=1;flips.push(best.i+1);cur=evalRows(a);cost+=C.reduce((s,c)=>s+c.length,0);}
 let verified=C.every(c=>c.some(l=>(a[Math.abs(l)-1]===1)===(l>0)));runs.push({guard:g,start,mode,flips,violated:cur.e,decision:verified?"SAT":"UNKNOWN",literalVisits:cost});seqs.push(flips);
 }if(JSON.stringify(seqs[0])!==JSON.stringify(seqs[1]))throw Error("table baseline disagrees");
 }
 return {allFalse:evalRows(Array(n).fill(0)),allTrue:evalRows(Array(n).fill(1)),allSatConflict,railRows:rows.length,runs};
}
module.exports={independent,feedback};
