"use strict";
// Exhaustive small tests; no production SAT solver or oracle timing.
function check(){
 const stats={patternFamilies:0,residuals:0,independentChecks:0,quotientChecks:0,cnfChecks:0,arbitraryGraphs:0,opaquePairs:0,assertions:0};
 function ok(a){stats.assertions++;if(!a)throw Error("assertion "+stats.assertions)}
 function subset(a,b){return (a&b)===a}
 function graph(p,q){const adj=p.map(()=>0);for(let i=0;i<p.length;i++)for(let j=0;j<i;j++){if(p[i].some((v,k)=>v!==2&&p[j][k]!==2&&v!==p[j][k])){adj[i]|=1<<j;adj[j]|=1<<i}}return adj}
 function independent(t,adj){return adj.every((a,i)=>!(t&(1<<i))||!(t&a))}
 function masks(p,q){return Array.from({length:1<<q},(_,u)=>p.reduce((a,row,i)=>a|(row.every((v,k)=>v===2||v===((u>>k)&1))?1<<i:0),0))}
 function maximal(arr){const a=[...new Set(arr)];return a.filter(x=>!a.some(y=>x!==y&&subset(x,y))).sort((a,b)=>a-b)}
 function quotient(adj,s){let C=0;for(let i=0;i<adj.length;i++)if((s&(1<<i))&&!(C&(1<<i))){let a=adj[i]&s&~C;if(a)C|=(1<<i)|(a&-a)}const outside=s&~C;let cand=[];for(let A=C;;A=(A-1)&C){if(independent(A,adj)){let banned=0;for(let i=0;i<adj.length;i++)if(A&(1<<i))banned|=adj[i];cand.push(A|(outside&~banned))}if(A===0)break}return {C,cand}}
 const pats=Array.from({length:9},(_,i)=>[i%3,Math.floor(i/3)]);
 for(let k=0;k<9**4;k++){let z=k,p=[];for(let j=0;j<4;j++){p.push(pats[z%9]);z=Math.floor(z/9)}let adj=graph(p,2),M=masks(p,2);stats.patternFamilies++;
 for(let s=0;s<16;s++){stats.residuals++;let S=M.map(a=>a&s),Q=quotient(adj,s);ok(independent(s&~Q.C,adj));ok(JSON.stringify(maximal(S))===JSON.stringify(maximal(Q.cand)));stats.quotientChecks++;
 for(let t=s;;t=(t-1)&s){ok(independent(t,adj)===S.some(x=>subset(t,x)));stats.independentChecks++;
 // negative clause is violated iff all its coordinates survive together
 ok(S.every(x=>!subset(t,x))===!independent(t,adj));stats.cnfChecks++;if(t===0)break}
 }}
 for(let r=1;r<=5;r++){let edges=[];for(let i=0;i<r;i++)for(let j=0;j<i;j++)edges.push([j,i]);for(let g=0;g<(1<<edges.length);g++){let es=edges.filter((e,i)=>g&(1<<i));let p=Array.from({length:r},(_,i)=>es.map(([a,b])=>i===a?0:i===b?1:2));let adj=graph(p,es.length),s=(1<<r)-1,M=masks(p,es.length);for(let i=0;i<r;i++)for(let j=i+1;j<r;j++)ok(Boolean(adj[i]&(1<<j))===es.some(([a,b])=>a===i&&b===j));ok(JSON.stringify(maximal(M))===JSON.stringify(maximal(quotient(adj,s).cand)));stats.arbitraryGraphs++}}
 for(let m=1;m<=6;m++){let p=Array.from({length:2*m},(_,i)=>Array.from({length:m},(_,j)=>Math.floor(i/2)===j?i%2:2));let adj=graph(p,m),M=maximal(masks(p,m));ok(M.length===1<<m);for(let I of M){let diffs=[];for(let s=0;s<(1<<(2*m));s++){let base=independent(s,adj),alt=base&&!subset(I,s);if(base!==alt)diffs.push(s);stats.opaquePairs++}ok(diffs.length===1&&diffs[0]===I)}}
 return stats
}
console.log(JSON.stringify(check(),null,2));
