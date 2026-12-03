'use strict';
function check(){
 let seed=20261203, rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}, ok=(x)=>{if(!x)throw Error("assertion")}, counts={metricTriples:0,zeroTriangles:0,localPinCases:0,binaryControls:0,unsatControls:0,assignmentChecks:0,cliqueControls:0};
 function random3(n){let a=[];while(a.length<3){let x=1+rnd(n);if(!a.some(y=>Math.abs(y)===x))a.push(rnd(2)?x:-x)}return a}
 function witness(n,F){let g=n+1,V=g+F.length,D=Array.from({length:V+1},(_,i)=>Array.from({length:V+1},(_,j)=>i===j?0:2)); function set(a,b,d){let v=Math.abs(a),w=Math.abs(b);D[v][w]=D[w][v]=(a*b>0?d:4-d)} function dist(a,b){let v=D[Math.abs(a)][Math.abs(b)];return a*b>0?v:4-v}
 F.forEach(([a,b,c],i)=>{let u=g+i+1;set(a,u,3);set(b,u,3);set(c,u,1);set(g,u,1)});
 for(let a=1;a<=V;a++)for(let b=a+1;b<=V;b++)for(let c=b+1;c<=V;c++){let x=D[a][b],y=D[a][c],z=D[b][c];ok(x+y>=z&&x+z>=y&&y+z>=x&&x+y+z<=8);counts.metricTriples++}
 F.forEach(([a,b,c],i)=>{let u=g+i+1;for(let [p,q,r] of [[a,b,u],[-u,c,g]]){ok(dist(p,q)+dist(q,r)+dist(p,r)===8);counts.zeroTriangles++}})}
 for(let j=0;j<80;j++){let n=3+rnd(6),m=1+rnd(16);witness(n,Array.from({length:m},()=>random3(n)))}
 // All signed clauses, nonempty pin subsets, and assignments of original and auxiliary bits.
 const nae=(a,b,c)=>+(a===b&&b===c);
 for(let signs=0;signs<8;signs++)for(let pins=1;pins<8;pins++)for(let mask=0;mask<8;mask++){
   let [a,b,c]=[0,1,2].map(i=>((mask>>i)&1)^((signs>>i)&1));
   // Test explicit deterministic auxiliary choice using only a pinned literal or its complement.
   let u;
   if((pins&1)&&a===1 || (pins&2)&&b===1)u=0;
   else if((pins&4)&&c===1)u=1-a;
   else if(pins&4)u=0;
   else if(pins&1)u=1-b;
   else u=1-a;
   let f=+(a===0&&b===0&&c===0);
   ok(nae(a,b,u)+nae(1-u,c,0)===f);
   for(let v=0;v<2;v++)ok(nae(a,b,v)+nae(1-v,c,0)>=f);
   counts.localPinCases++;
 }
 const idx=l=>2*(Math.abs(l)-1)+(l<0?1:0);
 function path(n,F,s,t){let A=Array.from({length:2*n},()=>[]);F.forEach(([a,b],j)=>{let p=idx(a),q=idx(b);A[p^1].push([q,j]);A[q^1].push([p,j])});let Q=[s],P=Array(2*n).fill(null);P[s]=[-1,-1];for(let k=0;k<Q.length;k++){let x=Q[k];for(let [y,j] of A[x])if(P[y]===null){P[y]=[x,j];Q.push(y)}}if(P[t]===null)return null;let out=[];for(let x=t;x!==s;){let [y,j]=P[x];out.push([y,x,j]);x=y}return out.reverse()}
 function binary(n,F){let best=Infinity,pair=null;for(let i=0;i<2*n;i+=2){let P=path(n,F,i,i^1),Q=path(n,F,i^1,i);if(P&&Q){pair=[...P,...Q];break}}
 let m=Array(F.length).fill(0);if(pair){for(let [a,b,j] of pair){let [p,q]=F[j].map(idx);ok((a===(p^1)&&b===q)||(a===(q^1)&&b===p));m[j]++}ok(Math.max(...m)<=4);counts.unsatControls++}
 for(let x=0;x<2**n;x++){let lit=l=>((x>>(Math.abs(l)-1))&1)^(l<0?1:0);let V=F.map(([a,b])=>+(lit(a)===0&&lit(b)===0));let e=V.reduce((a,b)=>a+b,0);best=Math.min(best,e);if(pair)ok(V.reduce((a,b,j)=>a+b*m[j],0)>=1);counts.assignmentChecks++}
 ok((best>0)===!!pair);counts.binaryControls++}
 binary(2,[[1,2],[1,-2],[-1,2],[-1,-2]]);
 for(let j=0;j<300;j++){let n=2+rnd(6),m=1+rnd(25),F=Array.from({length:m},()=>Array.from({length:2},()=>{let v=1+rnd(n);return rnd(7)<3?-v:v}));binary(n,F)}
 let clique=[];
 for(let n=3;n<=12;n++){let P=n*(n-1)/2, best=P;for(let x=0;x<2**n;x++){let k=x.toString(2).replace(/0/g,"").length;best=Math.min(best,P-k*(n-k));counts.assignmentChecks++}ok(best===P-Math.floor(n*n/4));let cap=Array.from({length:n},()=>Array(n).fill(0));let triples=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){cap[i][j]++;cap[i][k]++;cap[j][k]++;triples++}for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)ok(cap[i][j]===n-2);ok(3*triples===P*(n-2));clique.push({n,metricNumerator:P,metricDenominator:3,exact:best});counts.cliqueControls++}
 return {counts,clique}
}
console.log(JSON.stringify(check(),null,2));
