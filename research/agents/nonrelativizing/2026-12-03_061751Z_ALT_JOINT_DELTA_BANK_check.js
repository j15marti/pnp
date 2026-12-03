// Run with node. Exhaustive two-bit anchor regression; not an asymptotic benchmark.
function run(){
 const states=[0,1,2,3], pc=x=>(x&1)+((x>>1)&1);
 const h=(a,b)=>pc(a^b);
 const encode=(a,seq)=>{let out=[],p=a;seq.forEach((v,j)=>{for(let bit=0;bit<2;bit++)if(((p^v)>>bit)&1)out.push([bit,j+1,(v>>bit)&1]);p=v;});return out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);};
 const cell=(base,log,j,bit)=>{let v=(base>>bit)&1;for(const [a,t,x] of log)if(a===bit&&t<=j)v=x;return v;};
 const decode=(base,log,j)=>cell(base,log,j,0)+2*cell(base,log,j,1);
 let decoding=0, games=0, controls=0, allocations=0, missing=0;
 const assert=(v,msg)=>{if(!v)throw Error(msg);};
 for(const a of states)for(const b of states)for(const c of states)for(const d of states){
   const log=encode(a,[b,c,d]);
   assert(log.length===h(a,b)+h(b,c)+h(c,d),"churn");
   [a,b,c,d].forEach((v,j)=>{assert(decode(a,log,j)===v,"decode");decoding++;});
 }
 const maps=Array.from({length:256},(_,i)=>states.map(j=>(i>>(2*j))&3));
 const advance=(f,x,n)=>{for(let i=0;i<n;i++)x=f[x];return x;};
 const banks=(a,c)=>{let l=[];for(const b of states)for(const e of states)if(h(a,b)+h(b,e)<=c){const log=encode(a,[b,e]);l.push([decode(a,log,1),decode(a,log,2)]);}return l;};
 // E/NE signed goal. True means E if eq, NE otherwise; existential or universal first.
 function game(f,a,target,n,depth,eq,exist,caps,level){
   if(depth===0){const actual=advance(f,a,n);return eq?actual===target:actual!==target;}
   const bs=banks(a,caps[level]);
   const test=([b,e])=>{
     if(exist) return game(f,a,b,n/2,depth-1,true,false,caps,level+1)&&game(f,b,e,n/2,depth-1,true,false,caps,level+1)&&(eq?e===target:e!==target);
     return game(f,a,b,n/2,depth-1,false,true,caps,level+1)||game(f,b,e,n/2,depth-1,false,true,caps,level+1)||(eq?e===target:e!==target);
   };
   return exist?bs.some(test):bs.every(test);
 }
 for(const f of maps)for(const a of states){
   const x1=f[a],x2=f[x1],x3=f[x2],x4=f[x3];
   const caps=[h(a,x2)+h(x2,x4),Math.max(h(a,x1)+h(x1,x2),h(x2,x3)+h(x3,x4))];
   for(const target of states)for(const eq of [true,false])for(const exist of [true,false]){
      const g=game(f,a,target,4,2,eq,exist,caps,0);
      assert(g===(eq?x4===target:x4!==target),"anchored game");games++;
   }
   for(const target of states)for(const eq of [true,false])for(const exist of [true,false]){
      const g=game(f,a,target,4,2,eq,exist,[0,0],0);
      if(g!==(eq?x4===target:x4!==target))missing++;
      controls++;
   }
 }
 // Integer grid (tenths), use exact integer feasibility for sparse patch ledger.
 for(let r=1;r<=6;r++)for(let tau=0;tau<=60;tau++)for(let delta=0;delta<=15;delta++){
   // z in tenths, b exponent t in tenths. Condition r*z >= tau-z.
   const z=Math.max(delta,Math.ceil(tau/(r+1)));
   const feasible=v=>v>=delta && (r+1)*v>=tau;
   assert(feasible(z)&&(!z||!feasible(z-1)),"allocation");allocations++;
 }
 return {decoding,games,controls,missing,allocations,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
