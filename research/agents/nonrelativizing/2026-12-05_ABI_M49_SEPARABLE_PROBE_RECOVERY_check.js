"use strict";
function checker(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const mod={1:3,2:7,3:11,4:19,5:37,6:67,7:131,8:283};
 function mul(x,y,d){let z=0,D=1<<d;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&D)x^=mod[d]}return z}
 let seed=0xabcde;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 let masks=0,orth=0,protocols=0,nontrivial=0,games=0,temporal=0;
 for(let d=1;d<=5;d++){
  let D=1<<d;for(let x=1;x<D;x++){let seen=new Set;for(let y=0;y<D;y++)seen.add(mul(x,y,d));assert(seen.size===D,"field");orth++}
  let P=Array.from({length:D},(_,u)=>Array.from({length:D},(_,v)=>mul(u,v,d)));
  let H=Array.from({length:D},(_,a)=>P.map(row=>row.map(z=>1-2*(mul(a,z,d)&1))));
  for(let i=0;i<(d===1?16:d===2?65536:d===3?250:d===4?100:15);i++){
   let E=Array.from({length:D},(_,u)=>Array.from({length:D},(_,v)=>d<=2?(i>>>(u*D+v))&1:rnd(2)));
   let r=E.map(row=>row.reduce((a,b)=>a+b,0)),c=Array.from({length:D},(_,v)=>E.reduce((a,row)=>a+row[v],0)),M=r.reduce((a,b)=>a+b,0);
   let target=r.reduce((a,b)=>a+b*b,0)+c.reduce((a,b)=>a+b*b,0)-M;
   let total=0;
   for(let a=0;a<D;a++){for(let u=0;u<D;u++){for(let w=0;w<D;w++){let dot=0;for(let v=0;v<D;v++)dot+=E[u][v]*E[w][v]*H[a][u][v]*H[a][w][v];total+=dot*dot;}}}
   assert(total===D*target,"fourth moment");
   assert(target<=2*D*M,"moment ceiling");masks++;
  }
 }
 for(let d=3;d<=7;d++){
  let D=1<<d,P=Array.from({length:D},(_,u)=>Array.from({length:D},(_,v)=>mul(u,v,d)));
  for(let j=0;j<12;j++){
   let s=j%3,t=Math.floor(j/3)%3,Q=j%2?3:2,K=1<<s;
   let state=P.map(row=>row.map(()=>rnd(K)));
   let corr=0,fast=0,err=0;
   // A controller fixes a and state, chooses arbitrary separated measurements;
   // second query depends on the first combined answer. Random lookup tables are a finite test.
   for(let a=0;a<D;a++){
    let controllers=Array.from({length:K},()=>Array.from({length:1+Q},()=>[Array.from({length:D},()=>rnd(Q)),Array.from({length:D},()=>rnd(Q))]));
    let outs=Array.from({length:K},()=>Array.from({length:Q**t},()=>rnd(2)));
    for(let u=0;u<D;u++)for(let v=0;v<D;v++){
      let m=state[u][v],z=0,path=0;
      for(let h=0;h<t;h++){let pair=controllers[m][h===0?0:1+z];z=(pair[0][u]+pair[1][v])%Q;path=path*Q+z}
      let f=mul(a,P[u][v],d)&1,g=outs[m][path];
      corr+=1-2*(f^g);
      if(j===0){let root=0;for(let x=0;x<2;x++){let ok=1;for(let y=0;y<2;y++)ok&=f|(x^y);root|=ok}assert(root===f,"game");games++;}
      // Simulated slow paths: stop if challenge and state satisfy a public rule.
      if((a+m)%3!==0){fast++;err+=f^g}
    }
   }
   let bound=2**((1+3*s-d)/4)*Q**t;
   assert(Math.abs(corr)/D**3<=bound+1e-12,"protocol");
   assert((fast-2*err)/D**3<=bound+1e-12,"truncated protocol");
   protocols++;temporal++;if(bound<1)nontrivial++;
  }
 }
 return {masks,orth,protocols,nontrivial,games,temporal};
}
console.log(JSON.stringify(checker()));
