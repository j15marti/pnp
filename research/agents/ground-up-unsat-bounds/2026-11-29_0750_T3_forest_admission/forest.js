function forestModule(){
 const C=1n, bit=i=>1n<<BigInt(i+1);
 const highest=v=>v.toString(2).length-1;
 function add(B,v,ctr){while(v){let k=highest(v);ctr.xors++;if(!B.has(k)){B.set(k,v);return 1}v^=B.get(k)}return 0}
 function rank(rows,ctr){let b=new Map;for(let r of rows)add(b,r,ctr);return b.size}
 function reduce(v,B,ctr){let keys=[...B.keys()].sort((a,b)=>b-a);for(let k of keys){ctr.reductions++;if((v>>BigInt(k))&1n)v^=B.get(k)}return v}
 function admission(events,ids,ctr){
  let selected=new Set(ids),outside=new Map;
  for(let i=0;i<events.length;i++)if(!selected.has(i))for(let v of events[i])add(outside,v&~C,ctr);
  let rows=ids.map(i=>events[i]), proj=rows.map(e=>e.map(v=>reduce(v&~C,outside,ctr)));
  let upper=0, pair=[];
  for(let i=0;i<rows.length;i++){let r=rank(proj[i],ctr);upper+=16>>r;
   for(let j=0;j<i;j++){let a=rank([...proj[i],...proj[j]],ctr), b=rank([...rows[i],...rows[j]],ctr);pair.push([a===b?16>>a:0,i,j]);}}
  pair.sort((a,b)=>b[0]-a[0]||a[1]-b[1]||a[2]-b[2]);let par=rows.map((_,i)=>i),root=i=>par[i]===i?i:root(par[i]),tree=[],saving=0;
  for(let [w,i,j] of pair)if(w&&root(i)!==root(j)){par[root(i)]=root(j);saving+=w;tree.push([i,j,w])}
  return {upper,saving,score:upper-saving,tree,admitted:upper-saving<16,outsideRank:outside.size,privateRanks:proj.map(r=>rank(r,ctr))}
 }
 function directions(events,ids,n,ctr){let s=new Set(ids),B=new Map;for(let i=0;i<events.length;i++)if(!s.has(i))for(let v of events[i])add(B,v&~C,ctr);
  let out=[];for(let j=1;j<=n;j++)if(!B.has(j)){let v=1n<<BigInt(j);for(let k of [...B.keys()].sort((a,b)=>a-b)){if(parity(B.get(k)&v))v|=1n<<BigInt(k)}out.push(v)}return out;
 }
 function parity(x){let p=0;while(x){p^=1;x&=x-1n}return p}
 function value(row,x){return parity(row&(x|C))}
 function prob(rows,x,dirs,ctr){let m=dirs.length,rr=rows.map(r=>dirs.reduce((v,d,j)=>v|(BigInt(parity(r&d))<<BigInt(j+1)),BigInt(value(r,x))));let a=rank(rr.map(r=>r&~C),ctr),b=rank(rr,ctr);return a===b?16>>a:0}
 function lift(events,ids,n,x,cert,ctr){let ds=directions(events,ids,n,ctr),rows=ids.map(i=>events[i]);let est=(x,dirs)=>rows.reduce((s,r)=>s+prob(r,x,dirs,ctr),0)-cert.tree.reduce((s,[i,j])=>s+prob([...rows[i],...rows[j]],x,dirs,ctr),0);
  let initial=est(x,ds);if(initial>=16)throw Error("invalid uniform bound");while(ds.length){let d=ds.pop(),a=est(x,ds),b=est(x^d,ds);if(b<a)x^=d}if(rows.some(r=>r.every(v=>!value(v,x))))throw Error("lift");return x}
 function choose(events,ctr,limit=Infinity){let first=null,tries=0;for(let k=1;k<=4;k++)for(let i=0;i+k<=events.length;i++){if(++tries>limit)return {first,tries:tries-1,capped:true};let ids=Array.from({length:k},(_,j)=>i+j),c=admission(events,ids,ctr);if(c.admitted)return {first:{ids,...c},tries,capped:false}}return {first,tries,capped:false}}
 function block(m,no){let events=[],n=6*m+2;
  for(let i=0;i<m;i++){let [a,b,c,d]=[0,1,2,3].map(j=>bit(4*i+j)),t=bit(4*m+i),u=bit(4*m+(i+1)%m);events.push([a^t,b],[b^u,c],[c^t,d],[d^u,a])}
  let a=bit(5*m),b=bit(5*m+1),t=bit(4*m),u=bit(4*m+(m-1));for(let j of [0,1,2,no?3:2])events.push([a^t^BigInt(j&1),b^u^BigInt(j>>1)]);
  return {events,n:5*m+2}
 }
 function asCNF(events,n,id){let F=[];for(let e of events){let vs=[];for(let i=0;i<n;i++)if(e.some(r=>r&bit(i)))vs.push(i);for(let a=0;a<2**vs.length;a++){let x=vs.reduce((x,i,j)=>x|((BigInt((a>>j)&1))<<BigInt(i+1)),0n);if(e.every(r=>value(r,x)===0))F.push(vs.map((i,j)=>((a>>j)&1)?-i-1:i+1))}}return {id,nvars:n,dimacs:`p cnf ${n} ${F.length}\n`+F.map(f=>f.join(" ")+" 0").join("\n")+"\n"}}
 function pilot(m,no){let {events,n}=block(m,no),ctr={xors:0,reductions:0},first=choose(events,ctr),baseline=events.slice(),history=[],tries=0;while(events.length){let p=choose(events,ctr);tries+=p.tries;if(!p.first)break;let {ids}=p.first;history.push({events:events.slice(),cert:p.first});let s=new Set(ids);events=events.filter((_,i)=>!s.has(i))}
  let terminal=null,anchor=0n; if(!events.length)terminal="SAT";else if(events.length===4){let a=events[0], linear=events.every(e=>e.every((r,j)=>(r&~C)===(a[j]&~C))),keys=new Set(events.map(e=>Number(e[0]&C)+2*Number(e[1]&C)));if(linear&&keys.size===4)terminal="UNSAT";}
  if(terminal==="SAT"){for(let h of history.reverse())anchor=lift(h.events,h.cert.ids,n,anchor,h.cert,ctr);if(baseline.some(e=>e.every(r=>!value(r,anchor))))throw Error("bad witness")}
  let independent=0;for(let i=0;i<m;i++){let e=baseline.slice(4*i,4*i+4);for(let t=0;t<4;t++){let count=0;for(let a=0;a<16;a++){let x=BigInt(a)<<BigInt(4*i+1);if(t&1)x|=bit(4*m+i);if(t&2)x|=bit(4*m+(i+1)%m);if(e.every(r=>r.some(v=>value(v,x))))count++}if(!count)throw Error("no extension");independent++}}
  return {m,no,n,first,tries,removed:baseline.length-events.length,remaining:events.length,terminal:terminal||"UNKNOWN",witness:terminal==="SAT"?anchor.toString(16):null,independentBoundaryChecks:independent,...ctr}
 }
 return {admission,choose,block,asCNF,pilot,bit};
}
if(typeof module!=='undefined')module.exports=forestModule;
