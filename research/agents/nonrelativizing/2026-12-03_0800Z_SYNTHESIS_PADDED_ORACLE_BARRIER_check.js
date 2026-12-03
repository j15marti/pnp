'use strict';
function check(){
  let counts={guardedGames:0,transcriptEvaluations:0,depthChecks:0,exponentChecks:0};
  const ok=(x,m)=>{if(!x)throw Error(m)};
  const bits=f=>Math.ceil(Math.log2(f));
  function rec(f,tab,i=0,idx=0){if(i===f.length)return tab[idx];let a=[];for(let j=0;j<f[i];j++)a.push(rec(f,tab,i+1,idx*f[i]+j));return i%2===0?a.some(Boolean):a.every(Boolean)}
  function padded(f,tab){const widths=f.map(bits);const u=[];function go(i){if(i===f.length){let j=u.findIndex((v,h)=>v>=f[h]);if(j>=0)return j%2===1;let pos=0;for(let h=0;h<f.length;h++)pos=pos*f[h]+u[h];return tab[pos]}let a=[];for(let j=0;j<2**widths[i];j++){u[i]=j;a.push(go(i+1))}return i%2===0?a.some(Boolean):a.every(Boolean)}return go(0)}
  for(const f of [[2],[3],[2,3],[3,2],[3,3],[2,3,2],[3,2,2],[2,2,3]]){let m=f.reduce((a,b)=>a*b,1);for(let v=0;v<2**m;v++){let tab=Array.from({length:m},(_,j)=>Boolean((v>>j)&1));ok(rec(f,tab)===padded(f,tab),"guard");counts.guardedGames++}}
  let seed=120308;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  const NOT=x=>x.t==="c"?{t:"c",v:!x.v}:x.t==="lit"?{...x,neg:!x.neg}:{t:x.t==="and"?"or":"and",a:x.a.map(NOT)};
  const value=(x,b)=>x.t==="c"?x.v:x.t==="lit"?(b[x.i]!==x.neg):x.t==="and"?x.a.every(y=>value(y,b)):x.a.some(y=>value(y,b));
  const depth=x=>x.a?1+Math.max(0,...x.a.map(depth)):0;
  for(let trial=0;trial<120;trial++){
    const levels=[Array.from({length:4},(_,i)=>({t:"lit",i,neg:false}))],progs=[];
    function tree(q,t){if(!t||rnd(5)===0)return {v:Boolean(rnd(2))};if(rnd(4)===0)return {n:[tree(q,t-1),tree(q,t-1)]};return {q:rnd(q),a:[tree(q,t-1),tree(q,t-1)]}}
    function paths(t,ls=[]){if("v"in t)return t.v?[ls]:[];if(t.n)return t.n.flatMap(c=>paths(c,ls));return t.a.flatMap((c,j)=>paths(c,[...ls,[t.q,Boolean(j)]]))}
    function direct(t,prior){if("v"in t)return t.v;if(t.n)return t.n.some(c=>direct(c,prior));return direct(t.a[+prior[t.q]],prior)}
    for(let l=1;l<=3;l++){
      let pg=Array.from({length:3},()=>tree(levels[l-1].length,3));progs.push(pg);let out=pg.map(t=>({t:"or",a:paths(t).map(ls=>({t:"and",a:ls.map(([q,b])=>b?levels[l-1][q]:NOT(levels[l-1][q]))}))}));levels.push(out);
      for(const f of out){ok(depth(f)<=2*l,"depth");counts.depthChecks++}
    }
    for(let z=0;z<16;z++){let b=Array.from({length:4},(_,j)=>Boolean((z>>j)&1));let cur=b;for(let l=1;l<=3;l++){cur=progs[l-1].map(t=>direct(t,cur));for(let i=0;i<3;i++){ok(cur[i]===value(levels[l][i],b),"transcript");counts.transcriptEvaluations++}}}
  }
  for(let k=6;k<=20;k+=2){let r=k/2-2,threshold=2**r;for(let numerator=1;numerator<4*threshold;numerator++){let c=numerator/4;let a=(c+threshold)/2;ok(a>c&&a/(2**r)<1&&2+2*r<k,"exponent");counts.exponentChecks++}}
  return counts;
}
console.log(JSON.stringify(check(),null,2));
