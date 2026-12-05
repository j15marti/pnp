"use strict";
function checker(){
let seed=20261205;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function pop(x){let z=0;while(x){x&=x-1;z++}return z}
function mv(M,v){let r=0;for(let i=0;i<M.length;i++)if(v>>i&1)r^=M[i];return r}
function dot(a,b){return pop(a&b)&1}
function degree(stages,w,start,read){let b=[[start,0]];if(!start)b=[];for(let [A,B] of stages){let D=A.map((v,i)=>v^B[i]),c=[];for(let [v,t] of b){c.push([mv(A,v),t],[mv(D,v),t+1])}c.sort((a,b)=>b[1]-a[1]);let piv=Array(w).fill(0);b=[];for(let [v,t] of c){let z=v;for(let i=w-1;i>=0;i--)if(z>>i&1){if(piv[i])z^=piv[i];else{piv[i]=z;b.push([v,t]);break}}}}return Math.max(-1,...b.filter(([v])=>dot(v,read)).map(([,t])=>t))}
function evalProg(stages,start,read,x,ids){let v=start;for(let i=0;i<stages.length;i++)v=mv(stages[i][x>>(ids?ids[i]:i)&1],v);return dot(v,read)}
function anf(vals,n){let a=vals.slice();for(let i=0;i<n;i++)for(let j=0;j<a.length;j++)if(j>>i&1)a[j]^=a[j^(1<<i)];return a}
function deg(a){return Math.max(-1,...a.map((v,i)=>v?pop(i):-1))}
function assert(b){if(!b)throw Error("assertion failure")}
let counts={weightedDegree:0,identifiedDegree:0,guardComparisons:0,monomialValues:0,cancellationCases:0,vertexCoverCases:0};
for(let t=0;t<600;t++){let w=1+rnd(5),R=1+rnd(9),n=1+rnd(Math.min(R,5));let stages=Array.from({length:R},()=>[Array.from({length:w},()=>rnd(1<<w)),Array.from({length:w},()=>rnd(1<<w))]),start=rnd(1<<w),read=rnd(1<<w),ids=Array.from({length:R},()=>rnd(n));let u=degree(stages,w,start,read),a=anf(Array.from({length:1<<R},(_,x)=>evalProg(stages,start,read,x)),R);assert(u===deg(a));counts.weightedDegree++;let vals=Array.from({length:1<<n},(_,x)=>evalProg(stages,start,read,x,ids)),f=anf(vals,n);assert(deg(f)<=u);counts.identifiedDegree++;for(let g=0;g<(1<<n);g++){let ex=vals.every((v,x)=>(x&g)||v===vals[0]);let sm=vals.every((v,x)=>(x&g)||pop(x)>Math.max(0,u)||v===vals[0]);let hit=f.every((v,x)=>!x||!v||(x&g));assert(ex===sm&&ex===hit);counts.guardComparisons++}}
function word(vars,indices){if(vars.length===1)return [[indices[0],indices[1],vars[0]]];let A=word(vars.slice(0,-1),indices.slice(0,-1)),B=[[indices[indices.length-2],indices[indices.length-1],vars[vars.length-1]]];return [...A,...B,...A.slice().reverse(),...B]}
function runWord(W,d,x){let v=1<<d;for(let [i,j,k] of W)if((x>>k&1)&&(v>>j&1))v^=1<<i;return v&1}
for(let d=1;d<=5;d++){let n=6;for(let mask=1;mask<(1<<n);mask++){let vars=Array.from({length:n},(_,i)=>i).filter(i=>mask>>i&1);if(vars.length>d)continue;let indices=[...Array.from({length:vars.length},(_,i)=>i),d];let W=word(vars,indices);for(let x=0;x<(1<<n);x++){assert(runWord(W,d,x)===Number((x&mask)===mask));counts.monomialValues++}}}
for(let k=1;k<=18;k++){let I=[1,2,4],P=[2,4,1],Q=[4,1,2],stages=Array.from({length:2*k},(_,i)=>[I,i%2?Q:P]);assert(degree(stages,3,1,2)===2*k);for(let x of [0,1,(1<<Math.min(k,18))-1,rnd(1<<Math.min(k,18))])assert(evalProg(stages,1,2,x,Array.from({length:2*k},(_,i)=>i>>1))===0);counts.cancellationCases++}
for(let t=0;t<150;t++){let n=5,edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(7)<3)edges.push([i,j]);let W=edges.flatMap(e=>word(e,[0,1,2]));let vals=Array.from({length:1<<n},(_,x)=>runWord(W,2,x));for(let g=0;g<1<<n;g++){let a=vals.every((v,x)=>(x&g)||!v);let b=edges.every(([i,j])=>g>>i&1||g>>j&1);assert(a===b);counts.vertexCoverCases++}}
return counts;
}
console.log(JSON.stringify(checker(),null,2));
