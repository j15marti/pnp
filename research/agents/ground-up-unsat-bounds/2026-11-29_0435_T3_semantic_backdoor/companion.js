function companion(corpus){
 function solve(i){
 const C=i.dimacs.trimEnd().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1));let count=0,nodes=0;
 function propagate(a,reverse=false){let changed=true;while(changed){changed=false;for(let c of reverse?C.slice().reverse():C){count++;if(c.some(l=>a[Math.abs(l)]===(l>0?1:0)))continue;let u=c.filter(l=>a[Math.abs(l)]===-1);if(!u.length)return false;if(u.length===1){a[Math.abs(u[0])]=u[0]>0?1:0;changed=true}}}return true}
 function rec(a){nodes++;if(!propagate(a))return {leaf:true};let v=0,best=-1;for(let j=1;j<=i.nvars;j++)if(a[j]===-1){let s=C.reduce((s,c)=>s+Number(!c.some(l=>a[Math.abs(l)]===(l>0?1:0))&&c.some(l=>Math.abs(l)===j)),0);if(s>best){v=j;best=s}}if(best<=0)return {sat:a.map(x=>x===-1?0:x)};let z=a.slice();z[v]=0;let zero=rec(z);if(zero.sat)return zero;z=a.slice();z[v]=1;let one=rec(z);if(one.sat)return one;return {v,zero,one}}
 const proof=rec(Array(i.nvars+1).fill(-1)),discovery=count;count=0;let checkNodes=0;
 function check(a,t){checkNodes++;if(!propagate(a,true))return true;if(t.leaf)return false;if(a[t.v]!==-1)return check(a,a[t.v]?t.one:t.zero);let b=a.slice();b[t.v]=0;let d=a.slice();d[t.v]=1;return check(b,t.zero)&&check(d,t.one)}
 if(proof.sat?!C.every(c=>c.some(l=>proof.sat[Math.abs(l)]===(l>0?1:0))):!check(Array(i.nvars+1).fill(-1),proof))throw Error("CNF proof");
 function descend(initial,mode){let a=Array(i.nvars+1).fill(initial),visits=0,flips=0,changed=0;
 function score(x){let u=0,z=0;for(let c of C){let k=0,s=0;for(let l of c){visits++;if(x[Math.abs(l)]===(l>0?1:0)){k++;s+=l>0?1:-1}}if(!k)u++;else if(s%3===0)z++}return [u,z]}
 let start=score(a),cur=start;while(true){let best=null,base=null;for(let v=1;v<=i.nvars;v++){a[v]^=1;let p=score(a);a[v]^=1;if(p[0]>=cur[0])continue;if(!base||p[0]<base.p[0])base={v,p};if(!best||p[0]<best.p[0]||mode==="residue"&&p[0]===best.p[0]&&p[1]<best.p[1])best={v,p}}
 if(!best)break;if(base.v!==best.v)changed++;a[best.v]^=1;cur=best.p;flips++}return {initial,mode,start:start[0],end:cur[0],flips,changed,visits}}
 return {id:i.id,N:i.dimacs.length*8,decision:proof.sat?"SAT":"UNSAT",nodes,discovery,checkNodes,verification:count,proof,feedback:[0,1].flatMap(b=>["baseline","table","residue"].map(m=>descend(b,m)))}
 }
 return ["JOINT-24","RANDOM-3CNF-40"].map(id=>solve(corpus.instances.find(i=>i.id===id)))
}
const fs=require('fs');console.log(JSON.stringify(companion(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
