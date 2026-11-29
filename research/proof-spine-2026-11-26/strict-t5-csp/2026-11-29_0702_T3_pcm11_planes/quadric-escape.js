function experiment(){
 // A polynomial is a Set of monomial bitmasks (constant=0n). Add via symmetric difference.
 const bit=i=>1n<<BigInt(i), togg=(s,m)=>s.has(m)?s.delete(m):s.add(m);
 const xor=(a,b)=>{let c=new Set(a);for(const m of b)toggl(c,m);return c};const toggl=togg;
 function count(q,n,stats){
  let active=new Set(Array.from({length:n},(_,i)=>bit(i))),p=new Set(q),factor=1n;
  while(true){
   let pair=[...p].find(m=>m&&(m&(m-1n)));if(pair===undefined)break;
   let a=pair&-pair,b=pair^a,L=[],M=[],R=new Set();
   for(const m of p){stats.termVisits++;if(m===pair)continue;if(m&a)L.push(m^a);else if(m&b)M.push(m^b);else togg(R,m)}
   for(const l of L)for(const m of M){stats.productPairs++;togg(R,l|m)} // x_i^2=x_i
   p=R;active.delete(a);active.delete(b);factor*=2n;stats.pivots++;
  }
  if([...p].some(m=>m!==0n))return 0n;
  return (p.has(0n)?-1n:1n)*factor*(1n<<BigInt(active.size))
 }
 function system(qs,n,stats){
  let sum=0n;for(let j=0;j<2**qs.length;j++){let p=new Set();for(let k=0;k<qs.length;k++)if((j>>k)&1)p=xor(p,qs[k]);sum+=count(p,n,stats);stats.characters++}
  if(sum%(1n<<BigInt(qs.length)))throw Error("nonintegral count");return sum>>BigInt(qs.length)
 }
 function evaluate(p,w){let v=0;for(const m of p)if((w&m)===m)v^=1;return v}
 function fix(p,b,v){let out=new Set();for(const m of p){if(m&b){if(v)togg(out,m^b)}else togg(out,m)}return out}
 function witness(q,n,stats){let p=q.map(s=>new Set(s)),w=0n;if(system(p,n,stats)===0n)return null;for(let i=0;i<n;i++){let b=bit(i),a=p.map(s=>fix(s,b,0));if(system(a,n,stats)>0n)p=a;else{p=p.map(s=>fix(s,b,1));w|=b}}
 if(q.some(s=>evaluate(s,w)))throw Error("bad witness");return w.toString()}
 function stats(){return {characters:0,termVisits:0,productPairs:0,pivots:0}}
 let seed=173;const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed};
 let tests=0,sat=0,no=0;for(let n=2;n<=8;n++)for(let j=0;j<30;j++){let q=[];for(let k=0;k<1+(j%4);k++){let s=new Set();if(rng()>>>31)s.add(0n);for(let a=0;a<n;a++){if(rng()>>>31)s.add(bit(a));for(let b=a+1;b<n;b++)if(rng()>>>31)s.add(bit(a)|bit(b))}q.push(s)}
 let ref=0n;for(let w=0n;w<(1n<<BigInt(n));w++)if(q.every(p=>!evaluate(p,w)))ref++;let t=stats(),v=system(q,n,t);if(v!==ref)throw Error("count disagreement");let w=witness(q,n,stats());if((w!==null)!==(ref>0n))throw Error("witness disagreement");tests++;if(ref)sat++;else no++}
 let families=[];for(let n of [4,8,16,32,64,128,256]){let a=new Set([0n]),b=new Set([0n]);for(let i=0;i<n;i+=2){a.add(bit(i)|bit(i+1));b.add(bit(i+1)|bit((i+2)%n))}for(let type of ["two_shifted","contradiction"]){let q=type==="two_shifted"?[a,b]:[a,xor(a,new Set([0n]))];let t=stats(),v=system(q,n,t);let z=stats(),w=witness(q,n,z);if((v>0n)!==(w!==null))throw Error("witness/count");families.push({n,type,count:v.toString(),decision:v?"SAT":"UNSAT",explicitTerms:q.reduce((s,p)=>s+p.size,0),coverFloor:((1n<<BigInt(n/2))-1n).toString(),decisionCounters:t,witnessCounters:z,witness:w})}}
 return {tests,sat,no,families}
}
console.log(JSON.stringify(experiment(),null,2));
