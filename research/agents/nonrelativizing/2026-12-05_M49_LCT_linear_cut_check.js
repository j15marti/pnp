function runChecks(){
 const counts={toeplitz:0,rawDictionary:0,mleDictionary:0,traceRanks:0,windowCuts:0,entropy:0,largeReply:0};
 function ok(x,k){if(!x)throw Error(k);counts[k]++}
 function span(vs){let s=[0n];for(const v of vs)if(!s.includes(v))s=s.concat(s.map(x=>x^v));return s}
 function rank(vs){const b=new Map();for(let v of vs){while(v){let h=v.toString(2).length-1;if(b.has(h))v^=b.get(h);else{b.set(h,v);break}}}return b.size}
 function at(n,s,b){let a=0n;for(let j=0;j<n;j++){let z=0n;for(let i=0;i<n;i++)z^=((b>>BigInt(i))&1n)*((s>>BigInt(i-j+n-1))&1n);a|=z<<BigInt(j)}return a}
 function dual(n,s,v){let mask=(1n<<BigInt(n))-1n,b=v>>BigInt(n);return (v&mask)===at(n,s,b)}
 for(let n=1;n<=5;n++)for(let b=1;b<2**n;b++){const c=Array(2**n).fill(0);for(let s=0;s<2**(2*n-1);s++)c[Number(at(n,BigInt(s),BigInt(b)))]++;for(const x of c)ok(x===2**(n-1),"toeplitz")}
 for(let n=2;n<=5;n++){
  let raw=[];for(let v=1;v<2**(2*n);v++){let b=v.toString(2).replace(/0/g,"").length;if(b<=2)raw.push(BigInt(v))}
  for(const v of raw){let hits=0;for(let s=0;s<2**(2*n-1);s++)if(dual(n,BigInt(s),v))hits++;ok(hits===(v>>BigInt(n)?2**(n-1):0),"rawDictionary")}
 }
 function mul4(a,b){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&4)a^=7}return z}
 // MLE of full padded input. X is the first 2n positions; the other half is public.
 for(let n of [2,4,8]){
  let m=Math.log2(4*n);let seen=new Map();
  for(let j=0;j<4**m;j++){
   let z=j,co=[1];for(let i=0;i<m;i++){let a=z&3;z>>=2;co=co.map(c=>mul4(c,1^a)).concat(co.map(c=>mul4(c,a)))}
   let lo=0n,hi=0n;for(let i=0;i<2*n;i++){if(co[i]&1)lo|=1n<<BigInt(i);if(co[i]&2)hi|=1n<<BigInt(i)}
   for(let v of [lo,hi,lo^hi])if(v)seen.set(String(v),v)
  }
  // Verify uniformity of a sampled set of dictionary vectors (exact enumeration of seeds).
  const vs=[...seen.values()].slice(0,128);
  for(let v of vs){let hits=0;for(let s=0;s<2**(2*n-1);s++)if(dual(n,BigInt(s),v))hits++;ok(hits===(v>>BigInt(n)?2**(n-1):0),"mleDictionary")}
 }
 let rng=1234567;function rnd(m){rng=(Math.imul(1664525,rng)+1013904223)>>>0;return (rng>>>8)%m}
 function restrict(n,s,v){let b=v>>BigInt(n),mask=(1n<<BigInt(n))-1n;return (v&mask)^at(n,s,b)}
 for(let tr=0;tr<120;tr++){
  let n=3+rnd(4),s=BigInt(rnd(2**(2*n-1))),checks=[],events=[],states=[],current=0n;
  // Scan source bits through branch-only prefix, optionally add independent control outcomes.
  for(let i=0;i<rnd(n+1);i++){let v=1n<<BigInt(rnd(n));states.push([]);events.push({query:[v],test:[v]});checks.push(v)}
  // Fixed parity-check scans; one register, all syndrome checks are zero on C.
  for(let i=0;i<n;i++){
   const v=at(n,s,1n<<BigInt(i))|(1n<<BigInt(n+i));current=0n;
   for(let j=0;j<2*n;j++)if((v>>BigInt(j))&1n){const bit=1n<<BigInt(j);states.push(current?[current]:[]);events.push({query:[bit],test:[]});current^=bit}
   states.push([current]);events.push({query:[],test:[current]});checks.push(current);current=0n;
  }
  let rr=rank(checks.map(v=>restrict(n,s,v))),H=rank(checks);ok(H===n+rr,"traceRanks");
  let d=2*n+1;for(let v=1;v<2**(2*n);v++)if(dual(n,s,BigInt(v)))d=Math.min(d,v.toString(2).replace(/0/g,"").length);
  const b=d-1,T=events.length,cm=states.reduce((a,x)=>a+x.length,0);
  if(b>0){
   for(let off=0;off<b;off++){
    let starts=[0];for(let j=off||b;j<T;j+=b)starts.push(j);
    let sum=0,ls=[];
    for(let z=0;z<starts.length;z++){let a=starts[z],end=starts[z+1]??T,es=events.slice(a,end),W=es.flatMap(e=>e.query),L=es.flatMap(e=>e.test);let base=states[a];ok(rank([...base,...W,...L])===rank([...base,...W]),"windowCuts");ok(rank(L)<=base.length+rank(L.map(v=>restrict(n,s,v))),"windowCuts");sum+=base.length+rr;ls.push(...L)}
    ok(rank(ls)===H&&sum>=n,"windowCuts");
   }
   ok(cm+(T+b)*rr>=b*n,"windowCuts");
  }
  let freq=new Map();for(let u=0;u<2**n;u++){
   let x=BigInt(u), key=checks.map(v=>{let y=restrict(n,s,v)&x,z=0;while(y){z^=1;y&=y-1n}return z}).join("");freq.set(key,(freq.get(key)||0)+1)
  }
  ok(freq.size===2**rr&&[...freq.values()].every(x=>x===2**(n-rr)),"entropy")
 }
 // For GF(4) with degree 2, a single large-field univariate-index MLE on two bits is injective.
 const alpha=2, inv=3; // inverse of 1+alpha=3 is 2; alpha/(1+alpha)=3
 const point=mul4(alpha,2);
 const vals=[];for(let x=0;x<4;x++)vals.push(mul4(x&1,1^point)^mul4((x>>1)&1,point))
 ok(new Set(vals).size===4,"largeReply");
 return counts;
}
console.log(JSON.stringify(runChecks(), null, 2));
