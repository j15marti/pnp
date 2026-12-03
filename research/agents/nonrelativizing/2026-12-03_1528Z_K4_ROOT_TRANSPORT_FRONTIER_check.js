"use strict";
function check(){
 const ok=(b)=>{if(!b)throw Error("assertion failed")};
 const parity=x=>{let p=0;while(x){p^=x&1;x>>>=1}return p};
 let rectangles=0, monochromatic=0, formulaCases=0, assignments=0, cutChecks=0, traces=0;
 for(let m=1;m<=3;m++){
  const D=1<<m;const max=1<<D;
  for(let a=1;a<max;a++)for(let b=1;b<max;b++){
   let n=0,sum=0;
   for(let x=0;x<D;x++)if((a>>x)&1)for(let z=0;z<D;z++)if((b>>z)&1){n++;sum+=1-2*parity(x&z)}
   ok(sum*sum<=D*n);rectangles++;
   if(Math.abs(sum)===n){ok(n<=D);monochromatic++}
  }
  for(let x=0;x<D;x++)for(let z=0;z<D;z++){
   // a=1..m, b=m+1..2m, t=2m+1..3m, c=3m+1..4m+1, d=4m+2..5m+1.
   const c0=3*m+1,C=[[ -c0],[c0+m]];
   for(let i=0;i<m;i++){
    const a=i+1,b=m+i+1,t=2*m+i+1,u=c0+i,v=u+1;
    C.push([-a,-b,t],[a,-t],[b,-t],[-u,-t,-v],[u,t,-v],[u,-t,v],[-u,t,v]);
   }
   for(let i=0;i<m;i++) C.push([((x>>i)&1?1:-1)*(i+1)]);
   for(let i=0;i<m;i++) C.push([4*m+2+i]);
   for(let i=0;i<m;i++) C.push([((z>>i)&1?1:-1)*(m+i+1)]);
   let sat=false;
   for(let a=0;a<(1<<(3*m+1));a++){
    const full=x|(z<<m)|(a<<(2*m));
    const good=C.every(cl=>cl.some(l=>Boolean((full>>(Math.abs(l)-1))&1)===(l>0)));
    sat=sat||good;assignments++;
   }
   ok(sat===Boolean(parity(x&z)));formulaCases++;
  }
 }
 // Trace accounting independent of solver: each jump can cross many corridor cuts.
 let seed=123456789;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let t=0;t<1000;t++){
  const n=20+next()%60,l=2+next()%10,r=n-2-next()%10;
  let pos=next()%n,weighted=0,cm=0,J=0;const costs=Array(n).fill(0);
  for(let j=0;j<50;j++){
   const p=next()%n,e=1+next()%30;
   let cross=0;for(let k=l;k<r;k++)if(Math.min(p,pos)<=k&&k<Math.max(p,pos)){costs[k]+=e;cross++}
   const independent=Math.max(0,Math.min(r,Math.max(p,pos))-Math.max(l,Math.min(p,pos)));
   ok(cross===independent);weighted+=e*independent;cm+=e;J=Math.max(J,Math.abs(p-pos));pos=p;cutChecks++;
  }
  ok(costs.reduce((a,b)=>a+b,0)===weighted);ok(weighted<=J*cm);traces++;
 }
 return {rectangles,monochromatic,formulaCases,assignments,cutChecks,traces,failures:0};
}
console.log(JSON.stringify(check(),null,2));
