function exactPairs(A,B,w,cap=200000){
 let S=new Set(["0,0"]),peak=1,work=0;
 for(let i=0;i<A.length;i++){let next=new Set();for(const key of S){let [a,b]=key.split(",").map(BigInt);for(const s of [-1n,1n]){work++;next.add(`${a+s*A[i]},${b+s*B[i]}`);if(next.size>cap)return {status:"UNKNOWN",work,peak:Math.max(peak,next.size)}}}S=next;peak=Math.max(peak,S.size)}
 let max=null;for(const key of S){let [a,b]=key.split(",").map(BigInt),v=a< -b?a:-b;if(max===null||v>max)max=v}
 return {status:max<=w?"ADMIT":"REFUSE",maximum:max.toString(),work,peak}
}

function controls(){
 let seed=1733;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 let admit=0,checks=0,work=0,peak=0;
 for(let t=0;t<1200;t++){let k=2+rnd(5),A=[],B=[],w=BigInt(1+rnd(8));for(let i=0;i<k;i++){A.push(BigInt(rnd(13)-6));B.push(BigInt(rnd(13)-6))}let r=exactPairs(A,B,w),m=null;for(let x=0;x<1<<k;x++){let a=0n,b=0n;for(let i=0;i<k;i++){let s=x>>i&1?1n:-1n;a+=s*A[i];b+=s*B[i]}let z=a< -b?a:-b;if(m===null||z>m)m=z;checks++}if(r.maximum!==m.toString()||(r.status==="ADMIT")!==(m<=w))throw Error("DP mismatch");if(r.status==="ADMIT")admit++;work+=r.work;peak=Math.max(peak,r.peak)}
 let growth=[];for(const k of [2,4,8,16,32,64,128,256]){let A=Array(k).fill(4n),B=A.slice(),r=exactPairs(A,B,1n);if(r.status!=="ADMIT"||r.maximum!=="0")throw Error("paired");growth.push({k,...r,SAT_witness_energy:0,UNSAT_minimum:1})}
 return {admit,checks,work,peak,growth}
}
console.log(JSON.stringify(controls(),null,2));
