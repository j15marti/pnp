const run=function(){
 const assert=(p,m)=>{if(!p)throw Error(m||"assert")};
 const bit=i=>1n<<BigInt(i), pop=x=>{let z=0;while(x){x&=x-1n;z++}return z};
 const low=x=>x&-x, cmp=(a,b)=>a<b?-1:a>b?1:0;
 function strict(F,n){let p=Array(n).fill(0),q=p.slice(),seen=new Set;for(let r of F){assert(r.length===3&&new Set(r.map(Math.abs)).size===3);let k=r.slice().sort((a,b)=>a-b).join();assert(!seen.has(k));seen.add(k);for(let l of r){assert(Math.abs(l)<=n&&l!==0);(l>0?p:q)[Math.abs(l)-1]++}}assert(p.every((z,i)=>z===2&&q[i]===2));}
 function model(F,n,guard={}){
  let m=F.length,cols=Array(n).fill(0n),b=0n,g=0n;
  for(let [v,z] of Object.entries(guard))if(z)g|=bit(Number(v)-1);
  for(let i=0;i<m;i++){let c=1;for(let l of F[i]){let j=Math.abs(l)-1;c^=Number(l<0);if(Object.hasOwn(guard,j+1))c^=guard[j+1];else cols[j]^=bit(i)}if(c)b|=bit(i)}
  let map=new Map,ker=[];
  for(let j=0;j<n;j++)if(!Object.hasOwn(guard,j+1)){let x=cols[j],w=bit(j);while(x&&map.has(low(x))){let [v,u]=map.get(low(x));x^=v;w^=u}if(x)map.set(low(x),[x,w]);else ker.push(w)}
  const piv=[...map.entries()].sort((a,b)=>cmp(a[0],b[0]));
  function reduce(x){let w=0n;for(let [p,[v,u]] of piv)if(x&p){x^=v;w^=u}return [x,w]}
  return {F,n,m,b,g,ker,rank:piv.length,reduce,H:Array.from({length:m},(_,i)=>reduce(bit(i))[0]),h:reduce(b)[0]};
 }
 let stats={rightRecords:0,leftRecords:0,matchedSupports:0,projectionWords:0,bruteWords:0,rawComparisons:0,jointComparisons:0,capComparisons:0};
 function* subsets(H,k,start=0,key=0n,mask=0n,first=-1,last=-1){
  if(k===0){yield {key,mask,first,last};return}
  for(let i=start;i<=H.length-k;i++)yield* subsets(H,k-1,i+1,key^H[i],mask|bit(i),first<0?i:first,i);
 }
 const cap=(x,K)=>K===null||x<K?x:K;
 function collision(M,t,K=null,visit=null){
  if(t<0||t>M.m||t%2)return 0n;
  if(t===0){if(M.h)return 0n;if(visit){visit(0n);stats.matchedSupports++}return cap(1n<<BigInt(M.ker.length),K)}
  let a=t/2,bank=new Map;
  for(let R of subsets(M.H,a)){stats.rightRecords++;let arr=bank.get(R.key);if(!arr){arr=[];bank.set(R.key,arr)}arr.push(R)}
  // Each bucket is in lexicographic combination order, hence nondecreasing first index.
  let sum=0n,mult=1n<<BigInt(M.ker.length);
  for(let L of subsets(M.H,a)){stats.leftRecords++;let arr=bank.get(M.h^L.key);if(!arr)continue;
   let lo=0,hi=arr.length;while(lo<hi){let mid=(lo+hi)>>1;if(arr[mid].first<=L.last)lo=mid+1;else hi=mid}
   if(visit)for(let i=lo;i<arr.length;i++){visit(L.mask|arr[i].mask);stats.matchedSupports++}
   sum+=BigInt(arr.length-lo)*mult;if(K!==null&&sum>=K&&!visit)return K;
  }return cap(sum,K)
 }
 function joint(M,t){
  let hist=Array(t+1).fill(0n);
  collision(M,t,null,S=>{
   let [z,w]=M.reduce(M.b^S);assert(z===0n,"bad support");let x=w^M.g;
   let rows=[];for(let i=0;i<M.m;i++)if(S&bit(i))rows.push(M.F[i]);
   function project(x,signed){let z=0n;for(let j=0;j<rows.length;j++)for(let k=0;k<2;k++){let l=rows[j][k],v=Number(!!(x&bit(Math.abs(l)-1)))^(signed?Number(l<0):0);if(v)z|=bit(2*j+k)}return z}
   let base=project(x,true),map=new Map;
   for(let u of M.ker){let y=project(u,false);while(y&&map.has(low(y)))y^=map.get(low(y));if(y)map.set(low(y),y)}
   let vs=[...map.values()],mult=1n<<BigInt(M.ker.length-vs.length);
   function walk(i,y){if(i<vs.length){walk(i+1,y);walk(i+1,y^vs[i]);return}stats.projectionWords++;let e=0;for(let j=0;j<t;j++)if(((y>>BigInt(2*j))&3n)===0n)e++;hist[e]+=mult}
   walk(0,base);
  });
  return hist
 }
 function brute(F,n,guard){let ans=Array.from({length:F.length+1},(_,i)=>Array(i+1).fill(0n));for(let x=0;x<2**n;x++){if(!Object.entries(guard).every(([v,z])=>((x>>(Number(v)-1))&1)===z))continue;stats.bruteWords++;let t=0,e=0;for(let r of F){let s=r.reduce((a,l)=>a+(((x>>(Math.abs(l)-1))&1)^Number(l<0)),0);t+=Number(s%2===0);e+=Number(s===0)}ans[t][e]++}return ans}
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 let H=[];[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].forEach((l,i)=>H.push(...S(l,4+3*i,5+3*i,6+3*i)));
 let V=H.map(r=>r.slice());V[0][0]*=-1;V[10][0]*=-1;
 let V2=H.map(r=>r.slice());V2[1][0]*=-1;V2[6][0]*=-1;
 let tiny=[[1,2,3],[1,-2,-3],[-1,2,-3],[-1,-2,3]];
 function ring(b,odd){let F=[];for(let i=0;i<b;i++){let g=3*i+1,a=3*i+2,c=3*i+3,aa=3*((i+1)%b)+2,cc=aa+1;let r=odd&&i===0?-a:a;F.push([g,r,-aa],[g,-r,aa],[-g,c,-cc],[-g,-c,cc])}return F}
 const binom=(n,k)=>{if(k<0||k>n)return 0n;let z=1n;for(let j=1;j<=k;j++)z=z*BigInt(n-j+1)/BigInt(j);return z};
 let controls=[];
 for(let [name,F,n] of [["tiny",tiny,3],["BKS-H",H,15],["BKS-V",V,15],["BKS-V2",V2,15],["ring4",ring(4,false),12],["ring4-odd",ring(4,true),12]]){
  strict(F,n);
  for(let guard of [{},{1:0},{1:1,2:0},{1:0,3:1,4:0}].filter(g=>Object.keys(g).every(v=>+v<=n))){
   let M=model(F,n,guard),ref=brute(F,n,guard);
   for(let t=0;t<=Math.min(6,F.length);t++){
    let a=ref[t].reduce((a,b)=>a+b,0n),got=collision(M,t);assert(a===got,"raw "+name+" "+t);stats.rawComparisons++;
    let j=joint(M,t);assert(j.every((x,i)=>x===ref[t][i]),"joint "+name+" "+t);stats.jointComparisons+=j.length;
    for(let K of [1n,7n,BigInt(n*n)]){assert(collision(M,t,K)===cap(a,K));stats.capComparisons++}
   }
   controls.push({name,n,guard,rank:M.rank,nullity:M.ker.length,ordinarySAT:ref.reduce((s,row)=>s+row[0],0n).toString(),rawLow:ref.slice(0,7).map(a=>a.reduce((s,z)=>s+z,0n).toString()),jointLowSAT:ref.slice(0,7).map(a=>a[0].toString())});
  }
 }
 let growth=[];
 for(let b of [4,8,16,32,64,128]){
  for(let odd of [false,true]){
   let F=ring(b,odd),n=3*b;strict(F,n);let M=model(F,n);let out=[];
   // root parity condition: |selected pair words| mod2 = (b+odd) mod2.
   for(let t of [0,2,4]){
    let expected=((t/2)%2===((b+Number(odd))%2))?binom(2*b,t/2)*(1n<<BigInt(b+1)):0n;
    let v=collision(M,t);assert(v===expected,"ring analytic "+b+" "+t);stats.rawComparisons++;out.push(v.toString());
   }
   growth.push({b,n,odd,rank:M.rank,nullity:M.ker.length,raw_t0_t2_t4:out});
  }
 }
 return {status:"PASS",stats,controls,growth,scope:"Root and guarded low-syndrome cells only; exact joint histogram per matching support via affine projection, not a universal polynomial joint algorithm. No physical CM."};
};
console.log(JSON.stringify(run(),null,2));
