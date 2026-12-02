// Reproducible with node. All arithmetic exact in tested range.
function transform(v,A){v=v.slice();for(let i=0;i<A;i++)for(let x=0;x<v.length;x++)if(x&(1<<i))v[x]^=v[x^(1<<i)];return v}
function wt(x){let k=0;while(x){x&=x-1;k++}return k}
let checked=0,indicators=0,minimalTerms=0,bankComparisons=0;
for(let A=1;A<=4;A++){const M=1<<A;for(let mask=1;mask<(1<<M);mask++){let c=Array.from({length:M},(_,i)=>(mask>>>i)&1);let v=transform(c,A);let s=c.reduce((x,y)=>x+y,0);let d=Math.floor(Math.log2(s));let r=Math.min(...v.flatMap((z,a)=>z?[A-wt(a)]:[]));if(r>d)throw Error("hitting");
let term=c.map((z,i)=>z?i:-1).filter(i=>i>=0).sort((a,b)=>wt(a)-wt(b)||a-b)[0];if(v[term]!==1)throw Error("min term");minimalTerms++;checked++}
for(let a=0;a<M;a++){let v=Array.from({length:M},(_,i)=>+(i===a));let s=transform(v,A).reduce((x,y)=>x+y,0);if(s!==2**(A-wt(a)))throw Error("indicator");indicators++}}
// Direct coverage versus the quantified implication, all 3x3 binary relations and all banks.
for(let mask=0;mask<512;mask++){let h=(u,a)=>(mask>>>(3*u+a))&1;for(let bank=0;bank<8;bank++){let direct=true,violation=false;for(let u=0;u<3;u++){let hit=false,nonzero=false;for(let a=0;a<3;a++){if(h(u,a))nonzero=true;if((bank&(1<<a))&&h(u,a))hit=true}if(nonzero&&!hit)direct=false;for(let a=0;a<3;a++)if(h(u,a)&&!hit)violation=true}if(direct===violation)throw Error("coverage");bankComparisons++}}
console.log({checked,indicators,minimalTerms,bankComparisons,discrepancies:0});
