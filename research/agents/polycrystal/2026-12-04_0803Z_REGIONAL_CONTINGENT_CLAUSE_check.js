console.log((function controllerCheck(){
 let seed=0x1234587;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>9)%n}function ok(x,m){if(!x)throw Error(m)}
 let sccCalls=0,branches=0,contexts=0,raw=0,certified=0,maxR=0;
 const lit=(mask,l)=>Boolean((mask>>(Math.abs(l)-1))&1)===(l>0);
 function sat2(n,C){sccCalls++;let d=2*n,g=Array.from({length:d},()=>[]),rg=Array.from({length:d},()=>[]);const ix=l=>2*(Math.abs(l)-1)+(l<0?1:0);function edge(a,b){g[a].push(b);rg[b].push(a)}for(let c of C){if(!c.length)return false;ok(c.length<=2,"not 2CNF");let a=c[0],b=c[c.length-1];edge(ix(-a),ix(b));edge(ix(-b),ix(a))}
 let seen=new Uint8Array(d),ord=[];function dfs(u){if(seen[u])return;seen[u]=1;for(let v of g[u])dfs(v);ord.push(u)}for(let u=0;u<d;u++)dfs(u);let comp=new Int32Array(d);comp.fill(-1);function dfs2(u,k){if(comp[u]>=0)return;comp[u]=k;for(let v of rg[u])dfs2(v,k)}let k=0;for(let i=d-1;i>=0;i--)if(comp[ord[i]]<0)dfs2(ord[i],k++);for(let v=0;v<n;v++)if(comp[2*v]===comp[2*v+1])return false;return true}
 function controller(b,p,C,groups){
   if(!sat2(b,C))return {ans:false,r:0};
   let forced=[],uncertain=[];
   for(let G of groups){let inactive=G.guards; // every disjunction must have a true literal
      if(!sat2(b,[...C,...inactive])){forced.push(G.cl);continue}
      let possible=G.guards.some(g=>sat2(b,[...C,...g.map(l=>[-l])]));
      if(possible)uncertain.push(G);
   }
   let r=uncertain.length;maxR=Math.max(maxR,r);
   if(!sat2(p,forced))return {ans:false,r};
   function dfs(i,P,B){if(i===r){branches++;return sat2(p,P)&&sat2(b,B)}let G=uncertain[i];return dfs(i+1,[...P,G.cl],B)||dfs(i+1,P,[...B,...G.guards])}
   return {ans:dfs(0,forced,C),r}
 }
 function brute(b,p,C,G){for(let a=0;a<2**b;a++){if(!C.every(c=>c.some(l=>lit(a,l))))continue;for(let u=0;u<2**p;u++){raw++;if(G.every(g=>g.guards.every(c=>c.some(l=>lit(a,l)))||g.cl.some(l=>lit(u,l))))return true}}return false}
 function randomClause(n,k){let c=[];for(let i=0;i<k;i++){let l=(1+rnd(n))*(rnd(2)?1:-1);c.push(l)}return c}
 for(let i=0;i<500;i++){let b=2+rnd(5),p=2+rnd(4),C=[],G=[],nc=rnd(7),ng=1+rnd(9);for(let j=0;j<nc;j++)C.push(randomClause(b,1+rnd(2)));for(let j=0;j<ng;j++){let g=[],gc=1+rnd(3);for(let k=0;k<gc;k++)g.push(randomClause(b,rnd(3)));G.push({cl:randomClause(p,1+rnd(2)),guards:g})}let want=brute(b,p,C,G),got=controller(b,p,C,G);ok(want===got.ans,"controller decision");contexts++;if(got.ans)certified++}
 let scale=[];for(let m of [4,8,16,32,64,128]){let C=[],G=[{cl:[1],guards:[[]]},{cl:[-(m+1)],guards:[[]]}];for(let i=0;i<m;i++){let a=2*i+1,b=2*i+2;C.push([a,b],[-a,-b]);G.push({cl:[-(i+1),i+2],guards:[[a],[b]]})}let before=sccCalls;let no=controller(2*m,m+1,C,G);ok(!no.ans&&no.r===0,"forced chain");let after=sccCalls;let yes=controller(2*m,m+1,C.filter((_,i)=>i!==1),G);ok(yes.ans&&yes.r===1,"one uncertain chain");scale.push({m,noCalls:after-before,yesCalls:sccCalls-after})}
 return {contexts,raw,certified,sccCalls,branches,maxR,scale,failures:0}
})());
