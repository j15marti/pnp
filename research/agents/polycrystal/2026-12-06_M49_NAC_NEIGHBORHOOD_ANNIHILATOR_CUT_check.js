function check(){
const assert=(x,m)=>{if(!x)throw Error(m)};
const wt=x=>{let c=0;while(x){x&=x-1;c++}return c};
const mon=(n,d)=>Array.from({length:1<<n},(_,i)=>i).filter(i=>wt(i)<=d);
const feat=(x,ms)=>ms.reduce((a,m,i)=>a|((x&m)===m?1n<<BigInt(i):0n),0n);
const par=x=>{let c=0;while(x){x&=x-1n;c^=1}return c};
const rank=rows=>{let b=new Map;for(let r of rows){while(r){let p=r.toString(2).length-1;if(b.has(p))r^=b.get(p);else{b.set(p,r);break}}}return b.size};
let cases=0,coeffChecks=0,strategyChecks=0,sampleChecks=0;
for(let n=1;n<=3;n++)for(let d=0;d<=n;d++){
 let ms=mon(n,d),K=ms.length;
 for(let set=1;set<1<<(1<<n);set++){
  let image=Array.from({length:1<<n},(_,i)=>i).filter(i=>set>>i&1);
  for(let e=0;e<=n;e++){
   let ball=Array.from({length:1<<n},(_,i)=>i).filter(i=>image.some(y=>wt(y^i)<=e));
   let rows=ball.map(x=>feat(x,ms)),r=rank(rows),good=0;
   for(let c=1n;c<1n<<BigInt(K);c++){
    if(!rows.some(v=>par(c&v))){
     good++;let j=ms.findIndex((m,i)=>(c>>BigInt(i)&1n)&&!ms.some((u,h)=>u!==m&&(u&m)===u&&(c>>BigInt(h)&1n)));
     assert(j>=0 && par(c&feat(ms[j],ms))===1&&!ball.includes(ms[j]),'remote witness');
    } coeffChecks++;
   }
   assert((good>0)===(r<K),'rank equivalence');
   if(e>=d)assert(r===K,'radius firewall');
   if(r===K){
    let found=[];
    while(found.length<K){
     let c=1n;while(found.some(v=>par(c&v)))c++;
     assert(c<1n<<BigInt(K),'annihilator exists');let y=rows.findLast(v=>par(c&v));
     assert(y!==undefined,'valid response');found.push(y);assert(rank(found)===found.length,'independent');strategyChecks++;
    }
   } cases++;
  }
 }
}
for(let s=1;s<=5;s++)for(let delta=1;delta<=2;delta++)for(let d=1;d<=3;d++){
 let inp=mon(s,delta).filter(x=>x!==0),D=inp.length;if(D>10)continue;
 let ms=mon(D,d),full=Array.from({length:1<<s},(_,z)=>feat(Number(feat(z,inp)),ms));
 let sample=mon(s,Math.min(s,d*delta)).map(z=>feat(Number(feat(z,inp)),ms));
 assert(rank(full)===rank(sample),'low weight sample span');sampleChecks++;
}
for(let n=1;n<=8;n++)for(let d=0;d<=n;d++){let ms=mon(n,d);assert(rank(ms.map(x=>feat(x,ms)))===ms.length,'sparse image full feature span');sampleChecks++}
return {cases,coeffChecks,strategyChecks,sampleChecks,failures:0};
}
console.log(JSON.stringify(check()));
