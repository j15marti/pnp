'use strict';
function check(){
 let seed=20261205; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const rank=(m,d)=>{let r=0,a=Array.from({length:d},(_,i)=>(m>>(i*d))&((1<<d)-1));for(let j=0;j<d;j++){let k=a.findIndex((v,i)=>i>=r&&(v>>j&1));if(k<0)continue;[a[r],a[k]]=[a[k],a[r]];for(let i=r+1;i<d;i++)if(a[i]>>j&1)a[i]^=a[r];r++}return r};
 const fieldMul=(a,b,d)=>{let r=0,p=d===2?7:11;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a>>d)a^=p}return r};
 const matrix=(a,d)=>{let m=0;for(let j=0;j<d;j++){let v=fieldMul(a,1<<j,d);for(let i=0;i<d;i++)m|=((v>>i)&1)<<(i*d+j)}return m};
 let counts={codeRanks:0,overlapChecks:0,stateChecks:0,globalChecks:0,certificateChecks:0,lossySyndromes:0,exactCacheChecks:0};
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 for(const d of [2,3]){
  const N=d*d, nx=1<<N, nc=1<<d, code=Array.from({length:nc},(_,a)=>matrix(a,d)), ranks=Array.from({length:nx},(_,i)=>rank(i,d)), rank1=ranks.map((r,i)=>r===1?i:-1).filter(i=>i>=0);
  for(let i=1;i<nc;i++){assert(ranks[code[i]]===d,"code rank");counts.codeRanks++}
  for(const k of [0,1]){
   let L=0; for(let v=0;v<nx;v++){let l=code.filter(u=>ranks[u^v]<=k).length;L=Math.max(L,l);if(2*k<d)assert(l<=1,"overlap");counts.overlapChecks++}
   for(const [C,s,loss] of [[1,0,false],[1,1,false],[2,2,false],[1,0,true],[1,2,true],[1,d,false]]){
    let B=loss?2:1, nu=1<<C, ns=1<<(C+s);
    for(let rep=0;rep<5;rep++){
     let buckets=Array.from({length:ns},()=>new Int32Array(nx));
     for(let x=0;x<nx;x++){
      let ids=Array.from({length:ns},(_,i)=>i);
      if(rep===0&&s===d&&!loss){let y=0;for(let j=0;j<d;j++)y|=parity(x&code[1<<j])<<j;for(let u=0;u<nu;u++)buckets[(y<<C)|u][x]++;counts.exactCacheChecks++;continue}
      for(let u=0;u<nu;u++){let i=loss?rand(ns):u+rand(ns-u);if(!loss)[ids[i],ids[u]]=[ids[u],ids[i]];buckets[loss?i:ids[u]][x]++}
     }
     let total=0;
     for(const m of buckets){
      let mass=m.reduce((a,b)=>a+b,0);if(!mass)continue;
      assert(m.every(v=>v<=B),"multiplicity");
      let F=Float64Array.from(m);for(let bit=1;bit<nx;bit*=2)for(let i=0;i<nx;i+=2*bit)for(let j=0;j<bit;j++){let a=F[i+j],b=F[i+j+bit];F[i+j]=a+b;F[i+j+bit]=a-b}
      let corr=0;
      for(const u of code){let v=Math.abs(F[u]);if(k)for(const a of rank1)v=Math.max(v,Math.abs(F[u^a]));corr+=v}
      assert(corr*corr<=nc*L*B*nx*mass,"weighted state Fourier");counts.stateChecks++;total+=corr;
      if(corr===nc*mass)assert(nc*mass<=L*B*nx,"exact bucket");
      const dict=k?rank1.slice(rep,rep+Math.min(3,rank1.length-rep)): [0];let certified=0;
      for(const u of code){let signs=Array.from({length:dict.length},()=>[0,0]);for(let x=0;x<nx;x++)if(m[x])for(let j=0;j<dict.length;j++)signs[j][parity(x&dict[j])]|=1<<parity(x&u);
       for(let x=0;x<nx;x++)if(m[x]&&dict.some((a,j)=>signs[j][parity(x&a)]!==3))certified+=m[x];
      }
      assert(certified<=B*nx*dict.length,"certificate bound");counts.certificateChecks++;
     }
     assert(total*total<=nc*L*B*(1<<s)*nc*nx*nu*nx*nu/nc,"global correlation");counts.globalChecks++;
    }
   }
  }
 }
 const syndrome=u=>((u&1)?1:0)^((u&2)?2:0)^((u&4)?3:0);
 for(let u=0;u<8;u++)for(let y=0;y<4;y++){let diff=syndrome(u)^y;let v=diff?u^(1<<(diff-1)):u;assert(syndrome(v)===y,"lossy syndrome");assert((v^u)===0||[1,2,4].includes(v^u),"lossy radius");counts.lossySyndromes++}
 return counts;
}
console.log(JSON.stringify(check(),null,2));
