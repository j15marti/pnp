"use strict";
function check(){
 const eq=(a,b,msg)=>{if(a!==b)throw Error(msg+":"+a+"!="+b)};
 const rng=(()=>{let s=328;return n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s%n}})();
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const rows=(q,n)=>{let a=Array(n).fill(0);for(const [i,j] of q){if(i!==j&&i>=0&&j>=0){a[i]^=1<<j;a[j]^=1<<i}}return a};
 const rank=(a,n)=>{a=a.slice();let r=0;for(let j=0;j<n;j++){let k=a.findIndex((v,i)=>i>=r&&(v>>j&1));if(k<0)continue;[a[r],a[k]]=[a[k],a[r]];for(let i=r+1;i<a.length;i++)if(a[i]>>j&1)a[i]^=a[r];r++}return r};
 const val=(q,x)=>q.reduce((v,[i,j])=>v^((i<0?1:x>>i&1)&(j<0?1:x>>j&1)),0);
 const combine=(qs,a)=>{let s=new Set();qs.forEach((q,i)=>{if(a>>i&1)for(const t of q){let k=t.join(",");if(s.has(k))s.delete(k);else s.add(k)}});return [...s].map(k=>k.split(",").map(Number))};
 const span=(b)=>{let W=[0];for(const a of b)W.push(...W.map(x=>x^a));return W};
 // Exact sparse signed dyadic comparator. BigInt only in independent reference.
 const signSparse=(terms)=>{terms=terms.slice().sort((a,b)=>b[0]-a[0]);let c=0,sticky=false,prev=terms[0]?.[0]??0;for(const [e,s] of terms){const d=prev-e;if(d){if(d>53){sticky||=c!==0;c=c<0?-1:0}else{const b=2**d;const v=Math.floor(c/b);sticky||=c!==v*b;c=v}}c+=s;prev=e}return c<0?-1:c>0||sticky?1:0};
 let systems=0,admitted=0,rankTests=0,dyadicTests=0,rankGapSat=0,rankGapUnsat=0;
 function verify(qs,n){const r=qs.length,all=Array.from({length:1<<r},(_,a)=>combine(qs,a)),ranks=all.map(q=>rank(rows(q,n),n));const b=[];let W=[0];for(;;){let a=ranks.findIndex((v,i)=>!W.includes(i)&&v<2*(r+b.length));if(a<0)break;b.push(a);W=span(b)}const S=Array.from({length:1<<n},(_,x)=>qs.reduce((z,q,i)=>z|(val(q,x)<<i),0));const count=S.filter(x=>x===0).length,low=S.filter(x=>b.every(a=>parity(x&a)===0)).length;eq(count>0,low>0,"rank gap");systems++;if(b.length<r){admitted++;if(count)rankGapSat++;else rankGapUnsat++}const terms=[];for(const a of W){const sum=S.reduce((s,x)=>s+(parity(x&a)?-1:1),0);const mag=2**(n-ranks[a]/2);if(sum!==0&&Math.abs(sum)!==mag)throw Error("bias magnitude");terms.push([ranks[a]/2,Math.sign(sum)]);rankTests++}eq(signSparse(terms),Math.sign(low),"sparse sign")}
 const mon=[[-1,-1],[0,0],[1,1],[2,2],[0,1],[0,2],[1,2]];
 const polys=Array.from({length:128},(_,a)=>mon.filter((_,i)=>a>>i&1));
 for(const a of polys)for(const b of polys)verify([a,b],3);
 for(let k=0;k<400;k++){let n=4+rng(5),r=1+rng(3),m=[[-1,-1]];for(let i=0;i<n;i++){m.push([i,i]);for(let j=i+1;j<n;j++)m.push([i,j])}verify(Array.from({length:r},()=>m.filter(()=>rng(7)<3)),n)}
 // rank-gap proper subspace: high form rank 6, low rank <=2; both SAT/UNSAT
 for(let i=0;i<32;i++){let q=mon.filter((_,j)=>j<2&&(i>>j&1));if(i&4)q.push([0,1]);verify([q,[[2,3],[4,5],[6,7],...(i&8?[[-1,-1]]:[])]],8)}
 for(let k=0;k<10000;k++){const n=1+rng(32),t=Array.from({length:n},()=>[rng(220),rng(3)-1]),max=Math.max(...t.map(x=>x[0]));const ref=t.reduce((v,[e,s])=>v+BigInt(s)*(1n<<BigInt(max-e)),0n);eq(signSparse(t),ref<0n?-1:ref>0n?1:0,"dyadic comparator");dyadicTests++}
 return {systems,admitted,rankGapSat,rankGapUnsat,rankTests,dyadicTests,discrepancies:0}
}
console.log(JSON.stringify(check(),null,2));
