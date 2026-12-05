function checker() {
  const stats={games:0,roots:0,models:0,rankVectors:0,unsat:0,sat:0,certificateChecks:0,addressChecks:0};
  function assert(x,msg){if(!x)throw Error(msg)}
  function choices(n){let a=[{k:"A"},{k:"R"}];for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k of ["E","U"])a.push({k,i,j});return a}
  function dec(g,root,addr){
    let n=g.length,c=Math.floor(addr/3),tag=addr%3;
    if(c===n&&tag===0)return {head:n,body:[root]};
    if(c>=n)return null;
    const t=g[c];
    if(t.k==="A"&&tag===0)return {head:c,body:[]};
    if(t.k==="E"&&tag<2)return {head:c,body:[tag===0?t.i:t.j]};
    if(t.k==="U"&&tag===0)return {head:c,body:[t.i,t.j]};
    return null;
  }
  function go(g){
    stats.games++;const n=g.length,W=n+1;
    function accept(c,d){if(d===0)return false;let t=g[c];if(t.k==="A")return true;if(t.k==="R")return false;let a=accept(t.i,d-1),b=accept(t.j,d-1);return t.k==="E"?a||b:a&&b}
    for(let root=0;root<n;root++){
      stats.roots++;let rules=[];
      for(let j=0;j<3*W;j++){let r=dec(g,root,j);stats.addressChecks++;if(r)rules.push({...r,j})}
      let rank=Array(W).fill(0),reason=Array(W).fill(-1),counter=0,changed=true;
      while(changed){changed=false;for(let r of rules)if(!rank[r.head]&&r.body.every(a=>rank[a]>0)){rank[r.head]=++counter;reason[r.head]=r.j;changed=true}}
      const unsat=!!rank[n];assert(unsat===accept(root,n),"game mismatch");
      if(unsat)stats.unsat++;else stats.sat++;
      function model(mask){return !(mask>>n&1)&&rules.every(r=>!r.body.every(a=>mask>>a&1)||(mask>>r.head&1))}
      let validModels=0;
      for(let m=0;m<1<<W;m++){stats.models++;if(model(m))validModels++}
      assert((validModels>0)===!unsat,"model existence mismatch");
      function rankcheck(r,why){if(r[n]<=0)return false;return r.every((k,i)=>{if(k<0||k>W)return false;if(k===0)return true;const q=why?dec(g,root,why[i]):rules.find(q=>q.head===i&&q.body.every(a=>r[a]>0&&r[a]<k));return q&&q.head===i&&q.body.every(a=>r[a]>0&&r[a]<k)})}
      if(unsat){stats.certificateChecks++;assert(rankcheck(rank,reason),"constructed rank rejected");}
      else {let mask=rank.reduce((m,v,i)=>v?m|(1<<i):m,0);stats.certificateChecks++;assert(model(mask),"least model rejected");}
      if(n===2){let possible=false;for(let z=0;z<Math.pow(W+1,W);z++){let t=z,r=[];for(let i=0;i<W;i++){r.push(t%(W+1));t=Math.floor(t/(W+1))}stats.rankVectors++;if(rankcheck(r,null))possible=true}assert(possible===unsat,"rank existence mismatch")}
    }
  }
  for(let n of [1,2,3]){const c=choices(n),g=[];function rec(){if(g.length===n){go(g);return}for(let t of c){g.push(t);rec();g.pop()}}rec()}
  return stats;
}
console.log(JSON.stringify(checker(), null, 2));
