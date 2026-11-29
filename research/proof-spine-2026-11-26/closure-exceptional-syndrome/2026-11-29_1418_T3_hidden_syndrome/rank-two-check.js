function rankTwoClassification(){
 let seed=0x546363;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const check=(x,s)=>{if(!x)throw Error(s)},par=n=>{let p=0;while(n){p^=1;n&=n-1}return p};
 function basis(v,n){let B=Array(n).fill(0);for(let r of v){for(let i=0;i<n;i++)if(r>>i&1){if(B[i])r^=B[i];else{B[i]=r;break}}}return B.filter(Boolean)}
 const stats={systems:0,combinations:0,accepted:0,commonLine:0,threeSpace:0,nonmembers:0,exactCountChecks:0,affineFiberChecks:0};
 for(let c=0;c<600;c++){
  let n=3+(rnd()%5),N=1<<n,m=2+(rnd()%6),typ=c%3,planes=[],Q=[],all=[],w=1+(rnd()%(N-1));let abc=basis([w,...Array.from({length:30},()=>rnd()%N)],n).slice(0,3);
  // choose independent basis from basis routine, valid even if rank <3; deterministic fallback
  if(abc.length<3)abc=[1,2,4];
  for(let j=0;j<m;j++){
   let a,b;
   if(typ===0){a=w;do{b=1+((rnd()>>>4)%(N-1))}while(a===b)}
   else if(typ===1){let v=Array.from({length:7},(_,i)=>abc.reduce((x,p,k)=>x^(((i+1)>>k&1)?p:0),0));a=v[(rnd()>>>8)%7];do{b=v[(rnd()>>>12)%7]}while(a===b)}
   else{a=1+((rnd()>>>5)%(N-1));do{b=1+((rnd()>>>9)%(N-1))}while(a===b)}
   let l=(rnd()>>>5)&(N-1),d=(rnd()>>>10)&1;Q.push(x=>(par(a&x)&par(b&x))^par(l&x)^d);planes.push([a,b,a^b]);all.push(a,b)
  }
  let common=planes[0].filter(x=>planes.every(p=>p.includes(x))),span=basis(all,n),guards=common.length?[common[0]]:span.length<=3?span.slice(0,2):null;
  let max=0, polar=Q.map(q=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:(q(0)^q(1<<i)^q(1<<j)^q((1<<i)|(1<<j)))<<j).reduce((a,b)=>a|b,0)));
  for(let a=1;a<1<<m;a++){let v=Array(n).fill(0);for(let j=0;j<m;j++)if(a>>j&1)for(let k=0;k<n;k++)v[k]^=polar[j][k];max=Math.max(max,basis(v,n).length);stats.combinations++}
  check(Boolean(guards)===(max<=2),"rank two classification");
  if(guards){stats.accepted++;stats[common.length?"commonLine":"threeSpace"]++;
   // independently prove all guards' fibers affine via polar tests of kernel differences
   let ker=[];for(let x=0;x<N;x++)if(guards.every(g=>!par(g&x)))ker.push(x);
   let B=basis(ker,n);for(let q of Q)for(let u of B)for(let v of B){check(!(q(u^v)^q(u)^q(v)^q(0)),"guard polar");stats.affineFiberChecks++}
   let total=0,actual=0;
   for(let x=0;x<N;x++)if(Q.every(q=>!q(x)))actual++;
   for(let t=0;t<1<<guards.length;t++){
    let a=-1;for(let x=0;x<N;x++){let v=guards.reduce((p,g,k)=>p|(par(g&x)<<k),0);if(v===t){a=x;break}}
    check(a>=0,"surjective guards");let k=B.length,rows=Q.map(q=>B.reduce((p,v,i)=>p|((q(a)^q(a^v))<<i),q(a)<<k));
    let R=basis(rows,k+1),inconsistent=R.some(r=>r===(1<<k));if(!inconsistent)total+=2**(k-R.length)
   }
   check(total===actual,"guarded exact count");stats.exactCountChecks++;
  }else stats.nonmembers++;
  stats.systems++;
 }
 return stats;
}
console.log(JSON.stringify(rankTwoClassification(),null,2));
