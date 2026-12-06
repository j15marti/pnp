"use strict";
function main(){
 const assert=(c,m)=>{if(!c)throw Error(m)};
 const bit=(x,i)=>(x>>i)&1;
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const weight=x=>{let p=0;while(x){p++;x&=x-1}return p};
 const quad=(x,h,off=0)=>{let v=0;for(let i=0;i<h;i++)v^=bit(x,off+2*i)&bit(x,off+2*i+1);return v};
 let seed=197120;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const stats={flats:0,surjectivityChecks:0,sharpCounterexamples:0,games:0,candidateControls:0,refuterTransfers:0,reverseTransfers:0};
 function flatFromRows(n,rows,rhs){let S=[];for(let x=0;x<1<<n;x++)if(rows.every((r,i)=>parity(r&x)===bit(rhs,i)))S.push(x);return S}
 for(let h=1;h<=3;h++){
  const n=4*h;
  // independent quadratic blocks; at most h-1 equations.
  for(let k=0;k<h;k++)for(let trial=0;trial<100;trial++){
   let rows=Array.from({length:k},()=>rand()&((1<<n)-1)),x0=rand()&((1<<n)-1),rhs=rows.reduce((v,r,i)=>v|(parity(r&x0)<<i),0);
   let S=flatFromRows(n,rows,rhs);stats.flats++;
   let seen=new Set(S.map(x=>quad(x,h)+2*quad(x,h,2*h)));assert(seen.size===4,"surjectivity");
   for(let target=0;target<4;target++){
    let x=S[0];
    for(let j=0;j<2;j++){
     const local=((1<<(2*h))-1)<<(2*h*j);
     const y=S.find(y=>((x^y)&~local)===0&&quad(y,h,2*h*j)===bit(target,j));
     assert(y!==undefined,"local lift");x=y;
    }
    assert(quad(x,h)+2*quad(x,h,2*h)===target,"lift");stats.surjectivityChecks++;
   }
  }
  const rows=Array.from({length:h},(_,i)=>1<<(2*i));const S=flatFromRows(n,rows,0);
  assert(S.every(x=>quad(x,h)===0),"sharp threshold");stats.sharpCounterexamples++;
 }
 // Small direct refuter transfer experiment: w=n_universal=1, J=1, h=4.
 // Total challenge 12 bits: block Q uses bits 0..7; fallback q bits 8,9; baseline bits 10,11.
 // Enumerate all 16 two-bit games and seeded <=1-AND candidates.
 const N=12, H=4,J=1,lim=1<<N;
 function phi(F,c,z){return bit(F,c+2*z)}
 function check(F,x,o){let s=o[0],c=o[1],k=o[2],d=o[3];return d===(bit(x,10)&bit(x,11))&&(s?k===quad(x,J,8):phi(F,c,quad(x,H))===1)}
 function af(mask,x,g=0){return parity(mask&x)^((mask>>N)&1)^(((mask>>(N+1))&1)&g)}
 for(let F=0;F<16;F++){
  stats.games++;const win=[0,1].find(c=>phi(F,c,0)&&phi(F,c,1));
  if(win!==undefined){for(let x=0;x<lim;x++)assert(check(F,x,[0,win,0,bit(x,10)&bit(x,11)]),"yes witness");continue}
  for(let i=0;i<100;i++){
   let A=rand()&((1<<(N+1))-1),B=rand()&((1<<(N+1))-1),out=Array.from({length:4},()=>rand()&((1<<(N+2))-1));
   // Deliberately include candidate s=1 to exercise fallback branch.
   if(i%3===0)out[0]=1<<N;
   const evalC=x=>out.map(m=>af(m,x,af(A,x)&af(B,x)));
   let leaf=Array.from({length:lim},(_,x)=>x).filter(x=>af(A,x)===af(A,0));
   const z0=leaf.find(x=>evalC(x)[0]===0);
   let bad;
   if(z0!==undefined){const c=evalC(z0)[1],z=[0,1].find(z=>!phi(F,c,z));
     bad=leaf.find(x=>evalC(x)[0]===0&&evalC(x)[1]===c&&quad(x,H)===z);
   }else bad=leaf.find(x=>!check(F,x,evalC(x)));
   assert(bad!==undefined&&!check(F,bad,evalC(bad)),"refuter transfer");stats.refuterTransfers++;stats.candidateControls++;
  }
  for(let c=0;c<2;c++){
   let C=x=>[0,c,0,bit(x,10)&bit(x,11)],bad=Array.from({length:lim},(_,x)=>x).find(x=>!check(F,x,C(x)));
   assert(bad!==undefined&&phi(F,c,quad(bad,H))===0,"reverse");stats.reverseTransfers++;
  }
 }
 return stats;
}
console.log(JSON.stringify(main(),null,2));
