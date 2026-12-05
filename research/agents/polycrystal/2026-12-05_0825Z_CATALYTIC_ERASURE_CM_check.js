function main(){
let seed=17331,rankChecks=0,fiberChecks=0,boundChecks=0,partitionChecks=0;
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const wt=x=>{let k=0;while(x){x&=x-1;k++;}return k;};
const parity=x=>wt(x)%2;
const span=rows=>{let a=[0];for(const r of rows)a=a.concat(a.map(v=>v^r));return [...new Set(a)];};
for(let trial=0;trial<160;trial++){
 const n=3+rand(4),d=1+rand(n),U=1<<n,full=U-1,rows=[];
 while(rows.length<d){const r=1+rand(full);if(!span(rows).includes(r))rows.push(r);}
 const code=span(rows),e=Array(n+1).fill(0);
 for(let R=0;R<U;R++){const q=wt(R),v=Math.log2(code.filter(x=>(x&~R)===0).length);e[q]=Math.max(e[q],v);}
 for(let q=1;q<=n;q++)e[q]=Math.max(e[q],e[q-1]);
 for(let R=0;R<U;R++)for(let J=1;J<(1<<d);J++){
   const rr=rows.filter((_,j)=>J>>j&1),rank=Math.log2(span(rr.map(r=>r&~R)).length);
   if(rank<rr.length-e[wt(R)])throw Error("rank");rankChecks++;
 }
 for(let rep=0;rep<12;rep++){
   const R=rand(U),pin=rand(U)&R,J=1+rand((1<<d)-1),rr=rows.filter((_,j)=>J>>j&1);
   const freq=new Map();for(let x=0;x<U;x++)if((x&R)===pin){let v=rr.reduce((a,r,j)=>a|(parity(r&x)<<j),0);freq.set(v,(freq.get(v)||0)+1);}
   const rank=Math.log2(span(rr.map(r=>r&~R)).length);
   if(freq.size!==2**rank||[...freq.values()].some(v=>v!==2**(n-wt(R)-rank)))throw Error("fiber");fiberChecks++;
 }
 const C=2,D=1<<C,q=rand(n+1),maxs=2,K=D*(2**(maxs+1)-1),maps=[];
 for(let x=0;x<U;x++){let zs=[];while(zs.length<D){let z=rand(K);if(!zs.includes(z))zs.push(z);}maps.push(zs);}
 // Fixed-state adaptive continuation: select q distinct addresses based on transcript,
 // then a subset and guessed bits; z's length is encoded by its stratum.
 const count=Array.from({length:maxs+1},()=>Array(d+1).fill(0));
 for(let x=0;x<U;x++)for(let u=0;u<D;u++){
   const z=maps[x][u];let s=0;while(z>=D*(2**(s+1)-1))s++;
   let R=0,h=z+1;for(let j=0;j<q;j++){let a=h%n;while(R>>a&1)a=(a+1)%n;R|=1<<a;h=(Math.imul(h,33)+((x>>a)&1)+a)>>>0;}
   let k=0;for(let i=0;i<d;i++){let idx=(h+i)%d,guess=(h>>i)&1;if(guess!==parity(rows[idx]&x))break;k++;}
   for(let i=1;i<=k;i++)count[s][i]++;
 }
 for(let s=0;s<=maxs;s++)for(let k=1;k<=d;k++){if(count[s][k]/(U*D)>2**(s+e[q]-k)+1e-12)throw Error("boundary");boundChecks++;}
}
for(let T=1;T<=64;T++)for(let q=1;q<=20;q++){let hit=Array(T).fill(0);for(let r=0;r<q;r++)for(let t=r;t<T;t+=q)hit[t]++;if(hit.some(x=>x!==1))throw Error("partition");partitionChecks++;}
return {rankChecks,fiberChecks,boundChecks,partitionChecks,failures:0};
}
console.log(JSON.stringify(main()));
