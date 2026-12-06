function checker(){
 let count=0; const ck=(x,msg)=>{count++;if(!x)throw Error(msg)};
 const tol=1e-10;
 const near=(a,b)=>Math.abs(a-b)<tol;
 function max2(lines){let ts=[0,1];for(let i=0;i<lines.length;i++)for(let j=0;j<i;j++){let [a,b]=lines[i],[c,d]=lines[j];if(!near(b,d)){let t=(c-a)/(b-d);if(t>=0&&t<=1)ts.push(t)}}let best=-Infinity,arg=0;for(let t of ts){let v=Math.min(...lines.map(([a,b])=>a+b*t));if(v>best){best=v;arg=t}}return [best,arg]}
 function game2(M){let [v,t]=max2([[M[0][0],M[1][0]-M[0][0]],[M[0][1],M[1][1]-M[0][1]]]);let [w,s]=max2([[1-M[0][0],M[0][0]-M[0][1]],[1-M[1][0],M[1][0]-M[1][1]]]);ck(near(v,1-w),"minimax 2x2");return [v,t,s]}
 let start=count;
 for(let mask=0;mask<256;mask++)for(let p=1;p<=3;p++){
   let M=Array.from({length:2},(_,v)=>Array.from({length:2},(_,a)=>Array.from({length:2},(_,b)=>(mask>>(4*v+2*a+b))&1)));
   let f=(t,v,b)=>M[v][0][b]*(1-t)+M[v][1][b]*t;
   let val=(t,w)=>w*Math.min(f(t,0,0),f(t,0,1))+(1-w)*Math.min(f(t,1,0),f(t,1,1));
   let w=p/4;
   let lines=[];
   for(let b0=0;b0<2;b0++)for(let b1=0;b1<2;b1++){let a=w*f(0,0,b0)+(1-w)*f(0,1,b1),z=w*f(1,0,b0)+(1-w)*f(1,1,b1);lines.push([a,z-a])}
   let [exact]=max2(lines);
   for(let K=1;K<=8;K++){
     let best=-1;
     for(let k=0;k<=K;k++){let t=k/K;best=Math.max(best,val(t,w));ck(near(val(t,w),Math.min(...lines.map(([a,b])=>a+b*t))),"separable minimum");
       for(let h=0;h<=4;h++)ck(Math.abs(val(t,h/4)-val(t,w))<=Math.abs(h/4-w)+tol,"sampled type distribution TV");}
     ck(best<=exact+tol&&best>=exact-1/(2*K)-tol,"grid list value");
   }
 }
 const local=count-start;start=count;
 for(let n=2;n<=128;n++)for(let k=1;k<=n;k++){let lost=0;let sizes={};for(let u=0;u<n;u++){let lab=Math.floor(u/k);sizes[lab]=(sizes[lab]||0)+1;for(let v of [u,(u+1)%n])if(lab!==Math.floor(v/k))lost++}
 ck(lost===(k===n?0:Math.ceil(n/k)),"cycle cut count");
 ck(Math.max(...Object.values(sizes))<=k,"cycle component cap");
 ck(lost/(2*n)<=1/(2*k)+1/(2*n)+tol,"cycle mass bound");
 }
 const cycles=count-start;start=count;
 let seed=123456789;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 for(let rep=0;rep<256;rep++){
   const G=Array.from({length:4},()=>Array.from({length:2},()=>Array.from({length:2},()=>((rng()>>>16)%17)/16)));
   const E=G.map(game2);
   const root=[[E[0][0],E[1][0]],[E[2][0],E[3][0]]];
   const [value,t,s]=game2(root);
   for(let policy=0;policy<32;policy++){
     let b=policy&1,a=policy&1;let x=0,y=0;
     for(let aa=0;aa<2;aa++){let h=2*aa+b,b2=(policy>>(1+h))&1,ta=E[h][1];x+=(aa?t:1-t)*((1-ta)*G[h][0][b2]+ta*G[h][1][b2])}
     for(let bb=0;bb<2;bb++){let h=2*a+bb,a2=(policy>>(1+h))&1,sb=E[h][2];y+=(bb?s:1-s)*((1-sb)*G[h][a2][0]+sb*G[h][a2][1])}
     ck(x>=value-tol,"public reset max security");ck(y<=value+tol,"public reset min security");
   }
 }
 const reset=count-start;start=count;
 for(let rep=0;rep<512;rep++){
   let P=Array.from({length:4},()=>1+(rng()%20));let Z=P.reduce((a,b)=>a+b,0),ret=P[0]+P[3],loss=(P[1]+P[2])/Z;
   let F=Array.from({length:16},()=>((rng()>>>16)%17)/16);
   let localV=[0,3].map(h=>game2([[F[4*h],F[4*h+1]],[F[4*h+2],F[4*h+3]]])[0]);
   let dec=(P[0]*localV[0]+P[3]*localV[1])/ret;
   let lower=-1,upper=2;
   for(let A=0;A<4;A++)for(let B=0;B<4;B++){
     let full=0,tr=0;for(let u=0;u<2;u++)for(let v=0;v<2;v++){let h=2*u+v, g=F[4*h+2*((A>>u)&1)+((B>>v)&1)];full+=P[h]*g/Z;if(u===v)tr+=P[h]*g/ret}
     ck(Math.abs(full-tr)<=loss+tol,"conditioned law TV");
   }
   // Each component can independently secure its mixed value.
   let eq=[0,3].map(h=>game2([[F[4*h],F[4*h+1]],[F[4*h+2],F[4*h+3]]]));
   for(let b=0;b<4;b++){let v=0;for(let u=0;u<2;u++){let h=3*u,t=eq[u][1],bb=(b>>u)&1;v+=P[h]*((1-t)*F[4*h+bb]+t*F[4*h+2+bb])/ret}lower=Math.max(lower,dec-v)}
   for(let a=0;a<4;a++){let v=0;for(let u=0;u<2;u++){let h=3*u,s=eq[u][2],aa=(a>>u)&1;v+=P[h]*((1-s)*F[4*h+2*aa]+s*F[4*h+2*aa+1])/ret}upper=Math.min(upper,dec-v)}
   ck(lower<=tol&&upper>=-tol,"disconnected component security")
 }
 const components=count-start;start=count;
 function ent(rows,fn){let m=new Map();for(let row of rows){let k=fn(row);m.set(k,(m.get(k)||0)+1)}let h=0;for(let a of m.values()){let p=a/rows.length;h-=p*Math.log2(p)}return h}
 for(let rep=0;rep<2048;rep++){let L=rng()&15,M=(rng()>>>12)&255,V=(rng()>>>8)&255;let rows=[];for(let u=0;u<4;u++)for(let z=0;z<2;z++){let l=(L>>u)&1,m=(M>>(2*u+z))&1,v=(V>>(4*l+2*z+m))&1;rows.push([u,z,l,m,v])}
   let I=ent(rows,r=>r[0])+ent(rows,r=>r[4])-ent(rows,r=>r[0]+4*r[4]);
   let hL=ent(rows,r=>r[2]),hM=ent(rows,r=>r[3]+2*r[2]+4*r[1])-ent(rows,r=>r[2]+2*r[1]);
   ck(I<=hL+hM+tol,"temporal conditional information");
 }
 const cuts=count-start;
 return {total:count,local,cycles,reset,components,cuts};
}
console.log(JSON.stringify(checker()));
