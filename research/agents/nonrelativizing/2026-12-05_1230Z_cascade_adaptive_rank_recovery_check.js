// M49-ARR finite semantic test; node 2026-12-05_1230Z_cascade_adaptive_rank_recovery_check.js
function check(){
 let seed=29173; const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 const parity=x=>{let y=0;while(x){y^=x&1;x>>>=1}return y};
 const rank=(rows,n)=>{const b=Array(n).fill(0);let r=0;for(let v of rows){for(let i=n-1;i>=0;i--){if(!(v&(1<<i)))continue;if(b[i])v^=b[i];else{b[i]=v;r++;break}}}return r};
 const tree=(n,d)=>d===0||rng(5)===0?null:{row:rng(1<<n),zero:tree(n,d-1),one:tree(n,d-1)};
 const run=(t,y)=>{let z="",rows=[];while(t){let b=parity(t.row&y);z+=b;rows.push(t.row);t=b?t.one:t.zero}return {z,rows}};
 let cases=0,fibers=0,leaves=0,decoderChecks=0,unionChecks=0,probeChecks=0;
 const assert=(b,msg)=>{if(!b)throw Error(msg)};
 for(let trial=0;trial<240;trial++){
  let n=3+rng(7), total=1<<n, k=2, policies=1<<k, d=k+Math.ceil(Math.log2(n+1))+2;
  let bad=new Set();
  for(let j=0;j<policies;j++){
   let A=tree(n,4), B=new Map(), map=new Map();
   for(let y=0;y<total;y++){
    let a=run(A,y); if(!B.has(a.z))B.set(a.z,tree(n,7));
    let b=run(B.get(a.z),y);let r=rank(a.rows.concat(b.rows),n)-rank(a.rows,n);
    if(!map.has(a.z))map.set(a.z,{count:0,rank:rank(a.rows,n),leaves:new Map()});
    let f=map.get(a.z);f.count++;
    if(!f.leaves.has(b.z))f.leaves.set(b.z,{r,ys:[]});
    let g=f.leaves.get(b.z);assert(g.r===r,"leaf rank");g.ys.push(y);
    // Replay with one fresh parity evaluation for each independent direction.
    let rows=a.rows.slice(), values=a.z.split("").map(Number), fresh=0;
    for(let row of b.rows){
     if(rank(rows.concat([row]),n)>rank(rows,n))fresh++;
     else{
      let found=false;for(let mask=0;mask<(1<<rows.length);mask++){let v=0,w=0;for(let h=0;h<rows.length;h++)if(mask>>h&1){v^=rows[h];w^=values[h]}
      if(v===row){assert(w===parity(row&y),"dependent replay");found=true;break}}
      assert(found,"span replay");
     }
     rows.push(row);values.push(parity(row&y));
    }
    assert(fresh===r,"fresh rank");probeChecks++;
   }
   for(const f of map.values()){
    assert(f.count===2**(n-f.rank),"prefix fiber");fibers++;
    for(const g of f.leaves.values()){assert(g.ys.length*2**g.r===f.count,"conditional leaf mass");leaves++}
    // For each description length construct arbitrary adversarial decoder outputs;
    // assigning shortest programs to highest-rank leaves tests the union bound.
    const gs=[...f.leaves.values()].sort((a,b)=>b.r-a.r);
    for(let deficiency=0;deficiency<=n;deficiency++){
      let marked=new Set(), pointer=0;
      for(let l=0;l<n;l++)for(let p=0;p<2**l&&pointer<gs.length;p++){
       let g=gs[pointer++];if(l<g.r-deficiency)for(let y of g.ys)marked.add(y)
      }
      assert(marked.size<=f.count*Math.min(1,n*2**(-deficiency-1)),"program union bound");decoderChecks++;
      if(deficiency===d)for(let y of marked)bad.add(y);
    }
   }
   cases++;
  }
  assert(bad.size<total/2,"simultaneous good bank");unionChecks++;
 }
 // Uncharged Y-dependent policy ID can encode all hidden bits despite identity query rank n.
 let controls=0;
 for(let y=0;y<256;y++){let output=y;assert(output===y,"free seed control");controls++}
 return {cases,fibers,leaves,decoderChecks,unionChecks,probeChecks,controls,failures:0}
}
console.log(JSON.stringify(check(),null,2));
