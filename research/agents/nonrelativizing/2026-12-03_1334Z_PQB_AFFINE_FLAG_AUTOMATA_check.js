// Independent finite semantic checker for PQB-AFA-1. Node.js, no dependencies.
// All affine forms are bit masks, bit 0 constant, bit i+1 variable i.
// Small n only, not an asymptotic performance implementation.
function rref(rows) {
  const b = new Map();
  for (let z of rows) {
    for (const k of [...b.keys()].sort((a,b)=>b-a))
      if (z & (1<<k)) z ^= b.get(k);
    if (z===1) return null;
    if (!z) continue;
    const p=31-Math.clz32(z);
    for (const [k,v] of b) if (v&(1<<p)) b.set(k,v^z);
    b.set(p,z);
  }
  return [...b.keys()].sort((a,b)=>b-a).map(k=>b.get(k));
}
function normalize(flag) {
  const out=[];
  for (const [r,f] of flag) {
    const rows=rref(r);
    if (rows===null) break;
    if(out.length && String(rows)===String(out[out.length-1][0])) out.pop();
    out.push([rows,f]);
  }
  if(!out.length || out[0][0].length) throw Error("missing full domain");
  return out;
}
function ev(f,x) {let z=f&((x<<1)|1),v=0;while(z){z&=z-1;v^=1;}return v;}
function flagEval(flag,x) {
  for(let i=flag.length-1;i>=0;--i)
    if(flag[i][0].every(z=>!ev(z,x))) return ev(flag[i][1],x);
  throw Error("missing domain");
}
function fromProgram(p,s) {
  const rows=[],out=[];let b=0;
  for(let i=p.length-1;i>=0;--i){
    const [f0,f1]=p[i];out.push([[...rows],b^f0]);
    rows.push(f0^f1^1);b^=f0;
  }
  out.push([rows,b^s]);return normalize(out);
}
function subst(f,bit,g){return f&bit?f^bit^g:f;}
function elim(flag,bit,exists) {
  if(!exists)flag=flag.map(([r,f])=>[r,f^1]);
  const j=flag.findIndex(([r])=>r.some(z=>z&bit));
  let out;
  const orLabel=f=>f&bit?1:f;
  if(j<0)out=flag.map(([r,f])=>[r,orLabel(f)]);
  else{
    out=flag.slice(0,j).map(([r,f])=>[r,orLabel(f)]);
    const rows=flag[j][0],eq=rows.find(z=>z&bit),g=eq^bit;
    out.push([rows.filter(z=>z!==eq),1]);
    const h=subst(flag[j-1][1],bit,g^1);
    for(const [r,f] of flag.slice(j))
      out.push([[...r.map(z=>subst(z,bit,g)),h],subst(f,bit,g)]);
  }
  out=normalize(out);
  return exists?out:out.map(([r,f])=>[r,f^1]);
}
function run(p,x,s){for(const q of p)s=ev(q[s],x);return s;}
let cases=0,comparisons=0;
function check(p,n,prefix,s){
  let f=fromProgram(p,s), truth=Array.from({length:1<<n},(_,x)=>run(p,x,s));
  for(let j=n;j>=0;--j){
    if(f.length>j+1)throw Error("flag bound");
    for(let x=0;x<truth.length;++x){if(flagEval(f,x)!==truth[x])throw Error("mismatch");++comparisons;}
    if(j){
      const k=1<<(j-1),exists=!!(prefix&k);
      f=elim(f,1<<j,exists);
      truth=truth.slice(0,k).map((a,x)=>exists?(a|truth[x+k]):(a&truth[x+k]));
    }
  }
  ++cases;
}
function main(){
  for(let a=0;a<8;++a)for(let b=0;b<8;++b)for(let c=0;c<8;++c)for(let d=0;d<8;++d)
    for(let prefix=0;prefix<4;++prefix)for(let s=0;s<2;++s)check([[a,b],[c,d]],2,prefix,s);
  let seed=20261203;
  function rand(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%m;}
  for(let i=0;i<1000;++i){const n=1+rand(8),p=Array.from({length:1+rand(30)},()=>[rand(1<<(n+1)),rand(1<<(n+1))]);check(p,n,rand(1<<n),rand(2));}
  // Full-rank quadratic control: no affine restriction on any hyperplane.
  const q=x=>((x&1)&& (x&2)?1:0)^((x&4)&&(x&8)?1:0);
  let hyperplanes=0;
  for(let normal=1;normal<16;++normal)for(let c=0;c<2;++c){
    const pts=Array.from({length:16},(_,x)=>x).filter(x=>ev(normal<<1,x)===c);
    for(let a=0;a<32;++a)if(pts.every(x=>ev(a,x)===q(x)))throw Error("unexpected affine hyperplane");
    ++hyperplanes;
  }
  return {cases,comparisons,hyperplanes,discrepancies:0};
}
const result=main(); if(typeof console!=="undefined")console.log(JSON.stringify(result));