// Node.js, no dependencies. Exact SAT slice and query-accounting controls.
console.log(JSON.stringify((function main(){
  function assert(x,msg){if(!x)throw Error(msg)}
  let seed=0x913d42, stats={templates:0,inputs:0,sat:0,unsat:0,signComparisons:0,distanceChecks:0,queryScheduleChecks:0,maxGateRatio:0,maxDepth:0};
  function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
  function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=rng()%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
  function A(x){let v=0;return x.map(b=>v^=b)}
  function D(x){return x.map((b,i)=>i?b^x[i-1]:b)}
  function bits(x,n){return Array.from({length:n},(_,i)=>(x>>i)&1)}
  function word(x){return x.reduce((a,b,i)=>a+(b<<i),0)}
  function wt(x){let a=0;while(x){x&=x-1;a++}return a}
  function dot(x,y){return wt(x&y)&1}
  function gamma(x){let s=x.toString(2);return "0".repeat(s.length-1)+s}
  function serialize(cs,nv){let w=Math.ceil(Math.log2(nv+1));return gamma(nv)+gamma(cs.length)+cs.map(c=>c.map(l=>(l>0?"1":"0")+Math.abs(l).toString(2).padStart(w,"0")).join("")).join("")}
  function parse(s){let j=0;function g(){let k=0;while(s[j]==="0"){k++;j++}let x=parseInt(s.slice(j,j+k+1),2);j+=k+1;return x}let nv=g(),nc=g(),w=Math.ceil(Math.log2(nv+1)),cs=[];for(let i=0;i<nc;i++){let c=[];for(let k=0;k<3;k++){let sg=s[j++]==="1"?1:-1;c.push(sg*parseInt(s.slice(j,j+w),2));j+=w}cs.push(c)}assert(j===s.length,"length");return {cs,nv}}
  function dpll(cs,nv){
    function go(v){
      while(true){let changed=false, all=true, choice=0;
        for(let c of cs){let ok=false,num=0,u=0;for(let l of c){let a=v[Math.abs(l)];if(a===-1){num++;u=l}else if(a===+(l>0)){ok=true;break}}
          if(ok)continue;all=false;if(!num)return false;if(num===1){v[Math.abs(u)]=+(u>0);changed=true}else if(!choice)choice=Math.abs(u);
        }
        if(all)return true;if(changed)continue;
        for(let a of [0,1]){let q=v.slice();q[choice]=a;if(go(q))return true}return false;
      }
    }
    return go(new Int8Array(nv+1).fill(-1))
  }
  for(let n of [4,6,8])for(let trial=0;trial<4;trial++){
    let rounds=1+trial%3, ops=Array.from({length:2*rounds},(_,j)=>({p:perm(n),op:j%2?"A":"D"}));
    const encode=m=>{let x=m.flatMap(b=>[b,b]);for(let {p,op} of ops){let y=p.map(i=>x[i]);x=(op==="A"?A:D)(y)}return x};
    let code=new Set(Array.from({length:1<<(n/2)},(_,i)=>word(encode(bits(i,n/2)))));
    assert(code.size===1<<(n/2),"rank");
    let basis=Array.from({length:n/2},(_,i)=>word(encode(bits(1<<i,n/2))));
    let d=Math.min(...[...code].filter(x=>x).map(wt)),dual=[];for(let x=0;x<1<<n;x++)if(basis.every(b=>!dot(x,b)))dual.push(x);
    assert(dual.length===code.size,"dual dim");let dp=Math.min(...dual.filter(x=>x).map(wt));stats.distanceChecks++;
    let a=n+1,b=n+2,c=n+3,nv=n+3,cs=[],depth=Array(nv+1).fill(0),gates=0;
    for(let z=1;z<8;z++)cs.push([a,b,c].map((v,i)=>(z>>i)&1?-v:v));
    function xor(v,w){assert(v!==w,"same wires");let z=++nv;gates++;depth[z]=1+Math.max(depth[v],depth[w]);for(let k=0;k<8;k++){let x=bits(k,3);if(x[2]!== (x[0]^x[1]))cs.push([v,w,z].map((q,i)=>x[i]?-q:q))}return z}
    function acc(xs){
      function tree(lo,hi){if(hi-lo===1)return {lo,hi,s:xs[lo]};let mid=(lo+hi)>>1,L=tree(lo,mid),R=tree(mid,hi);return{lo,hi,L,R,s:xor(L.s,R.s)}}
      let out=[];function walk(t,o){if(!t.L){out[t.lo]=o===null?t.s:xor(o,t.s);return}walk(t.L,o);walk(t.R,o===null?t.L.s:xor(o,t.L.s))}
      walk(tree(0,xs.length),null);return out
    }
    let ws=Array.from({length:n},(_,i)=>i+1);
    for(let {p,op} of ops.slice().reverse()){let v=op==="A"?ws.map((w,i)=>i?xor(w,ws[i-1]):w):acc(ws);let next=[];for(let j=0;j<n;j++)next[p[j]]=v[j];ws=next}
    for(let i=0;i<n;i+=2){cs.push([ws[i],-ws[i+1],a],[-ws[i],ws[i+1],a])}
    let start=cs.length;for(let i=0;i<n;i++)cs.push([-(i+1),a,b]);
    assert(cs.every(q=>q.length===3&&new Set(q.map(Math.abs)).size===3),"exact 3 distinct");
    const base=serialize(cs,nv),w=Math.ceil(Math.log2(nv+1)),header=gamma(nv).length+gamma(cs.length).length;
    let positions=Array.from({length:n},(_,i)=>header+(start+i)*3*(w+1));
    for(let x=0;x<1<<n;x++){
      let input=bits(x,n),c2=cs.map(q=>q.slice());for(let i=0;i<n;i++)c2[start+i][0]=input[i]?i+1:-(i+1);
      let s=serialize(c2,nv),raw=base.split("");for(let i=0;i<n;i++)raw[positions[i]]=String(input[i]);assert(s===raw.join(""),"one sign per bit");
      stats.signComparisons+=n;
      let parsed=parse(s),result=dpll(parsed.cs,parsed.nv);
      assert(result===code.has(x),"SAT slice mismatch "+n+" "+x+" "+d+" "+dp);
      stats.inputs++;if(result)stats.sat++;else stats.unsat++;
    }
    for(let k=0;k<128;k++){
      let reads=Array.from({length:2*n+8},()=>rng()%base.length);
      reads.push(...positions,...positions.filter(()=>rng()%2));
      let freq=new Map(),source=new Map();for(let pos of reads){freq.set(pos,(freq.get(pos)||0)+1);let i=positions.indexOf(pos);if(i>=0)source.set(i,(source.get(i)||0)+1)}
      assert([...source.values()].filter(v=>v>1).length===[...freq].filter(([j,v])=>v>1&&positions.includes(j)).length,"repeat transfer");stats.queryScheduleChecks++;
    }
    stats.templates++;stats.maxGateRatio=Math.max(stats.maxGateRatio,gates/n);stats.maxDepth=Math.max(stats.maxDepth,...depth);
  }
  return stats;
})(),null,2));
