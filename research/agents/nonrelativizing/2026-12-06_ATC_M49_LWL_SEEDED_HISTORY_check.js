// ATC-M49-LWL finite seeded-history support controls. Node >=18.
let checks=0,masks=0,branch3maps=0,supportCases=0;
const ok=x=>{checks++;if(!x)throw Error("control failure")};
for(const T of [2,4])for(const A of [2,4]){
 const U=T*A;
 for(let mask=0;mask<(1<<U);mask++){
  let invalid=0,pairs=0;
  for(let t=0;t<T;t++){let v=0;for(let j=0;j<A;j++)v+=(mask>>(t*A+j))&1;invalid+=A-v;pairs+=v*(v-1)}
  ok(invalid*A+pairs>=T*A);masks++;
 }
}
const U=4;let opts=Array.from({length:U},(_,u)=>[-1,...Array.from({length:U},(_,v)=>v===u?-1:Math.min(u,v)*U+Math.max(u,v)).filter(v=>v!==-1)]);
for(let i=0;i<4**4;i++){let m=i,ct={};for(let u=0;u<U;u++){let b=opts[u][m%4];m=Math.floor(m/4);if(b>=0)ct[b]=(ct[b]??0)+1}ok(Object.values(ct).every(x=>x<=2));branch3maps++}
for(const T of [2,3,4])for(let H=1;H<=5;H++){
 let probs=[];for(let i=0;i<(T+1)**H;i++){let k=i,mass=1,non=0;for(let j=0;j<H;j++){let b=k%(T+1);k=Math.floor(k/(T+1));mass*=b?1/(4*T):3/4;non+=+(b!==0)}probs.push({mass,non})}
 let c=.25;let bad=probs.filter(x=>x.non<c*H/2).reduce((s,x)=>s+x.mass,0);ok(bad<=Math.exp(-c*H/8)+1e-10);let sorted=probs.sort((a,b)=>b.mass-a.mass);
 for(let h=0;h<=Math.min(6,Math.floor(Math.log2(sorted.length)));h++){let s=sorted.slice(0,2**h).reduce((s,x)=>s+x.mass,0);ok(s<=bad+2**h*(2/T)**(c*H/2)+1e-10);supportCases++}
}
console.log(JSON.stringify({checks,masks,branch3maps,supportCases}));
