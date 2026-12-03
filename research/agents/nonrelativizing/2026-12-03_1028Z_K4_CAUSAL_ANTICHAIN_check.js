'use strict';
function check(){
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const subsets=(a,b)=>(a&b)===a;
const uniq=a=>[...new Set(a)];
function frontier(a,exist){a=uniq(a);return a.filter(x=>!a.some(y=>x!==y&&(exist?subsets(x,y):subsets(y,x))))}
function game(groups,F,s,i=0){if(i===groups.length)return F(s);const g=groups[i];function move(j,t){if(j===g.pairs.length)return game(groups,F,t,i+1);const [a,b]=g.pairs[j],u=move(j+1,t|a),v=move(j+1,t|b);return g.exist?u||v:u&&v}return move(0,s)}
function compile(groups,U){let K=0,peak=1,stages=[],out=[];for(let i=groups.length-1;i>=0;--i){const g=groups[i];let A=[0];for(const [a,b] of g.pairs){A=frontier(A.flatMap(v=>[v|(a&~K),v|(b&~K)]),g.exist);peak=Math.max(peak,A.length)}let J=A.reduce((a,b)=>a&b,U);K|=J;out.unshift({exist:g.exist,moves:A.map(a=>a&~K)});stages.unshift(K)}return {K,out,stages,peak}}
function reduced(out,F,s,i=0){if(i===out.length)return F(s);let g=out[i],v=g.moves.map(a=>reduced(out,F,s|a,i+1));return g.exist?v.some(Boolean):v.every(Boolean)}
const mono=[];for(let bits=0;bits<256;bits++){const F=s=>!!(bits&(1<<s));if(Array.from({length:8},(_,s)=>s).every(s=>Array.from({length:8},(_,t)=>t).every(t=>!subsets(s,t)||!F(s)||F(t))))mono.push(bits)}
let games=0,comparisons=0,invariance=0,sharp=0,proj=0,peak=0;
function test(g,U,bits){let F=s=>!!(bits&(1<<s));let c=compile(g,U);peak=Math.max(peak,c.peak);games++;for(let s=0;s<=U;s++){assert(game(g,F,s)===reduced(c.out,F,s|c.K),"reduced");comparisons++;for(let i=0;i<g.length;i++){assert(game(g,F,s,i)===game(g,F,s|c.stages[i],i),"invariance");invariance++}}}
for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++)for(let d=0;d<8;d++)for(let pattern=0;pattern<4;pattern++)for(const bits of mono){const q=!!(pattern&1),r=!!(pattern&2);const g=q===r?[{exist:q,pairs:[[a,b],[c,d]]}]:[{exist:q,pairs:[[a,b]]},{exist:r,pairs:[[c,d]]}];test(g,7,bits)}
let seed=713;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
for(let k=0;k<2000;k++){let groups=[],n=1+rnd(9);for(let j=0;j<n;j++){let exist=!!rnd(2),p=[rnd(8),rnd(8)];if(groups.length&&groups.at(-1).exist===exist)groups.at(-1).pairs.push(p);else groups.push({exist,pairs:[p]})}test(groups,7,mono[rnd(mono.length)])}
for(let bits=1;bits<256;bits++)for(let q of [false,true]){let a=Array.from({length:8},(_,i)=>i).filter(i=>bits&(1<<i));let A=frontier(a,q);for(let v of A){const F=q?s=>subsets(v,s):s=>!subsets(s,v);const value=A.filter(x=>x!==v).map(F);assert((q?value.some(Boolean):value.every(Boolean))!==F(v),"sharpness");sharp++}for(let K=0;K<8;K++){let B=frontier(a.map(x=>x&~K),q);assert(B.length<=A.length,"projection");proj++}}
return {monotoneFunctions:mono.length,games,comparisons,invariance,sharp,proj,peak,failures:0}
}
console.log(JSON.stringify(check(), null, 2));
