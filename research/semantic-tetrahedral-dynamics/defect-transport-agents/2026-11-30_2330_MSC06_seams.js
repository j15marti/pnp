function auditSeams(){
let s=6302026;const rand=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s>>>8)%n};
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
const rank=A=>{let B=[];for(let x of A){for(const y of B)x=Math.min(x,x^y);if(x){B.push(x);B.sort((a,b)=>b-a)}}return B.length};
const residues=Array.from({length:3},(_,r)=>Array.from({length:16},(_,b)=>b).filter(b=>pc(b)%3===r));
let masks=0,dependent=0;for(let r=0;r<3;r++){const W=residues[r];for(let m=1;m<1<<W.length;m++){const S=W.filter((_,i)=>(m>>i)&1),d=rank(S.slice(1).map(b=>b^S[0]))<S.length-1;let pairs=S.filter(b=>b<(15^b)&&S.includes(15^b)).length;if(d!== (r===2&&pairs>=2))throw Error("dependence classification");masks++;dependent+=d}}
const setsum=(A,B)=>new Set(A.flatMap(a=>B.map(b=>a^b)));let trials=0,no=0,yes=0;
for(let t=0;t<1000;t++){const W=residues[2].filter(()=>rand(3)!==0);if(!W.length)continue;const T={};for(const b of W){const a=rand(4),u=rand(4),v=rand(4);T[b]=rand(2)?[a]:[...new Set([a,a^u,a^v,a^u^v])]}
let common=new Set([0,1,2,3]);for(const b of W){const c=15^b;if(b<c&&T[c]){let A=setsum(T[b],T[c]);common=new Set([...common].filter(x=>A.has(x)))}}
let actual=false;for(let m=0;m<1024;m++){const val=b=>{let a=m&3;for(let i=0;i<4;i++)if((b>>i)&1)a^=(m>>(2*(i+1)))&3;return a};if(W.every(b=>T[b].includes(val(b)))){actual=true;break}}
if(actual!==!!common.size)throw Error("pair sum criterion");trials++;if(actual)yes++;else no++}
return {residueSizes:residues.map(x=>x.length),masks,dependent,trials,yes,no}
}
console.log(JSON.stringify(auditSeams(),null,2));
