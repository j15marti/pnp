// Run: node check.js /path/to/pinned/benchmarks.json
function run(corpus) {
  const assert=(x,msg)=>{if(!x)throw Error(msg)};
  const bits=x=>{let a=[];while(x){let b=x&-x;a.push(b.toString(2).length-1);x^=b}return a};
  const bit=i=>1n<<BigInt(i), hi=x=>x.toString(2).length-1;
  const parity=x=>{let p=0;while(x){p^=1;x&=x-1n}return p};
  const xor=(a)=>a.reduce((x,y)=>x^y,0n);
  const add=(basis,x)=>{while(x){let k=hi(x);if(basis.has(k))x^=basis.get(k);else{basis.set(k,x);return true}}return false};
  function DSU(n){let p=Array.from({length:n},(_,i)=>i);let f=i=>p[i]===i?i:p[i]=f(p[i]);return {f,join:a=>{if(a.length)for(let i of a)p[f(i)]=f(a[0])},groups:()=>{let g=new Map();for(let i=0;i<n;i++){let k=f(i);if(!g.has(k))g.set(k,[]);g.get(k).push(i)}return [...g.values()]}}}
  function energy(C,terms,x){return C+terms.reduce((s,[m,w])=>s+w*(parity(m&x)?-1:1),0)}
  function brute(C,terms,prefix){function f(i,x){if(i===prefix.length)return energy(C,terms,x);let a=f(i+1,x),b=f(i+1,x|bit(i));return prefix[i]==="E"?Math.min(a,b):Math.max(a,b)}return f(0,0n)}
  function solve(C,terms,prefix,t,cap=12){
    let g=terms.length, d=prefix.length-t, A=[], B=[];
    for(let j=0;j<prefix.length;j++){let col=0n;for(let i=0;i<g;i++)if(terms[i][0]&bit(j))col|=bit(i);(j<d?B:A).push(col)}
    let basis=new Map();for(let a of A)add(basis,a);
    let piv=[...basis.keys()].sort((a,b)=>b-a), free=Array.from({length:g},(_,i)=>i).filter(i=>!basis.has(i)), c=free.length;
    let compress=(v,idx)=>idx.reduce((s,j,i)=>s|((v&bit(j))?bit(i):0n),0n);
    let H=Array.from({length:g},(_,j)=>{let x=bit(j);for(let p of piv)if(x&bit(p))x^=basis.get(p);return compress(x,free)});
    assert(A.every(a=>xor(bits(a).map(j=>H[j]))===0n),"HA");
    let s0=xor(terms.map(([,w],i)=>w>0?H[i]:0n));
    let U=B.map(v=>xor(bits(v).map(j=>H[j])));
    let priv=DSU(c);H.forEach(h=>priv.join(bits(h)));let parts=priv.groups();
    let all=DSU(c);parts.forEach(x=>all.join(x));
    let cols=[], owners=[];
    for(let lo=0;lo<d;){let end=lo+1;while(end<d&&prefix[end]===prefix[lo])end++;
      let b=new Map(), expr=[], count=0;
      for(let i=0;i<c;i++){
        let x=0n;for(let j=lo;j<end;j++)if(U[j]&bit(i))x|=bit(j-lo);
        let rep=0n;while(x){let k=hi(x);if(b.has(k)){let [v,r]=b.get(k);x^=v;rep^=r}else{let u=bit(count++);b.set(k,[x,rep^u]);rep=u;break}}expr.push(rep);
      }
      for(let j=0;j<count;j++){let v=0n;for(let i=0;i<c;i++)if(expr[i]&bit(j))v|=bit(i);cols.push(v);owners.push(prefix[lo]);all.join(bits(v))}
      lo=end;
    }
    let groups=all.groups(), w=Math.max(0,...parts.map(x=>x.length)), r=0;
    let plans=groups.map(idx=>{let mask=idx.reduce((m,i)=>m|bit(i),0n), b=new Map(), kept=[];for(let j=cols.length-1;j>=0;j--){let v=cols[j]&mask;if(add(b,v))kept.unshift([v,owners[j]])}r=Math.max(r,kept.length);return {idx,mask,kept}});
    let info={c,w,r,groups:groups.length,privateComponents:parts.length};
    if(w>cap||r>cap)return {...info,value:null};
    let tables=parts.map(idx=>{let mask=idx.reduce((m,i)=>m|bit(i),0n), min=new Map();H.forEach((h,j)=>{if(h&&(h&mask)){let s=Number(compress(h,idx)),v=Math.abs(terms[j][1]);min.set(s,Math.min(min.get(s)??Infinity,v))}});let D=Array(2**idx.length).fill(Infinity);D[0]=0;for(let [h,v] of min)D=D.map((x,s)=>Math.min(x,v+D[s^h]));assert(D.every(Number.isFinite),"syndrome reach");return {idx,mask,D}});
    let opt=0, leaves=0;
    for(let {mask,kept} of plans){let local=tables.filter(x=>x.mask&mask);
      function f(j,s){if(j===kept.length){leaves++;return local.reduce((v,x)=>v+x.D[Number(compress(s,x.idx))],0)}let [h,Q]=kept[j],a=f(j+1,s),b=f(j+1,s^h);return Q==="E"?Math.min(a,b):Math.max(a,b)}
      opt+=f(0,s0&mask);
    }
    return {...info,leaves,value:C-terms.reduce((s,[,w])=>s+Math.abs(w),0)+2*opt};
  }
  let seed=123456789;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  function agg(rows){let C=0,m=new Map();for(let [a,w] of rows){if(!a)C+=w;else m.set(a,(m.get(a)||0)+w)}return [C,[...m].filter(x=>x[1])]}
  function cnfEnergy(cls){let rows=[];for(let cl of cls){let p=[[0n,1]];for(let l of cl){let b=bit(Math.abs(l)-1),s=l>0?1:-1;p=p.concat(p.map(([m,w])=>[m^b,w*s]))}rows.push(...p)}return agg(rows)}
  function dpll(cls){let calls=0;function f(cs){calls++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;let l=u[0];cs=cs.filter(c=>!c.includes(l)).map(c=>c.filter(v=>v!==-l))}let l=cs.reduce((a,b)=>a.length<=b.length?a:b)[0];return f(cs.concat([[l]]))||f(cs.concat([[-l]]))}return {sat:f(cls),calls}}
  let random=0,split=0,rankGain=0,nontriv=0;
  for(let i=0;i<1800;i++){
    let n=2+rnd(7),t=1+rnd(n),g=1+rnd(11),P=Array.from({length:n-t},()=>rnd(3)===0?"A":"E").concat(Array(t).fill("E")),rows=[];
    for(let j=0;j<g;j++){let m=BigInt(1+rnd(2**n-1)),w=(1+rnd(3))*(rnd(3)===0?-1:1);rows.push([m,w])}
    let [C,terms]=agg(rows);C+=terms.reduce((s,[,w])=>s+Math.abs(w),0);
    let out=solve(C,terms,P,t),want=brute(C,terms,P);assert(out.value===want,"random "+i);random++;if(out.privateComponents>1)split++;if(out.r< n-t)rankGain++;if(out.groups>1)nontriv++;
  }
  let dense=[];
  for(let m of [2,4,8,16,32,64]){
    let n=4*m,rows=[],P=Array(m).fill("A").concat(Array(3*m).fill("E")); // last 2m private
    let tri=(start,i)=>{let v=0n;for(let j=i;j<m;j++)v|=bit(start+j);return v};
    for(let i=0;i<m;i++){let a=tri(0,i),b=tri(m,i),u=tri(2*m,i),v=tri(3*m,i);rows.push([u,-1],[v,-1],[u^v^a^b,-1])}
    let out=solve(3*m,rows,P,2*m);assert(out.value===0&&out.c===m&&out.w===1&&out.r===1,"dense");
    let rev=solve(3*m,rows,Array(m).fill("E").concat(Array(m).fill("A"),Array(2*m).fill("E")),2*m);assert(rev.value===2*m,"reverse");
    if(m<=2)assert(brute(3*m,rows,P)===out.value,"dense brute");
    dense.push({m,...out,reverse:rev.value});
  }
  let shared=[],obstruction=[];
  for(let m of [2,4,8,16,32,64]){
    let rows=[];for(let i=0;i<m;i++){let u=bit(1+2*i),v=bit(2+2*i);rows.push([u,-1],[v,-1],[u^v^1n,-1])}
    let p=["A",...Array(2*m).fill("E")],out=solve(3*m,rows,p,2*m);assert(out.value===2*m&&out.w===1&&out.r===1&&out.groups===1,"shared");shared.push({m,...out});
    rows=[];for(let i=0;i<=m;i++){let u=bit(m+2*i),v=bit(m+2*i+1),a=i<m?bit(i):(bit(m)-1n);rows.push([u,-1],[v,-1],[u^v^a,i<m?-1:1])}
    let x=solve(3*(m+1),rows,Array(3*m+2).fill("E"),2*(m+1));assert(x.w===1&&x.r===m&&x.groups===1,"obstruction");if(m<=12)assert(x.value===2,"odd dependency");obstruction.push({m,...x});
  }
  let pcm=[];
  for(let n of [4,6,8,10,12,24,48,96]){
    let rows=[];for(let i=0;i<n;i++){let a=bit(i),b=bit((i+1)%n),c=bit((i+2)%n);rows.push([0n,2],[a,-1],[b,-1],[c,-1],[a^b,1],[a^c,1],[b^c,1])}
    let [C,terms]=agg(rows),out=solve(C,terms,Array(n).fill("E"),n);
    let count=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){let x=[a,b];for(let i=2;i<n;i++)x.push(1^x[i-1]^x[i-2]);if(x.every((v,i)=>v+x[(i+1)%n]+x[(i+2)%n]===1))count++}
    assert(count===(n%3===0?3:0),"pcm recurrence");
    if(n<=12){let cnt=0;for(let x=0;x<2**n;x++)if(energy(C,terms,BigInt(x))===0)cnt++;assert(cnt===count,"pcm brute")}
    if(out.value!==null)assert((out.value===0)===(count>0),"pcm terminal");
    pcm.push({n,count,...out});
  }
  let item=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");assert(item,"corpus");
  let s=item.dimacs,h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
  assert(s.length*8===item.encoded_bits_ascii&&h.toString(16).padStart(8,"0")===item.checksum_fnv1a32,"source");
  let cls=s.trim().split("\n").filter(x=>!x.startsWith("p")&&!x.startsWith("c")).map(x=>x.trim().split(/\s+/).map(Number).filter(Boolean));
  let [C,terms]=cnfEnergy(cls),raw=solve(C,terms,Array(item.nvars).fill("E"),item.nvars),ver=dpll(cls);assert(!ver.sat,"random40");
  for(let j=0;j<256;j++){let x=BigInt(rnd(2**20))|(BigInt(rnd(2**20))<<20n),bad=cls.filter(cl=>!cl.some(l=>Boolean(x&bit(Math.abs(l)-1))===(l>0))).length;assert(energy(C,terms,x)===8*bad,"random40 energy")}
  return {random,split,rankGain,nontriv,dense,shared,obstruction,pcm,random40:{sourceBits:s.length*8,fnv:h.toString(16),terms:terms.length,...raw,...ver}};
}
console.log(JSON.stringify(run(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
