function experiment(){
 const bit=i=>1n<<BigInt(i),low=x=>x&-x;
 let xorOps=0;
 function basis(v){let b=new Map();for(let x of v){while(x){let k=low(x);if(b.has(k)){x^=b.get(k);xorOps++}else{b.set(k,x);break}}}return [...b].sort((a,b)=>a[0]<b[0]?-1:1)}
 function rem(x,b){for(const [k,v] of b){if(x&k){x^=v;xorOps++}}return x}
 function solve(n,edges,cols,t,cap=65536){
   let A=Array(n).fill(0n),all=(1n<<BigInt(n))-1n;for(const [i,j] of edges){A[i]|=bit(j);A[j]|=bit(i)}
   const allrank=basis(cols).length;
   let maxS=0,maxW=0,maxR=0,attempts=0,visited=0;
   function rec(lo,hi){visited++;let V=0n,inside=[],outside=[],cross=[];for(let i=0;i<n;i++)if(i>=lo&&i<hi){V|=bit(i);inside.push(cols[i])}else outside.push(cols[i]);let O=all^V,b=basis(outside);for(let i=lo;i<hi;i++)cross.push(A[i]&O);
     maxW=Math.max(maxW,basis(inside).length+b.length-allrank);maxR=Math.max(maxR,basis(cross).length);
     let D=new Map();function add(s,f,w){attempts++;if(rem(s^t,b))return;let k=s.toString(16)+":"+f.toString(16);if(!D.has(k))D.set(k,{s,f,w});if(D.size>cap)throw Error("CAP")}
     if(hi-lo===1){add(0n,0n,0n);add(cols[lo],A[lo]&O,bit(lo))}
     else{let mid=(lo+hi)>>1,L=rec(lo,mid),R=rec(mid,hi);for(const a of L.values())for(const c of R.values()){attempts++;if(a.f&c.w)continue;add(a.s^c.s,(a.f|c.f)&O,a.w|c.w)}}
     maxS=Math.max(maxS,D.size);return D
   }
   let r;try{r=rec(0,n)}catch(e){if(String(e).includes("CAP"))return {status:"UNKNOWN",maxS,maxW,maxR,attempts,visited};throw e}
   let v=[...r.values()].find(x=>x.s===t);if(v){let s=0n;for(let i=0;i<n;i++)if(v.w&bit(i))s^=cols[i];if(s!==t||edges.some(([i,j])=>(v.w&bit(i))&&(v.w&bit(j))))throw Error("bad witness")}
   return {status:v?"SAT":"NO",maxS,maxW,maxR,attempts,visited}
 }
 let seed=8731991;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 const output={random:{count:0,sat:0,no:0,unknown:0,discrepancies:0,maxS:0},scaling:[]};
 for(let i=0;i<300;i++){let n=2+rng(11),E=[],cols=Array.from({length:n},()=>BigInt(rng(32))),t=BigInt(rng(32));for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)if(rng(4)===0)E.push([a,b]);let r=solve(n,E,cols,t),yes=false;for(let x=0;x<2**n;x++){if(E.some(([a,b])=>(x>>a&1)&&(x>>b&1)))continue;let s=0n;for(let j=0;j<n;j++)if(x>>j&1)s^=cols[j];if(s===t){yes=true;break}}let q=output.random;q.count++;q[r.status==="SAT"?"sat":r.status==="NO"?"no":"unknown"]++;q.maxS=Math.max(q.maxS,r.maxS);if(r.status!=="UNKNOWN"&&(r.status==="SAT")!==yes)q.discrepancies++}
 for(let k of [4,8,16,32,64]){let n=4*k,E=[],cols=[];for(let i=0;i<k;i++){for(let j=0;j<4;j++){E.push([4*i+j,4*i+(j+1)%4]);cols.push(bit(2*i+(j%2)))}}
 let target=0n;for(let i=0;i<k;i++)target|=bit(2*i);let sat=solve(n,E,cols,target),no=solve(n,E,cols,target|2n);output.scaling.push({k,n,sat,no})}
 output.xorOps=xorOps;return output
}
console.log(JSON.stringify(experiment(),null,2));
