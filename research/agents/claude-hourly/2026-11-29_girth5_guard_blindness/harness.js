// Runs the UNMODIFIED closure logic of closure-shared-wheels bridge.js (pinned path below) with three
// textual hooks: (1) optional pre-admitted guard rows, (2) export of the final affine basis,
// (3) optional disabling of the one-witness SAT lift (refutation-only mode).
const fs=require("fs"),path=process.argv[2],inst=JSON.parse(fs.readFileSync(process.argv[3]));
const nolift=process.argv[4]==="nolift";
let src=fs.readFileSync(path,"utf8"); src=src.slice(src.indexOf("function bridge("),src.indexOf('const fs=require("fs")'));
const hook1=" function run(){", hook2="return {result,n,ops,epochs,trace};", hook3="if(B.size===before){";
for(const h of [hook1,hook2,hook3]) if(src.split(h).length!==2) throw Error("hook "+h);
src=src.replace(hook1," function run(){for(const g of PRE){const a=add(g);if(a<0)return 'UNSAT';}");
src=src.replace(hook2,"return {result,n,ops,epochs,B:[...B.values()].map(x=>x.toString(16))};");
if(nolift) src=src.replace(hook3,"if(B.size===before){return 'UNKNOWN';");
const bridge=new Function("PRE",src+";return bridge;");
const out=[];
for(const I of inst){
  const n=I.n+I.m, rows=I.tables.map((t,i)=>[[t[0],t[3]],[t[1],t[4]],[t[2],t[5]],I.dpair?[I.n+(i>>1),(i&1)?I.dsign[i>>1]:0]:[I.n+i,0]]);
  const bit=i=>1n<<BigInt(i), rhs=bit(n);
  const root=bridge([])(n,rows,4e8);
  // guards: every observed pair (a,b),(a,c),(b,c) of every table, plus 3m sampled non-observed pairs
  const G=[],seen=new Set();
  const push=(p,q)=>{const k=p<q?p+","+q:q+","+p;if(p!==q&&!seen.has(k)){seen.add(k);G.push([p,q]);}};
  for(const t of I.tables){push(t[0],t[1]);push(t[0],t[2]);push(t[1],t[2]);}
  let s=I.seed>>>0; const rnd=()=>{s=(1103515245*s+12345)>>>0;return s%I.n;};
  for(let k=0;k<3*I.m;k++)push(rnd(),rnd());
  const arms=G.map(([p,q])=>[0,1].map(c=>{const r=bridge([bit(p)|bit(q)|(c?rhs:0n)])(n,rows,4e8);return {result:r.result,B:r.B||null,ops:r.ops};}));
  out.push({mode:I.mode,n:I.n,m:I.m,seed:I.seed,root:{result:root.result,B:root.B,ops:root.ops},guards:G,arms});
}
process.stdout.write(JSON.stringify(out));
