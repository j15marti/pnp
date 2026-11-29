const fs=require('node:fs');const c=fs.readFileSync(process.argv[2],'utf8');const compile=new Function(c.slice(c.indexOf("function compile"),c.indexOf("function auditLocal"))+"\nreturn compile;")();const data=JSON.parse(fs.readFileSync(process.argv[3]));
function audit(g){
 const n=g.types.length*4,p=Array.from({length:n},(_,i)=>i),s=new Uint8Array(n);function find(a){if(p[a]===a)return [a,0];let [b,t]=find(p[a]);s[a]^=t;p[a]=b;return [b,s[a]]}function join(a,b,t){let[x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==t)throw Error("sign");return}p[x]=y;s[x]=u^v^t}
 for(const [a,b,t] of g.edges)join(a,b,t);for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);let ix=new Map(),forms=[];for(let i=0;i<n;i++){let [j,t]=find(i);if(!ix.has(j))ix.set(j,ix.size);forms.push([1n<<BigInt(ix.get(j)),t])}
 const rows=[];for(let i=0;i<g.types.length;i++)if(g.types[i]==="B")rows.push({i,ps:forms.slice(4*i,4*i+4).map(x=>x[0])});
 let ops=0;function reduce(x,B){for(const [k,y] of B)if((x&k)!==0n){x^=y;ops++}return x}function add(x,B){x=reduce(x,B);if(!x)return;let k=x&(-x);for(let [j,y] of B)if((y&k)!==0n){B.set(j,y^x);ops++}B.set(k,x)}
 let B=new Map();for(const a of rows)add(a.ps.reduce((x,y)=>x^y,0n),B);
 let cand=rows.map(({i,ps})=>({i,ds:[1,2,3].map(j=>reduce(ps[0]^ps[j],B))}));
 let best=[];for(let mode=0;mode<18;mode++){let seq=cand.slice();if(mode===1)seq.reverse();else if(mode>1){let t=mode;for(let j=seq.length-1;j>0;j--){t=(Math.imul(t,1664525)+1013904223)>>>0;let k=t%(j+1);[seq[j],seq[k]]=[seq[k],seq[j]]}}
 let K=new Map(),chosen=[];for(let a of seq){if(a.ds.every(x=>reduce(x,K)!==0n)){chosen.push(a.i);for(let x of a.ds)add(x,K)}}if(chosen.length>best.length)best=chosen}
 let K=new Map();for(let i of best){let a=cand.find(x=>x.i===i);if(!a.ds.every(x=>reduce(x,K)!==0n))throw Error("certificate");for(let x of a.ds)add(x,K)}
 return {carriers:ix.size,parityRank:B.size,free:ix.size-B.size,t:best.length,ownerIDs:best,certificateRank:K.size,rankXors:ops}
}
function cnf(src){const F=src.dimacs.trimEnd().split("\n").slice(1).map(x=>x.split(/\s+/).map(Number).slice(0,-1));let nodes=0,visits=0;function solve(a){nodes++;let ch=true;while(ch){ch=false;for(let f of F){visits++;if(f.some(l=>a[Math.abs(l)]===(l>0?1:0)))continue;let u=f.filter(l=>a[Math.abs(l)]<0);if(!u.length)return false;if(u.length===1){let l=u[0];a[Math.abs(l)]=l>0?1:0;ch=true}}}let v=0,score=-1;for(let i=1;i<=src.nvars;i++)if(a[i]<0){let s=F.filter(f=>f.some(l=>Math.abs(l)===i)).length;if(s>score){v=i;score=s}}if(!v)return true;let b=a.slice();b[v]=0;a[v]=1;return solve(b)||solve(a)}
 let sat=solve(new Int8Array(src.nvars+1).fill(-1));return {sat,nodes,visits,allTrue:F.filter(f=>f.some(l=>l>0)).length,allFalse:F.filter(f=>f.some(l=>l<0)).length}
}
console.log(JSON.stringify(["JOINT-24","RANDOM-3CNF-40"].map(id=>{const x=data.instances.find(x=>x.id===id);return {id,...audit(compile(x).network),cnf:cnf(x)}}),null,2));
