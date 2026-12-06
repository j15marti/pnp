// M49-SAF finite consistency checks. Run with Node.js.
// Not a proof of asymptotic hardness or a benchmark of SAT.
function check(){
 const counts={field_inverse:0,trace:0,independence_tuples:0,independence_bit_cells:0,moments:0,sampler_cells:0,shift_sets:0,shift_gap_assertions:0,gate_witnesses:0,gate_unique_evals:0,malformed_gate_checks:0,ram_steps:0,ram_cost_checks:0};
 const assert=(v,m)=>{if(!v)throw Error(m)};
 function field(d){
   if(d===1)return {d,q:2,b:1,mul:(x,y)=>x&y};
   const f=field(d/2),m=f.q-1,shift=f.d;
   return {d,q:2**d,b:f.b<<shift,mul:(x,y)=>{
     const a=x&m,b=x>>shift,c=y&m,e=y>>shift;
     const be=f.mul(b,e);
     return (f.mul(a,c)^f.mul(f.b,be))|((f.mul(a,e)^f.mul(b,c)^be)<<shift);
   }};
 }
 function pow(f,a,n){let r=1;while(n){if(n&1)r=f.mul(r,a);a=f.mul(a,a);n>>=1}return r}
 function trace(f,x){let y=x,s=0;for(let i=0;i<f.d;i++){s^=y;y=f.mul(y,y)}return s}
 for(const d of [1,2,4,8]){
   const f=field(d);assert(trace(f,f.b)===1,"trace-one tower");
   for(let a=0;a<f.q;a++){assert(trace(f,a)<2,"absolute trace");counts.trace++}
   for(let a=1;a<f.q;a++){assert(f.mul(a,pow(f,a,f.q-2))===1,"inverse");counts.field_inverse++}
 }
 function evalpoly(f,c,x){let v=0;for(let j=c.length-1;j>=0;j--)v=f.mul(v,x)^c[j];return v}
 function tables(f,k){
   return Array.from({length:f.q**k},(_,s)=>{let z=s,c=[];for(let j=0;j<k;j++){c.push(z%f.q);z=Math.floor(z/f.q)}return Array.from({length:f.q},(_,x)=>evalpoly(f,c,x))});
 }
 function combos(n,k){let out=[];function go(a,j){if(a.length===k){out.push(a);return}for(let i=j;i<=n-k+a.length;i++)go([...a,i],i+1)}go([],0);return out}
 for(const [d,k] of [[2,1],[2,2],[2,3],[2,4],[4,2]]){
   const f=field(d),ts=tables(f,k);
   for(const xs of combos(f.q,k)){
     let seen=new Uint8Array(f.q**k),bits=new Uint32Array(2**k);
     for(const row of ts){
       let idx=0,b=0;for(const x of xs){idx=idx*f.q+row[x];b=2*b+(row[x]&1)}
       assert(seen[idx]===0,"Vandermonde injectivity");seen[idx]++;bits[b]++;counts.independence_tuples++;
     }
     for(const v of bits){assert(v===(f.q/2)**k,"independent output bits");counts.independence_bit_cells++}
   }
 }
 const f=field(2);
 for(const k of [2,4]){
   const ts=tables(f,k);let pair=1;for(let i=1;i<k;i+=2)pair*=i;
   for(let A=1;A<16;A++)for(let C=0;C<16;C++){
     let xs=[];for(let x=0;x<4;x++)if(A>>x&1)xs.push(x);
     let moment=0;for(const row of ts){let z=0;for(const x of xs)z+=((row[x]&1)^((C>>x)&1))?-1:1;moment+=z**k}
     assert(moment<=ts.length*pair*xs.length**(k/2),"moment bound");counts.moments++;
   }
 }
 for(const d of [2,4]){
   const f=field(d);
   for(const [x,y] of combos(f.q,2))for(let bwidth=1;bwidth<=d;bwidth++){
     const q=2**bwidth,mask=q-1,cells=new Uint32Array(q*q);
     for(let a=0;a<f.q;a++)for(let b=0;b<f.q;b++)cells[((f.mul(a,x)^b)&mask)*q+((f.mul(a,y)^b)&mask)]++;
     for(const v of cells){assert(v===(f.q/q)**2,"pairwise sampled projection");counts.sampler_cells++}
   }
 }
 for(let R=1;R<=3;R++){
   const m=2**R,all=(1<<m)-1,L=R+1;
   for(let A=0;A<=all;A++){
     let d=0;for(let i=0;i<m;i++)d+=(A>>i)&1;
     let tr=[];for(let s=0;s<m;s++){let mask=0;for(let j=0;j<m;j++)if(A>>j&1)mask|=1<<(j^s);tr.push(mask)}
     let states=new Set([0]);for(let i=0;i<L;i++){let next=new Set();for(const x of states)for(const y of tr)next.add(x|y);states=next}
     const yes=states.has(all);counts.shift_sets++;
     if(d*L<m){assert(!yes,"union-size impossibility");counts.shift_gap_assertions++}
     if(m*(m-d)**L<m**L){assert(yes,"probabilistic shift-cover existence");counts.shift_gap_assertions++}
   }
 }
 let seed=0x523a44bd;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 function bsort(records){
   let A=records.slice(),len=1;while(len<A.length)len*=2;
   while(A.length<len)A.push({key:1e6+A.length,addr:-1,val:0});
   for(let k=2;k<=len;k*=2)for(let j=k/2;j>0;j/=2)for(let i=0;i<len;i++){
     let a=i^j;if(a<=i)continue;let asc=(i&k)===0;
     if((asc&&A[i].key>A[a].key)||(!asc&&A[i].key<A[a].key))[A[i],A[a]]=[A[a],A[i]];
   }
   return A;
 }
 function validate(g,x,out,w){
   const n=x.length,S=g.length,prod=x.slice(),req=[];
   for(let j=0;j<S;j++){
     const [a,b,op]=g[j];if(a<0||a>=n+j||b<0||b>=n+j||op<0||op>15)return false;
     const v=(w>>(3*j))&1,u=(w>>(3*j+1))&1,z=(w>>(3*j+2))&1;
     if(z!==((op>>(2*v+u))&1))return false;
     prod.push(z);req.push({key:2*a+1,addr:a,val:v},{key:2*b+1,addr:b,val:u});
   }
   if(out<0||out>=prod.length)return false;
   req.push({key:2*out+1,addr:out,val:(w>>(3*S))&1});
   const sorted=bsort(prod.map((v,i)=>({key:2*i,addr:i,val:v})).concat(req));
   for(let i=1;i<sorted.length;i++)if(sorted[i].addr>=0&&sorted[i].addr===sorted[i-1].addr&&sorted[i].val!==sorted[i-1].val)return false;
   return true;
 }
 for(let j=0;j<256;j++){
   const g=[[rnd(2),rnd(2),rnd(16)],[rnd(3),rnd(3),rnd(16)]],out=rnd(4);
   for(let z=0;z<4;z++){
     const x=[z&1,z>>1],ref=x.slice();
     for(const [a,b,op] of g)ref.push((op>>(2*ref[a]+ref[b]))&1);
     let seen=0;for(let w=0;w<128;w++){if(validate(g,x,out,w)){seen++;assert(((w>>6)&1)===ref[out],"checked output equals true output")}counts.gate_witnesses++}
     assert(seen===1,"unique correct evaluation witness");counts.gate_unique_evals++;
     for(const bad of [[-1,0,1],[2,0,1],[0,0,16]]){assert(!validate([bad,g[1]],x,out,0),"invalid circuit rejected");counts.malformed_gate_checks++}
   }
 }
 for(let trial=0;trial<128;trial++){
   const a=[],map=new Map();let cm=0,scans=0;
   for(let j=0;j<256;j++){
     cm+=1+a.length;const addr=rnd(127),op=rnd(3),v=rnd(256);let idx=-1;
     for(let i=0;i<a.length;i++){scans++;if(a[i][0]===addr){idx=i;break}}
     if(op===0){assert((idx<0?0:a[idx][1])===(map.get(addr)??0),"RAM read")}
     else if(op===1){if(idx<0)a.push([addr,v]);else a[idx][1]=v;map.set(addr,v)}
     else {if(idx>=0)a.splice(idx,1);map.delete(addr)}
     assert(a.length===map.size&&a.every(([k,v])=>map.get(k)===v),"sparse memory agrees");counts.ram_steps++;
   }
   assert(scans<=cm,"charged lookup bound");counts.ram_cost_checks++;
 }
 return counts;
}
console.log(JSON.stringify(check(),null,2));
