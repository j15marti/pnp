function checker(){
 const out={colex:0,threshold:0,split:0,hamming:0,state:0,entropy:0}; const assert=(x)=>{if(!x)throw Error("assertion "+JSON.stringify(out))};
 const choose2=n=>n*(n-1)/2;
 const count=(k,g)=>{let a=1;while(a<k&&choose2(a+1)<=g)a++;return a===k?2**k:2**a+2**(g-choose2(a))+k-a-1};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};let seed=41297;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 for(let k=2;k<=10;k++)for(let g=0;g<=choose2(k);g++){let edges=[];for(let j=1;j<k;j++)for(let i=0;i<j;i++)edges.push((1<<i)|(1<<j));let n=0;for(let x=0;x<(1<<k);x++){if(edges.slice(g).every(e=>(x&e)!==e))n++}assert(n===count(k,g));out.colex++}
 for(let k=2;k<=128;k++)for(let s=0;s<=k-2;s++){let r=k-s;if(s<2**(r-2)){assert(3*2**(r-2)+s<2**r);assert(count(k,choose2(r)-1)<2**r);out.threshold++}}
 for(let k=2;k<=9;k++)for(let s=0;s<=k;s++)for(let x=0;x<2**k;x++){let g=0;for(let j=1;j<k;j++)for(let i=0;i<j;i++){let xi=x>>i&1,xj=x>>j&1;let val=i<s?((x>>i&1)?xj:0):(xi&xj);if(i>=s)g++;assert(val===(xi&xj))}assert(g===choose2(k-s));out.split++}
 for(let r=2;r<=4;r++){let k=2**r-1;let centers=new Set();for(let x=0;x<2**k;x++){let syn=0;for(let i=0;i<k;i++)if(x>>i&1)syn^=i+1;let c=syn?x^(1<<(syn-1)):x;centers.add(c);assert(pop(c^x)<=1);for(let j=1;j<k;j++)for(let i=0;i<j;i++){let ci=c>>i&1,cj=c>>j&1,xi=x>>i&1,xj=x>>j&1;assert(((ci&xj)^(cj&xi)^(ci&cj))===(xi&xj))}out.hamming++}assert(centers.size===2**(k-r))}
 for(let trial=0;trial<700;trial++){let k=2+rng(5),C=rng(4),s=rng(4),e=rng(C+1),U=2**C,Z=U*2**s;let B=0;for(let u=0;u<U;u++)if(pop(u)<=e)B++;
 let H=[];for(let x=0;x<2**k;x++)if(rng(4)!==0)H.push(x);if(!H.length)H=[0];let pi=H.length/2**k;
 let gs=[],centers=[],q=Array(Z).fill(0),mass=Array(Z).fill(0),edges=[];for(let j=1;j<k;j++)for(let i=0;i<j;i++)edges.push((1<<i)|(1<<j));
 for(let z=0;z<Z;z++){gs.push(rng(choose2(k)+1));centers.push(rng(2**k))}
 for(let x of H){let final=Array.from({length:Z},()=>rng(U));for(let u=0;u<U;u++){let z=rng(Z);mass[z]++;if(pop(final[z]^u)<=e&&edges.slice(gs[z]).every(m=>((x^centers[z])&m)!==m))q[z]++}}
 let total=H.length*U,t=q.reduce((a,b)=>a+b,0)/total,Eg=mass.reduce((a,b,z)=>a+b*gs[z],0)/total;
 for(let z=0;z<Z;z++){assert(q[z]<=B*count(k,gs[z]));out.state++}
 if(t){let rhs=t*(Math.log2(pi*t/B))+q.reduce((a,b,z)=>a+b/total*Math.log2(2**k/count(k,gs[z])),0);assert(s+1e-9>=rhs);assert(s+Math.sqrt(2*t*Eg)+1e-9>=t*(k-1-Math.log2(k+1)+Math.log2(pi*t/B)));out.entropy++}
 }
 return out;
}
console.log(checker());
