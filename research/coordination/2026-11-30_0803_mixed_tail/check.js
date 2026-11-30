function verify(){
const assert=(b)=>{if(!b)throw Error("assertion")};
const F=[[1,-3,4],[2,-4,5],[2,3,-5],[3,4,5],[-3,-4,-5],[1,-6,7],[-2,-7,8],[-2,6,-8],[6,7,8],[-6,-7,-8],[-1,-10,11],[9,-11,12],[9,10,-12],[10,11,12],[-10,-11,-12],[-1,-13,14],[-9,-14,15],[-9,13,-15],[13,14,15],[-13,-14,-15]];
const evalF=(F,x)=>{let e=0,t=0,s=0;for(const c of F){const j=c.reduce((a,l)=>a+Number(((x>>(Math.abs(l)-1))&1)===Number(l>0)),0);e+=Number(j===0);t+=Number(j%2===0);s+=Number(j===1||j===2)}return [e,t,s]};
const split=F.map(c=>c.slice());split[2][1]=16;split[4][0]=-16;
const complement=split.map(c=>c.map(l=>-l));let local=Array.from({length:4},()=>({min:Infinity,count:0,sat:0}));let checks=0;
for(let x=0;x<65536;x++){const [e,t,s]=evalF(split,x);const [ee,tt,ss]=evalF(complement,x);assert(s===ss);const b=2*((x>>2)&1)+((x>>15)&1),v=local[b];if(e<v.min){v.min=e;v.count=1}else if(e===v.min)v.count++;v.sat+=Number(e===0);checks++}
assert(JSON.stringify(local.map(x=>x.sat))==="[0,96,0,0]");
const G=F.map((c,j)=>c.map(l=>(j===0&&[3,4].includes(Math.abs(l))||j===4&&[4,5].includes(Math.abs(l))||j===3&&[3,5].includes(Math.abs(l)))?-l:l));
let noMin=Infinity,yes=0;for(let x=0;x<32768;x++){const [e,t,s]=evalF(F,x),[ee,tt,ss]=evalF(G,x);assert(t===tt&&4*e+2*s-t===30&&4*ee+2*ss-tt===30);noMin=Math.min(noMin,e);yes+=Number(ee===0)}assert(noMin===1&&yes===192);
function valid(H,n){let c=Array(2*n+1).fill(0),seen=new Set();for(let row of H){assert(new Set(row.map(Math.abs)).size===3);let k=row.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k));seen.add(k);for(let l of row)c[l+n]++}assert(H.length*3===4*n);for(let i=1;i<=n;i++)assert(c[n+i]===2&&c[n-i]===2)}
let growth=[];for(let g of [2,4,8,16,32,64,128,256]){for(let no of [false,true]){let H=[];for(let j=0;j<g;j++){let m={3:j+1,16:(j+1)%g+1},k=0;for(let i=1;i<=16;i++)if(i!==3&&i!==16)m[i]=g+14*j+(++k);const neg=Boolean(j%2)!==(no&&j===0);for(let row of split)H.push(row.map(l=>m[Math.abs(l)]*(l>0!==neg?1:-1)))}valid(H,15*g);if(no===false)growth.push({n:15*g,expectedSatCount:String(96n**BigInt(g))})}}
return {local,checks,pointwiseSyndromeChecks:32768,noMin,yes,growth};
}
console.log(JSON.stringify(verify(),null,2));
