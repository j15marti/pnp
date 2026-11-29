// Exhaustive 3-Boolean factor support bitset and signed transport controls.
function controls(){
 let tests=0,maps=0,monotone=0,revival=0,fusedStrict=0;
 function scalar(rows,d){let valid=rows.filter(w=>d.every((x,j)=>x&(1<<((w>>j)&1))));return valid.length?d.map((_,j)=>valid.reduce((z,w)=>z|(1<<((w>>j)&1)),0)):null}
 function packed(rows,d){let masks=d.map(()=>[0n,0n]);rows.forEach((w,i)=>{for(let j=0;j<d.length;j++)masks[j][(w>>j)&1]|=1n<<BigInt(i)});let active=(1n<<BigInt(rows.length))-1n;d.forEach((v,j)=>{if(v!==3)active&=masks[j][v===2?1:0]});return active?masks.map(m=>Number(Boolean(active&m[0]))+2*Number(Boolean(active&m[1]))):null}
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 for(let m=0;m<256;m++){let rows=Array.from({length:8},(_,w)=>w).filter(w=>m>>w&1);for(let i=0;i<27;i++){let d=Array.from({length:3},(_,j)=>1+Math.floor(i/3**j)%3),a=scalar(rows,d),b=packed(rows,d);tests++;if(!eq(a,b))throw Error("packed mismatch");
  for(let j=0;j<rows.length;j++){let q=rows.filter((_,k)=>j!==k),c=packed(q,d);monotone++;if(c&&(!a||c.some((v,j)=>(v&a[j])!==v)))throw Error("monotonicity");if(!c&&a)revival++}
  for(const pi of perms)for(let s=0;s<8;s++){let mapWord=w=>pi.reduce((v,j,k)=>v|((((w>>j)&1)^((s>>k)&1))<<k),0),mapDomain=d=>pi.map((j,k)=>s>>k&1?((d[j]&1)<<1)|((d[j]&2)>>1):d[j]),q=rows.map(mapWord),e=packed(q,mapDomain(d));maps++;if(!eq(e,a?mapDomain(a):null))throw Error("transport")}
 }}
 // On an identical pair scope, two individual arc-consistent relations can
 // have a non-arc-consistent intersection. Enumerate every pair of binary masks.
 for(let a=0;a<16;a++)for(let b=0;b<16;b++){let rows=m=>[0,1,2,3].filter(w=>m>>w&1),x=packed(rows(a),[3,3]),y=packed(rows(b),[3,3]),z=packed(rows(a&b),[3,3]);if(eq(x,[3,3])&&eq(y,[3,3])&&!eq(z,[3,3]))fusedStrict++}
 return {tests,maps,monotone,revival,fusedStrict,scope:"single factor exhaustive controls; not a general network decision test"};
}
module.exports={controls};
