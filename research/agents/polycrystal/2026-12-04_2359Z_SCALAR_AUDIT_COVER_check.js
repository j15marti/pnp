// Scalar audit cover checks. Run: node <file>
"use strict";
function check(b){if(!b)throw Error("assertion");}
const fault=(x,m)=>{for(let j=0;j<m;j++)if(((x>>(2*j))&3)===3)return 1;return 0;};
const stats={subspaces:0,cosets:0,zeroFlats:0,degreeChecks:0,greedyBoxes:[],randomCircuits:0,leafChecks:0,nativeAssignments:0,nativeProjections:0};
for(let m=1;m<=3;m++){
 const n=2*m,M=1<<n, key=a=>a.join(",");
 const spaces=[[0]],seen=new Set(["0"]);
 for(let p=0;p<spaces.length;p++){
  const L=spaces[p], lset=new Set(L);
  for(let v=1;v<M;v++)if(!lset.has(v)){
   const Q=L.concat(L.map(x=>x^v)).sort((a,b)=>a-b),k=key(Q);
   if(!seen.has(k)){seen.add(k);spaces.push(Q);}
  }
 }
 let max=0;
 for(const L of spaces){
  stats.subspaces++; const done=new Set();
  for(let a=0;a<M;a++)if(!done.has(a)){
   const A=L.map(v=>a^v);A.forEach(v=>done.add(v));stats.cosets++;
   if(A.every(v=>!fault(v,m))){stats.zeroFlats++;check(A.length<=(1<<m));max=Math.max(max,A.length);}
  }
 }
 check(max===(1<<m));
}
for(let m=1;m<=8;m++){
 const n=2*m,M=1<<n,a=Uint8Array.from({length:M},(_,x)=>fault(x,m));
 for(let j=0;j<n;j++)for(let x=0;x<M;x++)if(x&(1<<j))a[x]^=a[x^(1<<j)];
 check(a[M-1]===1); stats.degreeChecks++;
}
for(let m=1;m<=6;m++){
 const M=3**m, digits=Array.from({length:M},(_,x)=>Array.from({length:m},(_,j)=>Math.floor(x/3**j)%3));
 const boxes=digits.map(b=>digits.map((x,i)=>x.every((z,j)=>z!==b[j])?i:-1).filter(i=>i>=0));
 let remain=new Set(Array.from({length:M},(_,i)=>i)),count=0;
 while(remain.size){
  let best=null,bscore=0; for(const box of boxes){let s=box.filter(x=>remain.has(x)).length;if(s>bscore){bscore=s;best=box;}}
  check(best&&bscore>0);best.forEach(x=>remain.delete(x));count++;
 }
 check(count*(2**m)>=M);check(count<=Math.ceil((3/2)**m*(Math.log(M)+1)));
 stats.greedyBoxes.push([m,count]);
}
// Random arbitrary-depth XOR-AND circuits. Split on one affine input to each AND.
let seed=173919;function rnd(k){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%k;}
for(let t=0;t<400;t++){
 const n=1+rnd(6),M=1<<n,g=rnd(6), masks=[];
 for(let j=0;j<g;j++)masks.push([rnd(1<<(n+1+j)),rnd(1<<(n+1+j))]);
 const out=rnd(1<<(n+1+g)), parity=x=>{let p=0;while(x){p^=1;x&=x-1;}return p;};
 let V=Array.from({length:M},(_,x)=>x|(1<<n)), leaves=[Array.from({length:M},(_,x)=>x)];
 for(let j=0;j<g;j++){
  const [a,b]=masks[j], next=[];
  for(const A of leaves){let l=[[],[]];for(const x of A){const u=parity(V[x]&a),v=parity(V[x]&b);l[u].push(x);V[x]|=(u&v)<<(n+1+j);}for(const p of l)if(p.length)next.push(p);}
  leaves=next;
 }
 check(leaves.length<=2**g);
 for(const L of leaves){const Z=L.filter(x=>!parity(V[x]&out));if(!Z.length)continue;const set=new Set(Z),a=Z[0];for(const u of Z)for(const v of Z)check(set.has(u^v^a));stats.leafChecks++;}
 stats.randomCircuits++;
}
// Native height-3 construction, p at index 0, rails 1..2m, private opposite rails next.
for(let m=1;m<=2;m++){
 let n=1+4*m,projections=new Set();
 for(let a=0;a<3**n;a++){
  const v=Array.from({length:n},(_,i)=>1+Math.floor(a/3**i)%3),p=v[0];stats.nativeAssignments++;
  let ok=true;
  for(let i=1;i<=2*m;i++){let x=v[i],d=v[2*m+i];ok&&=(p>x||p>d)&&(p<x||p<d);}
  for(let j=0;j<m;j++)ok&&=(p>v[1+2*j]||p>v[2+2*j]);
  if(ok){check(p===2);let x=0;for(let i=1;i<=2*m;i++){check(v[i]===1||v[i]===3);x|=(v[i]===3?1:0)<<(i-1);}check(!fault(x,m));projections.add(x);}
 }
 for(let x=0;x<(1<<(2*m));x++){check(projections.has(x)===!fault(x,m));stats.nativeProjections++;}
}

console.log(JSON.stringify(stats,null,2));
