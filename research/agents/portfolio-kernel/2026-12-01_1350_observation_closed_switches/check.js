"use strict";
function check(corpus) {
 const assert=(x,m)=>{if(!x)throw Error(m)};
 let seed=170421; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const norm=C=>{const a=[...new Set(C)];return a.some(x=>a.includes(-x))?null:a};
 const clean=F=>F.map(norm).filter(x=>x!==null);
 function dpll(F,stats={n:0}){stats.n++; while(true){if(F.some(c=>!c.length))return false;if(!F.length)return true;const u=F.find(c=>c.length===1);if(!u)break;F=restrict(F,u[0]);}const l=F.reduce((a,b)=>a.length<=b.length?a:b)[0];return dpll(restrict(F,l),stats)||dpll(restrict(F,-l),stats)}
 function restrict(F,l){return F.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l))}
 function horn(F){let on=new Set();let change=true;while(change){change=false;for(const c of F){const p=c.filter(x=>x>0);assert(p.length<=1,"not Horn");if(c.filter(x=>x<0).every(x=>on.has(-x))){if(!p.length)return false;if(!on.has(p[0])){on.add(p[0]);change=true}}}}return true}
 function scenarios(u,B){let a=[];const all=(1<<u)-1;for(let s=B;;s=(s-1)&B){const b=s|(all&~B);a.push(b);for(let j=0;j<u;j++)if(!(B&(1<<j)))a.push(b^(1<<j));if(s===0)break;}return a}
 function expand(u,D,F,S,E){let map=new Map(),sw=new Set(),out=[];const id=(i,x)=>{const k=i+":"+(x&D[i]);if(!map.has(k))map.set(k,map.size+1);const v=map.get(k);if(E&(1<<i))sw.add(v);return v};for(const x of S){for(let i=0;i<D.length;i++)id(i,x);for(const c of F){let q=[],sat=false;for(const l of c){let j=Math.abs(l)-1;if(j<u){if(!!(x&(1<<j))===(l>0)){sat=true;break}}else q.push(Math.sign(l)*id(j-u,x))}if(!sat)out.push(q)}}return {F:out,sw:[...sw]}}
 function cost(B,E,D){let l=0;for(let i=0;i<D.length;i++)if(E&(1<<i))l+=2**pop(D[i]);return pop(B)+l}
 function valid(u,F,B,E){return F.every(c=>c.filter(l=>l>0&&!(l<=u?B&(1<<(l-1)):E&(1<<(l-u-1)))).length<=1)}
 function acquire(u,D,F,H){function go(B,E){if(cost(B,E,D)>H)return null;for(const c of F){const p=c.filter(l=>l>0&&!(l<=u?B&(1<<(l-1)):E&(1<<(l-u-1))));if(p.length>1){for(const l of p.slice(0,2)){const r=l<=u?go(B|(1<<(l-1)),E):go(B|D[l-u-1],E|(1<<(l-u-1)));if(r)return r}return null}}return [B,E]}return go(0,0)}
 function exhaustiveAcq(u,D,F,H){for(let B=0;B<2**u;B++)for(let E=0;E<2**D.length;E++)if(cost(B,E,D)<=H&&D.every((d,i)=>!(E&(1<<i))||!(d&~B))&&valid(u,F,B,E))return true;return false}
 function solve(u,D,F,B,E){let X=expand(u,D,F,scenarios(u,B),E);let L=0;for(let i=0;i<D.length;i++)if(E&(1<<i))L+=2**pop(D[i]);assert(X.sw.length===L,"switch table count");let wins=[];for(let b=0;b<2**L;b++){let G=X.F;for(let j=0;j<L;j++)G=restrict(G,(b&(1<<j)?1:-1)*X.sw[j]);wins.push(horn(G))}return wins.some(Boolean)}
 let count=0,acq=0,truth=0,privateDiff=0,maxScenarios=0;
 for(let trial=0;trial<1200;trial++){let u=1+rnd(4),e=1+rnd(3),D=Array.from({length:e},()=>rnd(2**u)),F=[];const targetB=rnd(2**u),targetE=rnd(2**e);let B=targetB;for(let i=0;i<e;i++)if(targetE&(1<<i))B|=D[i];const E=targetE;for(let j=0;j<3+rnd(8);j++){let c=[];for(let k=0;k<1+rnd(4);k++)c.push((rnd(2)?1:-1)*(1+rnd(u+e)));c=norm(c);if(c!==null&&valid(u,[c],B,E))F.push(c)}let H= Math.min(9,cost(B,E,D));const a=acquire(u,D,F,H);assert(!!a===exhaustiveAcq(u,D,F,H),"acquisition");acq++;if(!a)continue;const S=Array.from({length:2**u},(_,i)=>i),ref=dpll(expand(u,D,F,S,0).F),got=solve(u,D,F,...a);assert(ref===got,"decision");count++;truth+=got;maxScenarios=Math.max(maxScenarios,scenarios(u,a[0]).length);let fullD=D.map(()=>2**u-1);if(ref!==dpll(expand(u,fullD,F,S,0).F))privateDiff++}
 // Force mixed-switch cases independently, including both observed and hidden policies.
 let forced=0,forcedTrue=0;
 for(let trial=0;trial<400;trial++){const u=2,e=2,D=[1, trial%2===0?1:0],F=clean([[3, -1],[-3,1],[3,4],[-3,-4],...(trial%4===0?[[4,2]]:[])]);const a=acquire(u,D,F,8);assert(a,"forced acquisition");let ref=dpll(expand(u,D,F,[0,1,2,3],0).F);assert(solve(u,D,F,...a)===ref,"forced");forced++;forcedTrue+=ref}
 const bad=[[3,1],[-3,2]],D=[3];assert(dpll(expand(2,D,bad,scenarios(2,0),0).F),"sparse should falsely accept");assert(!dpll(expand(2,D,bad,[0,1,2,3],0).F),"full should reject");
 let controls=[];for(const n of [4,6,8,10,12,24,48,96]){let solutions=0;for(let a=0;a<4;a++){let x=[a&1,(a>>1)&1];while(x.length<n)x.push(1^x[x.length-1]^x[x.length-2]);if(x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1))solutions++}if(n<=12){let brute=0;for(let a=0;a<2**n;a++)if(Array.from({length:n},(_,i)=>((a>>i)&1)+((a>>((i+1)%n))&1)+((a>>((i+2)%n))&1)===1).every(Boolean))brute++;assert(brute===solutions,"PCM brute")}controls.push({n,solutions})}
 const inst=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");assert(inst,"source");let h=2166136261;for(const c of inst.dimacs)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;const checksum=h.toString(16).padStart(8,"0");assert(checksum===inst.checksum_fnv1a32&&inst.dimacs.length*8===inst.encoded_bits_ascii,"source authentication");const F=inst.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));const stats={n:0};assert(!dpll(F,stats),"random40 UNSAT");
 // For closed ordinary SAT the switch acquisition is vertex cover on positive pairs.
 function vc(F,H,chosen=new Set()){if(chosen.size>H)return false;for(const c of F){const p=c.filter(l=>l>0&&!chosen.has(l));if(p.length>1)return p.slice(0,2).some(l=>vc(F,H,new Set([...chosen,l])))}return true}
 const randomCap8=vc(clean(F),8);
 return {randomTrials:1200,acquisitionComparisons:acq,acceptedComparisons:count,trueAccepted:truth,privateVsFullDifferences:privateDiff,maxSampleCount:maxScenarios,forcedComparisons:forced,forcedTrue,naiveSampleFalsifier:true,controls,random40:{encodedBits:inst.encoded_bits_ascii,checksum,clauses:F.length,dpllNodes:stats.n,cap8Recognized:randomCap8}};
}
const fs=require("node:fs");console.log(JSON.stringify(check(JSON.parse(fs.readFileSync(process.argv[2],"utf8"))),null,2));
