'use strict';
function overlapTest(){
 let seed=1935,rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>10)%n},pop=x=>x.toString(2).replace(/0/g,"").length,fail=()=>{throw Error("mismatch")};
 let controls=0,unsatDerived=0,comparisons=0,strict=null;
 function lit(l,x){return ((x>>(Math.abs(l)-1))&1)^(l<0?1:0)}
 function unsat(F,n){for(let x=0;x<2**n;x++)if(F.every(c=>c.some(l=>lit(l,x))))return false;return true}
 function pairs(F){let P=[];for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){let c=F[i],d=F[j];if(c.every((l,k)=>Math.abs(l)===Math.abs(d[k]))&&c.filter((l,k)=>l!==d[k]).length===1)P.push({i,j,c:c.filter((l,k)=>l===d[k])})}return P}
 function match(F,P){let adj=Array.from({length:F.length},()=>[]);for(let p of P){let i=p.i,j=p.j;if(F[i].filter(l=>l<0).length%2)[i,j]=[j,i];adj[i].push([j,p])}let M=new Map();function dfs(i,S){for(let [j,p] of adj[i])if(!S.has(j)){S.add(j);if(!M.has(j)||dfs(M.get(j).i,S)){M.set(j,{i,p});return true}}return false}for(let i=0;i<F.length;i++)if(adj[i].length)dfs(i,new Set());return [...M.values()].map(x=>x.p)}
 function test(n,F){let P=pairs(F),D=P.map(p=>p.c),M=match(F,P).map(p=>p.c);let U=unsat(D,n),U0=unsat(M,n),U1=unsat(F,n);if(U&&!U1)fail();if(U0&&!U)fail();for(let x=0;x<2**n;x++){let V=F.map(c=>+!c.some(l=>lit(l,x)));for(let p of P){if(+!p.c.some(l=>lit(l,x))!==V[p.i]+V[p.j])fail();comparisons++}}if(U){unsatDerived++;if(!U0&&!strict)strict={n,F,allPairs:P,chosen:M}}controls++}
 for(let t=0;t<400;t++){let n=3+rnd(4),m=12+rnd(30),F=[];for(let j=0;j<m;j++){let a=[];while(a.length<3){let v=1+rnd(n);if(!a.includes(v))a.push(v)}a.sort((a,b)=>a-b);F.push(a.map(v=>rnd(2)?v:-v))}test(n,F)}
 return {controls,unsatDerived,comparisons,strict}
}
console.log(JSON.stringify(overlapTest(),null,2));
