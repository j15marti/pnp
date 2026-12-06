'use strict';
// M49-SRD finite identity controls; no experiment simulates P=NP.
let checks=0; function ok(b){checks++;if(!b)throw Error('assertion '+checks);}
const B=(t,x,y)=>t===0?Math.max(x,y):t===1?Math.min(x,y):(x+y)/2;
let games=0;
for(let t=0;t<3;t++)for(let u=0;u<3;u++)
for(let a of [0,8])for(let b of [0,8])
for(let l1=0;l1<=8;l1++)for(let l2=0;l2<=8;l2++){
  // Node 1 has terminal children a,b; node 2 has node 1 and terminal b.
  const v1=B(t,a,b),v2=B(u,v1,b);
  const c1=Math.min(l1,v1),c2=Math.min(l2,B(u,c1,b));
  const e1=l1-v1,e2=l2-v2;
  const r1=[l1-a,l1-b],r2=[l2-l1+e1,l2-b];
  const dual=(t,x,y)=>t===0?Math.min(x,y):t===1?Math.max(x,y):(x+y)/2;
  ok(e1===dual(t,...r1));ok(e2===dual(u,...r2));
  ok(c1<=v1&&c2<=v2);ok(c1<=l1&&c2<=l2);
  // quarter-unit grid includes all the exact values in these depth-2 games.
  for(let x=0;x<=8;x+=0.5)for(let y=0;y<=8;y+=0.5){
    if(x<=v1&&y<=B(u,x,b)){
      ok(x<=v1&&y<=v2);
      if(x<=l1&&y<=l2)ok(x<=c1&&y<=c2);
    }
  }
  games++;
}
for(let H=2;H<=100;H+=2){let pos=0;for(let j=1;j<=H;j++)pos+=Math.max(0,j%2-(j-1)%2);ok(pos===H/2);ok(H%2===0);}
for(let h=0;h<=1;h++)for(let a0=0;a0<=1;a0++)for(let a1=0;a1<=1;a1++){
 const output=a0?1:a1?0:h;const sound=(!a0||output===0)&&(!a1||output===1);
 ok(sound===(!a0&&!a1)); if(sound)ok(output===h);
}
console.log(JSON.stringify({games,checks,failures:0}));