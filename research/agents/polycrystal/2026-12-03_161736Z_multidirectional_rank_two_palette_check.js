// Rank-two palette folding: independent deterministic checker. Node >=18.
let seed=0x9d39123; function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function parity(x){let b=0;while(x){b^=x&1;x>>>=1}return b}
function val(terms,x){return terms.reduce((s,[m,p,w])=>s+w*(parity(m&x)!==p),0)}
const palette=[1,2,4,3,5,6];let fixtures=0,comparisons=0,walshChecks=0;
for(let i=0;i<300;i++){
 const root=palette.map(m=>[m,rnd(2),1+rnd(9)]);
 const q=1+rnd(6), children=[];
 for(let j=0;j<q;j++){
   let a,b;do{a=palette[rnd(6)];b=palette[rnd(6)]}while(a===b||!palette.includes(a^b));
   const t=[1,2,3,4,5,6].map(m=>[m,rnd(2),1+rnd(9)]);
   const f=Array.from({length:4},(_,s)=>Math.min(val(t,s),val(t,s|4)));
   const w=[0,1,2,3].map(m=>f.reduce((s,v,k)=>s+v*(parity(m&k)?-1:1),0));
   for(let s=0;s<4;s++){if(w.reduce((t,v,k)=>t+v*(parity(s&k)?-1:1),0)!==4*f[s])throw Error('Walsh');walshChecks++;}
   children.push({a,b,t,w});
 }
 let brute=Infinity,folded=Infinity;
 for(let x=0;x<8;x++){
   let z4=4*val(root,x);
   for(const {a,b,w} of children){const s=parity(a&x)+2*parity(b&x);z4+=w.reduce((t,v,k)=>t+v*(parity(s&k)?-1:1),0)}
   let localBest=Infinity;
   for(let z=0;z<(1<<q);z++){
     let e=val(root,x);
     for(let j=0;j<q;j++){const {a,b,t}=children[j];e+=val(t,parity(a&x)+2*parity(b&x)+4*((z>>j)&1))}
     localBest=Math.min(localBest,e);
   }
   if(4*localBest!==z4)throw Error('conditional fold');
   brute=Math.min(brute,localBest);folded=Math.min(folded,z4/4);comparisons++;
 }
 if(brute!==folded)throw Error('optimum');
 fixtures++;
}
let naeChecks=0,eqChecks=0;
for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
 let e=Math.min(...[0,1].map(u=>Number(a===b&&b===u)+Number((1-u)===c&&c===0)));
 if(e!==Number(a===0&&b===0&&c===0))throw Error('NAE source');
 naeChecks++;
 // padded CNF encoding of equality of a,b, with free padding c
 const cs=[[1-a,b,c],[1-a,b,1-c],[a,1-b,c],[a,1-b,1-c]];
 const k=cs.filter(x=>x.every(v=>v===0)).length;
 if(k!==Number(a!==b))throw Error('equality source');eqChecks++;
}
console.log(JSON.stringify({fixtures,comparisons,walshChecks,naeChecks,eqChecks,discrepancies:0}));