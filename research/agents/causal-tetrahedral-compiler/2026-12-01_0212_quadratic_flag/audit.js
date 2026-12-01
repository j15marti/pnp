
// CTCC21 independent small-instance audit. Bit masks restricted to n<=12.
function audit(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const inside=(A,x)=>A.every(([m,b])=>parity(m&x)===b);
 const evalq=(q,x)=>q.reduce((v,m)=>v^Number((m&x)===m),0);
 const value=(F,x)=>{for(let j=1;j<F.A.length;j++)if(!inside(F.A[j],x))return F.c[j-1];return evalq(F.q,x)};
 function gauss(A){
   const basis=new Map();
   for(let [m,b] of A){
     while(m){const p=m&-m;if(!basis.has(p)){basis.set(p,[m,b]);break}const [v,w]=basis.get(p);m^=v;b^=w}
     if(!m&&b)return null;
   }
   return [...basis.values()];
 }
 function project(A,t){
   const p=A.find(([m])=>m&t);if(!p)return A.map(r=>r.slice());
   return A.filter(r=>r!==p).map(([m,b])=>m&t?[m^p[0],b^p[1]]:[m,b]);
 }
 const toggle=(S,m)=>S.has(m)?S.delete(m):S.add(m);
 function substitute(q,t,p){ // p is affine equation determining last x
   const L=[];if(p[1])L.push(0);
   for(let m=p[0]^t;m;m&=m-1)L.push(m&-m);
   const out=new Set();
   for(const m of q){if(!(m&t))toggle(out,m);else for(const l of L)toggle(out,(m^t)|l)}
   return [...out];
 }
 const stats={games:0,pointwise_checks:0,steps:0,free_steps:0,forced_steps:0,truncations:0,extensions:0,max_layers:0,initial_native_assignment_checks:0};
 function step(F,t,fav){
   const j=F.A.findIndex(A=>A.some(([m])=>m&t));
   if(j>=0){
     stats.forced_steps++;
     if(F.c[j-1]===fav){stats.truncations++;return {A:F.A.slice(0,j).map(A=>project(A,t)),c:F.c.slice(0,j-1),q:fav?[0]:[]}}
     return {A:F.A.map(A=>project(A,t)),c:F.c.slice(),q:substitute(F.q,t,F.A.at(-1).find(([m])=>m&t))};
   }
   stats.free_steps++;
   let m=0,b=0;
   for(const v of F.q)if(v&t){const w=v^t;if(w)m^=w;else b^=1}
   const A=F.A.map(A=>project(A,t)),c=F.c.slice(),q=F.q.filter(v=>!(v&t));
   const B=gauss([...A.at(-1),[m,b]]);
   if(B===null)return {A,c,q:fav?[0]:[]};
   if(B.length===A.at(-1).length)return {A,c,q};
   stats.extensions++;
   return {A:[...A,B],c:[...c,fav],q};
 }
 function run(n,F,prefix){
   stats.games++;
   let a=Array.from({length:1<<n},(_,x)=>value(F,x));
   for(let k=n-1;k>=0;k--){
     const t=1<<k,fav=prefix[k];F=step(F,t,fav);
     a=a.slice(0,t).map((v,x)=>fav?(v|a[x+t]):(v&a[x+t]));
     stats.steps++;stats.max_layers=Math.max(stats.max_layers,F.A.length);
     for(let x=0;x<t;x++){assert(value(F,x)===a[x],"pointwise discrepancy "+JSON.stringify({n,k,x,F,prefix}));stats.pointwise_checks++}
   }
 }
 function mons(n){const M=[0];for(let i=0;i<n;i++){M.push(1<<i);for(let j=0;j<i;j++)M.push((1<<i)|(1<<j))}return M}
 // Exhaust every quadratic and every prefix on 1,2,3 variables.
 for(let n=1;n<=3;n++){const M=mons(n);for(let p=0;p<1<<M.length;p++)for(let f=0;f<1<<n;f++)run(n,{A:[[]],c:[],q:M.filter((_,i)=>p>>i&1)},Array.from({length:n},(_,i)=>f>>i&1))}
 let seed=202612010212;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let i=0;i<1600;i++){
   const n=1+rand()%9,M=mons(n),q=M.filter(()=>rand()>>>31),prefix=Array.from({length:n},()=>rand()>>>31);
   run(n,{A:[[]],c:[],q},prefix);
   const A=[[]],c=[],w=rand()%(1<<n);
   for(let j=0;j<n;j++){const m=1+rand()%((1<<n)-1),B=gauss([...A.at(-1),[m,parity(m&w)]]);if(B.length>A.at(-1).length){A.push(B);c.push(rand()>>>31)}}
   run(n,{A,c,q},prefix);
 }
 // Exact local native B/E and exact-one encodings; no projection relaxation.
 for(const n of [3,4])for(let x=0;x<1<<n;x++){
   const bits=Array.from({length:n},(_,j)=>x>>j&1),s=bits.reduce((a,b)=>a+b,0);
   let q=0;for(let i=0;i<n;i++)for(let j=0;j<i;j++)q^=bits[i]&bits[j];
   assert(((s%2===(n===3?1:0))&&(q===(n===3?0:1)))===(s===(n===3?1:2)),"native occupancy");
   if(n===4)assert(bits.slice(1).every(b=>b===bits[0])===(s===0||s===4),"E equality");
   stats.initial_native_assignment_checks++;
 }

 // Native CTCC12 replay, arbitrary relabeling/prefix, original exact occupancy reference.
 const clauses=[[0,6,11],[0,1,7],[1,2,8],[2,3,9],[3,4,10],[5,9,11],[0,6,7],[1,5,7],[2,4,8],[3,9,10],[4,8,10],[5,6,11]];
 stats.native_games=0;stats.native_pointwise_occupancy_checks=0;
 for(let i=0;i<48;i++){
   const p=Array.from({length:12},(_,j)=>j);
   for(let j=11;j>0;j--){const k=rand()%(j+1);[p[j],p[k]]=[p[k],p[j]]}
   const masks=clauses.map(C=>C.reduce((m,v)=>m|(1<<p[v]),0));
   const A=gauss(masks.map(m=>[m,1]));
   const B=gauss([...A,[1<<p[9],1]]);
   const C=gauss([...B,[1<<p[10],0],[1<<p[11],0]]);
   const F={A:[[],A,B,C],c:[0,1,0],q:[0]};
   let sat=0,chart=0;
   for(let x=0;x<4096;x++){
     const exact=masks.every(m=>{const t=m&x;return t!==0&&(t&(t-1))===0});
     assert(value(F,x)===Number(exact),"native flag mismatch");
     sat+=Number(exact);chart+=Number(inside(A,x));stats.native_pointwise_occupancy_checks++;
   }
   assert(sat===5&&chart===8,"native chart count");
   run(12,F,Array.from({length:12},()=>rand()>>>31));stats.native_games++;
 }
 return stats;
}
console.log(JSON.stringify(audit(),null,2));
