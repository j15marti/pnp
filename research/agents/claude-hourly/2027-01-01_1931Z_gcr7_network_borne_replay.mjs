// Independent replay of Grok GCR-7 network-borne reduction, with exact spec semantics
// (r=1, F=1, P=0, f=0, G=0 => alpha=0; per-site entries; H = XOR of final lanes).
function rng(s){return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;}}
const R=rng(12345);
function build(n,clauses){
  const m=clauses.length; let W=n+2*m+5; if(W%2===0)W++;
  const ops=[]; const md=v=>((v%W)+W)%W;
  const cp=i=>ops.push({i,x:0,y:0,z:1});
  const T=(i,k)=>{const mm=md(k-i); if(mm===0) throw 'self'; if(mm===1){cp(i);return;} const j=md(i+Math.floor(mm/2)); T(i,j);T(j,k);T(i,j);T(j,k);};
  const sw=(a,b)=>{T(a,b);T(b,a);T(a,b);};
  const tof=(c,a,b)=>{ if(new Set([a,b,c]).size<3) throw 'nondistinct';
    // move a->c+1, b->c+2 by swaps, tracking positions
    const pos=new Map(); const s=[]; let pa=a,pb=b;
    if(pa!==md(c+1)){s.push([pa,md(c+1)]); if(pb===md(c+1)) pb=pa; pa=md(c+1);}
    if(pb!==md(c+2)){ if(md(c+2)===c) throw 'x'; s.push([pb,md(c+2)]);}
    for(const [p,q] of s){ if(p===c||q===c) throw 'swap hits target'; sw(p,q);} ops.push({i:c,x:0,y:1,z:0}); for(const [p,q] of s.slice().reverse()) sw(p,q);};
  const not=i=>ops.push({i,x:1,y:0,z:0});
  const inj=(i,k)=>ops.push({i,x:{lit:k},y:0,z:0});
  for(let k=0;k<n;k++) inj(k,k);
  const cl=c=>n+c,tmp=n+m,acc=c=>n+m+1+c,Rr=n+2*m+1,O=n+2*m+2;
  clauses.forEach((cls,c)=>{const flip=l=>{if(l>0)not(l-1)}; cls.forEach(flip);
    tof(tmp,Math.abs(cls[0])-1,Math.abs(cls[1])-1); tof(cl(c),tmp,Math.abs(cls[2])-1); tof(tmp,Math.abs(cls[0])-1,Math.abs(cls[1])-1);
    cls.forEach(flip); not(cl(c));});
  T(acc(0),cl(0)); for(let c=1;c<m;c++) tof(acc(c),acc(c-1),cl(c)); T(Rr,acc(m-1));
  const fwd=ops.slice(); T(O,Rr); for(const o of fwd.slice().reverse()) ops.push(o);
  return {W,ops,O};
}
function sim(W,ops,om){ let S=new Array(W).fill(0); const ev=e=>typeof e==='number'?e:om[e.lit];
  for(const o of ops){ const N=new Array(W); for(let i=0;i<W;i++){ // every site evaluated; inactive sites have u=0
      let u=(i===o.i)?1:0; const a=S[(i+1)%W],b=S[(i+2)%W];
      const A=u?(ev(o.x)^(a&ev(o.z))^(a&b&ev(o.y))):0; N[i]=S[i]^(u&A);} S=N;}
  return S; }
let tests=0,bad=0,badClean=0,mW=0,mD=0;
for(let t=0;t<60;t++){ const n=3+(t%4), m=1+(t%5);
  const clauses=Array.from({length:m},()=>{const vs=[...Array(n).keys()].sort(()=>R()-0.5).slice(0,3); return vs.map(v=>(v+1)*(R()<0.5?1:-1));});
  const {W,ops,O}=build(n,clauses); mW=Math.max(mW,W); mD=Math.max(mD,ops.length);
  for(let w=0;w<(1<<n);w++){const om=[...Array(n)].map((_,k)=>(w>>k)&1);
    const truth=clauses.every(c=>c.some(l=>l>0?om[l-1]===1:om[-l-1]===0))?1:0;
    const S=sim(W,ops,om); const H=S.reduce((p,v)=>p^v,0); tests++; if(H!==truth)bad++;
    if(S.some((v,i)=>i!==O&&v!==0)||S[O]!==truth) badClean++;}}
console.log({tests,bad,badClean,mW,mD});
