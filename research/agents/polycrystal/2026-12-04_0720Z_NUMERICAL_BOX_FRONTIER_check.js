function check(){
  const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
  let boxes=0,comparisons=0,learned=0,dist=0,nonmatroid=0;
  for(const b of [2,4,6,8]){
    const k=b/2,full=(1<<b)-1,S=Array.from({length:full+1},(_,i)=>i).filter(i=>pop(i)===k);
    for(let l=0;l<=full;l++)for(let u=l;;u=(u+1)|l){
      const base=pop(l)<k?["yes",l]:["no",S.find(z=>(z&l)===z)];boxes++;
      let changed=0;
      for(const s of S){
        let ans;
        if(pop(l)<k||l===s)ans=["yes",l];
        else ans=["no",S.find(z=>z!==s&&(z&l)===z)];
        if(ans[0]==="yes"){if((ans[1]&u)!==ans[1]||(ans[1]&l)!==l||!(pop(ans[1])<k||ans[1]===s))throw Error("bad witness");}
        else {const z=ans[1];if(z===undefined||pop(z)!==k||z===s||(z&l)!==z)throw Error("bad learned core");learned++;}
        if(ans[0]!==base[0]||ans[1]!==base[1]){changed++;if(base[1]!==s)throw Error("wrong distinguishing set");}
        comparisons++;
      }
      if(changed>1)throw Error("multi distinction");dist+=changed;
      if(u===full)break;
    }
    if(k>=2)for(const s of S){const a=Array.from({length:full+1},(_,i)=>i).find(i=>pop(i)===k-1&&(i&s)!==i);if(a===undefined)throw Error("no a");for(let j=0;j<b;j++)if((s>>j&1)&&!(a>>j&1)&&((a|(1<<j))===s))throw Error("augmentation");nonmatroid++;}
  }
  // Independent matching check for assignment of each element to one capacity group of each polarity.
  let seed=98731;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
  function capMatch(edges,ca,cd){
    let slots=[],adj=[];
    for(let a=0;a<ca.length;a++)for(let j=0;j<ca[a];j++)slots.push([0,a]);
    for(let d=0;d<cd.length;d++)for(let j=0;j<cd[d];j++)slots.push([1,d]);
    for(const e of edges)adj.push(slots.map((s,i)=>s[1]===e[s[0]]?i:-1).filter(i=>i>=0));
    const owner=Array(slots.length).fill(-1);
    function augment(v,seen){for(const s of adj[v]){if(seen.has(s))continue;seen.add(s);if(owner[s]<0||augment(owner[s],seen)){owner[s]=v;return true}}return false}
    for(let i=0;i<edges.length;i++)if(!augment(i,new Set()))return false;
    return true;
  }
  let matroidCases=0,yes=0;
  for(let trial=0;trial<1000;trial++){
    let b=1+rand(10),a=1+rand(4),d=1+rand(4),edges=Array.from({length:b},()=>[rand(a),rand(d)]),ca=Array.from({length:a},()=>rand(4)),cd=Array.from({length:d},()=>rand(4));
    let truth=false;
    for(let mask=0;mask<(1<<b);mask++){let aa=ca.slice(),dd=cd.slice();for(let i=0;i<b;i++)if(mask>>i&1)aa[edges[i][0]]--;else dd[edges[i][1]]--;if(aa.every(v=>v>=0)&&dd.every(v=>v>=0)){truth=true;break}}
    if(capMatch(edges,ca,cd)!==truth)throw Error("matroid partition mismatch");matroidCases++;yes+=truth;
  }
  return {boxes,comparisons,learned,dist,nonmatroid,matroidCases,yes};
}
console.log(JSON.stringify(check()));
