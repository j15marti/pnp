const crypto=require('crypto');
function phaseTest(sha){
const assert=(v,m)=>{if(!v)throw Error(m)};const rows=[];let phaseComparisons=0;
for(const g of [1,2,4,8,16,32,64,128]){
 const n=6*g,F=[];for(let i=0;i<n;i++)F.push([-(i+1),(i^1)+1,(i+2)%n+1]);for(let j=0;j<g;j++)F.push([-6*j-1,-6*j-3,-6*j-5],[-6*j-2,-6*j-4,-6*j-6]);
 const counts=new Map();for(const C of F){assert(new Set(C.map(Math.abs)).size===3,"proper");for(const l of C)counts.set(l,(counts.get(l)||0)+1)}assert(counts.size===2*n&&[...counts.values()].every(x=>x===2)&&new Set(F.map(C=>C.slice().sort((a,b)=>a-b).join(","))).size===F.length,"strict");
 const ev=x=>{const v=F.map(C=>C.filter(l=>x[Math.abs(l)-1]===+(l>0)).length);return [v.filter(a=>a===0).length,v.filter(a=>a%2===0).length,v.slice(n).map(a=>+(a%2===0))]};
 const test=z=>{const x=Array(n).fill(0);for(let j=0;j<g;j++)if(z[j])x[6*j]=x[6*j+1]=1;let [e,t,p]=ev(x);assert(!e&&p.every((a,i)=>a===z[i>>1]),"energy and private parity rows");phaseComparisons++;return t};
 for(let k=0;k<2**Math.min(g,8);k++){let z=Array.from({length:g},(_,j)=>j<8?(k>>j)&1:0);test(z)}
 for(let j=0;j<g;j++){let z=Array(g).fill(0);z[j]=1;assert(test(z)>0,"singleton nonzero syndrome")}
 const txt=`p cnf ${n} ${F.length}\n`+F.map(C=>C.join(" ")+" 0\n").join("");rows.push({n,m:F.length,N:8*txt.length,sha256:sha(txt),cycles:g,bankSize:(1n<<BigInt(g)).toString(),phaseSyndromeRank:g,bankAtRawZero:1})
}
return {phaseComparisons,rows}
}
console.log(JSON.stringify(phaseTest(s=>crypto.createHash('sha256').update(s).digest('hex')),null,2));
