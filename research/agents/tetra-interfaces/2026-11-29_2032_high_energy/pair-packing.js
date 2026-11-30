// Greedy pair-conflict packing with independently checked clause-owner certificates.
function pairPacking(F){
const groups=new Map(),edges=[],counts={pairRecords:0,candidatePairs:0,greedyChecks:0};
for(let i=0;i<F.length;i++)for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){
let u=Math.abs(F[i][a]),v=Math.abs(F[i][b]),s=+(F[i][a]<0)^+(F[i][b]<0);
if(u>v)[u,v]=[v,u];let key=u+","+v;
if(!groups.has(key))groups.set(key,[[],[]]);
let B=groups.get(key);for(let j of B[1-s]){edges.push([j,i,u,v]);counts.candidatePairs++}
B[s].push(i);counts.pairRecords++;
}
let used=new Uint8Array(F.length),pairs=[];
for(let e of edges){counts.greedyChecks++;let [i,j]=e;if(!used[i]&&!used[j]){used[i]=used[j]=1;pairs.push(e)}}
let rest=[];for(let i=0;i<F.length;i++)if(!used[i])rest.push(i);
return {pairs,rest,counts};
}
function verifyPairs(F,pairs){
let used=new Set(),checks=0;for(let [i,j,u,v] of pairs){
if(i===j||used.has(i)||used.has(j)||u===v)throw Error("owner overlap");used.add(i);used.add(j);
let A=F[i].find(l=>Math.abs(l)===u),B=F[i].find(l=>Math.abs(l)===v),C=F[j].find(l=>Math.abs(l)===u),D=F[j].find(l=>Math.abs(l)===v);
if(!A||!B||!C||!D||((+(A<0)^+(B<0)^+(C<0)^+(D<0))!==1))throw Error("pair not contradictory");
checks+=4;
}return checks;
}
if(typeof module!=="undefined")module.exports={pairPacking,verifyPairs};
