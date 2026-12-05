// CBF-1/2/3 exact finite controls; node this file. No SAT runtime or physical CM benchmark.
function checker(){
 let seed=0x18da9f21;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)},assert=(x,m)=>{if(!x)throw Error(m)},shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 let counts={randomCapacityFixtures:0,capacitySlots:0,capacityPairs:0,annihilatorStates:0,fullRankStates:0,projectionChecks:0,interpolationCases:0,interpolationQueries:0,restorationChecks:0};
 for(let k=0;k<300;k++){
   let B=1+rnd(4),M=1+rnd(5),s=rnd(3),delta=rnd(M+1),V=2**B,X=2**(M-delta),Z=2**(M+s),T=1+rnd(12);
   let hit=Array.from({length:V},()=>new Uint8Array(X));let total=0;
   for(let t=0;t<T;t++){
     let D=Array.from({length:Z},()=>rnd(V+1));let here=0;
     for(let v=0;v<V;v++){let dest=shuffle(Array.from({length:Z},(_,i)=>i)).slice(0,X);for(let x=0;x<X;x++){counts.capacityPairs++;if(D[dest[x]]===v){here++;if(!hit[v][x]){hit[v][x]=1;total++}}}}
     assert(here<=Z,"single slot");assert(total<=(t+1)*Z,"union count");counts.capacitySlots++;
   }
   counts.randomCapacityFixtures++;
 }
 const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&16)a^=19}return c};
 const inv=a=>{for(let b=1;b<16;b++)if(mul(a,b)===1)return b;throw Error("inverse")};
 const rank=rows=>{rows=rows.slice();let r=0;for(let bit=0;bit<4;bit++){let j=rows.findIndex((x,i)=>i>=r&&(x&(1<<bit)));if(j<0)continue;[rows[r],rows[j]]=[rows[j],rows[r]];for(let i=0;i<rows.length;i++)if(i!==r&&(rows[i]&(1<<bit)))rows[i]^=rows[r];r++}return r};
 const row=x=>Array.from({length:4},(_,i)=>(mul(x,1<<i)&1)<<i).reduce((a,b)=>a|b,0);
 for(let B=1;B<=4;B++){
   let full=0;for(let u=0;u<16**B;u++){
     let x=Array.from({length:B},(_,i)=>(u>>(4*i))&15),r=rank(x.map(row)),kern=[];
     for(let l=1;l<16;l++)if(x.every(z=>(mul(l,z)&1)===0))kern.push(l);
     assert(kern.length===2**(4-r)-1,"kernel count");counts.annihilatorStates++;
     if(!kern.length){full++;counts.fullRankStates++}else{let l=kern[0];for(let j=0;j<B;j++){let v=(u>>(j%4))&1,y=mul(l,x[j])^v;assert((y&1)===v,"projection");assert(mul(inv(l),y^v)===x[j],"restore");counts.projectionChecks++;}}
   }
   let exact=B<4?0:[0,1,2,3].reduce((a,j)=>a*(2**B-2**j),1);
   assert(full===exact,"full rank count");
 }
 for(let k=0;k<180;k++){
   let B=1+rnd(5),V=2**B,tab=Array.from({length:V},()=>rnd(2)),v=rnd(V),x=Array.from({length:B},()=>rnd(16)),acc=0;
   const P=z=>{let out=0;for(let a=0;a<V;a++)if(tab[a]){let w=1;for(let i=0;i<B;i++)w=mul(w,((a>>i)&1)?z[i]:1^z[i]);out^=w}return out};
   for(let l=1;l<16;l++){let z=x.map((a,i)=>mul(l,a)^((v>>i)&1));acc^=P(z);counts.interpolationQueries++;for(let i=0;i<B;i++){assert(mul(inv(l),z[i]^((v>>i)&1))===x[i],"interpolation restore");counts.restorationChecks++}}
   assert(acc===tab[v],"interpolation sum");counts.interpolationCases++;
 }
 let basis=[1,2,4,8],x=[0,0,0,0];for(let i=0;i<4;i++){x[i]^=basis[i];assert(rank(x.map(row))===i+1,"rank growth")}
 return counts;
}
console.log(JSON.stringify(checker(),null,2));
