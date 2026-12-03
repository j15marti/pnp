'use strict';
function checkCancellation(){
 const fail=()=>{throw Error("mismatch")};let seed=531,rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>10)%n},cases=0,assignments=0,pairs=0;
 const pop=x=>x.toString(2).replace(/0/g,"").length;
 // sign vector s is the unique forbidden assignment on the triple.
 function extract(F){let L=F.map((s,i)=>i).filter(i=>pop(F[i])%2===0),R=F.map((s,i)=>i).filter(i=>pop(F[i])%2===1),match=new Map();
 function dfs(i,seen){for(let j of R)if(pop(F[i]^F[j])===1&&!seen.has(j)){seen.add(j);if(!match.has(j)||dfs(match.get(j),seen)){match.set(j,i);return true}}return false}
 for(let i of L)dfs(i,new Set());return [...match].map(([j,i])=>[i,j])}
 function brute(F,mask,memo){if(!mask)return 0;if(memo.has(mask))return memo.get(mask);let i=0;while(!(mask&(1<<i)))i++;let rest=mask^(1<<i),b=brute(F,rest,memo);for(let j=i+1;j<F.length;j++)if((rest&(1<<j))&&pop(F[i]^F[j])===1)b=Math.max(b,1+brute(F,rest^(1<<j),memo));memo.set(mask,b);return b}
 function test(F){let M=extract(F),used=new Set();if(M.length!==brute(F,(1<<F.length)-1,new Map()))fail();for(let [i,j] of M){if(used.has(i)||used.has(j))fail();used.add(i);used.add(j)}
 for(let x=0;x<8;x++){let A=F.filter(s=>s===x).length,B=F.filter((s,i)=>!used.has(i)&&s===x).length;for(let [i,j] of M){let keep=7^(F[i]^F[j]);B+=+((x&keep)===(F[i]&keep))}if(A!==B)fail();assignments++}pairs+=M.length;cases++;return M}
 const M=test([0,1,2,3,4,5,6,7]);if(M.length!==4)fail();
 for(let i=0;i<200;i++)test(Array.from({length:1+rnd(12)},()=>rnd(8)));
 return {cases,assignments,pairs,allEightPairs:M.length}
}
console.log(JSON.stringify(checkCancellation(),null,2));
