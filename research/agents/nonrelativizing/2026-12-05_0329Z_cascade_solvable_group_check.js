"use strict";
function check(){
 const eq=(a,b)=>a.join(",")===b.join(",");
 const mul=(a,b)=>b.map(j=>a[j]);
 const inv=a=>a.map((_,j)=>a.indexOf(j));
 const perms=a=>a.length===0?[[]]:a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
 const even=a=>a.reduce((n,x,i)=>n+a.slice(i+1).filter(y=>y<x).length,0)%2===0;
 let tests=0, identities=0, local=0;
 function assert(x){tests++;if(!x)throw Error("assertion "+tests)}
 function build(k){
  let e=Array.from({length:k},(_,j)=>j),G=perms(e);
  let V=G.filter(a=>eq(a,e)||a.every((x,i)=>x!==i)&&eq(mul(a,a),e));
  let chain=k===4?[G,G.filter(even),V,[e,[1,0,3,2]],[e]]:k===3?[G,G.filter(even),[e]]:[G,[e]];
  const layers=chain.slice(0,-1).map((g,i)=>{
    const h=chain[i+1],has=a=>h.some(b=>eq(a,b)),p=g.length/h.length;
    for(const a of g)for(const b of h)assert(has(mul(mul(a,b),inv(a))));
    const gen=g.find(a=>!has(a)), reps=[e];for(let j=1;j<p;j++)reps.push(mul(reps[j-1],gen));
    const q=a=>reps.findIndex(r=>has(mul(a,inv(r))));
    for(const a of g)for(const b of g)assert(q(mul(a,b))===(q(a)+q(b))%p);
    return {p,reps,q,has};
  });
  function product(word,j=0){
    if(j===layers.length){for(const a of word)assert(eq(a,e));return e;}
    let {p,reps,q,has}=layers[j],r=0,corrected=[];
    for(const a of word){
      let r2=(r+q(a))%p,h=mul(mul(reps[r],a),inv(reps[r2]));
      assert(has(h));local++;corrected.push(h);r=r2;
    }
    return mul(product(corrected,j+1),reps[r]);
  }
  function compare(word){let direct=e;for(let t=0;t<=word.length;t++){assert(eq(product(word.slice(0,t)),direct));identities++;if(t<word.length)direct=mul(direct,word[t]);}}
  function enumerate(prefix,remaining){if(!remaining){compare(prefix);return;}for(const a of G)enumerate([...prefix,a],remaining-1);}
  enumerate([],k===4?3:k===3?4:7);
  let seed=7123+k;function next(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
  for(let z=0;z<100;z++)compare(Array.from({length:next()%24},()=>G[next()%G.length]));
 }
 for(const k of [2,3,4])build(k);
 return {tests,identities,local};
}
console.log(JSON.stringify(check()));
