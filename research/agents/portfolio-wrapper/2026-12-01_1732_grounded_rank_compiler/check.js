// Exact finite checks. Run node check.js. No solver-performance claim.
{
const monotone=[0,8,10,12,14,15];
const evalGate=(f,ds,x)=> (f>>(((x>>ds[0])&1)+2*((x>>ds[1])&1)))&1;
function sync(fs,ds){let x=0;for(let t=0;t<=fs.length;t++){let y=0;for(let i=0;i<fs.length;i++)y|=evalGate(fs[i],ds[i],x)<<i;if(y===x)return x;if((x&~y)!==0)throw Error("nonmonotone");x=y;}throw Error("clock")}
function rankUnion(fs,ds){let union=0,visits=0;function visit(x){visits++;union|=x;for(let i=0;i<fs.length;i++)if(!(x>>i&1)&&evalGate(fs[i],ds[i],x))visit(x|1<<i)}visit(0);return [union,visits]}
function reset(fs,ds,old,e){let cone=1<<e;for(;;){let c=cone;for(let i=0;i<fs.length;i++)if(ds[i].some(j=>(cone>>j)&1))c|=1<<i;if(c===cone)break;cone=c}let x=old&~cone;for(let t=0;t<=fs.length;t++){let y=x&~cone;for(let i=0;i<fs.length;i++)if(cone>>i&1)y|=evalGate(fs[i],ds[i],x)<<i;if(y===x)return x;x=y}throw Error("reset clock")}
let tests=0,edits=0,rankVisits=0,stale=0;
const ds=[[1,2],[0,2],[0,1]];
for(const a of monotone)for(const b of monotone)for(const c of monotone){let fs=[a,b,c],x=sync(fs,ds),[y,v]=rankUnion(fs,ds);if(x!==y)throw Error("rank mismatch");tests++;rankVisits+=v;for(let e=0;e<3;e++)for(const f of monotone){let gs=fs.slice();gs[e]=f;let z=sync(gs,ds);if(reset(gs,ds,x,e)!==z)throw Error("edit mismatch");edits++;let fx=0;for(let i=0;i<3;i++)fx|=evalGate(gs[i],ds[i],x)<<i;if(fx===x&&z!==x)stale++}}
let seed=123456789;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};let randomTests=0,randomEdits=0;
for(let t=0;t<1000;t++){let n=1+rng(6),d=Array.from({length:n},()=>[rng(n),rng(n)]),f=Array.from({length:n},()=>monotone[rng(6)]),x=sync(f,d),[y,v]=rankUnion(f,d);if(x!==y)throw Error("random rank");rankVisits+=v;randomTests++;for(let e=0;e<n;e++){let g=f.slice();g[e]=monotone[rng(6)];if(reset(g,d,x,e)!==sync(g,d))throw Error("random edit");randomEdits++}}
console.log({tests,edits,randomTests,randomEdits,rankVisits,stale});
}
{
let seed=7291;const rng=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
let tests=0,monotoneChecks=0,partialChecks=0;
function tableValue(g,v){let ans=g.q==="E"?0:1;for(let w=0;w<2;w++){let val=g.q==="E"?1:0;for(let z=0;z<2;z++){const a=(g.table>>(v+4*w+8*z))&1;val=g.q==="E"?val&a:val|a}ans=g.q==="E"?ans|val:ans&val}return ans}
function pos(g,rs){if(rs.some(x=>!x))return 0;for(let v=0;v<4;v++){if(rs.every((x,i)=>x&(1<<((v>>i)&1)))&&tableValue(g,v))return 1}return 0}
function neg(g,rs){if(rs.some(x=>!x))return 0;for(let v=0;v<4;v++){if(rs.every((x,i)=>x===3?false:x===(1<<((v>>i)&1)))&&tableValue(g,v))return 0}return 1}
for(let t=0;t<500;t++){
 let g={q:rng(2)?"E":"A",table:rng(65536)};
 for(let a=0;a<4;a++)for(let b=0;b<4;b++){
  const x=[a,b],v=(a===2?1:0)+(b===2?2:0);if(a!==3&&b!==3){if((a&&b)?(pos(g,x)!==tableValue(g,v)||neg(g,x)!==1-tableValue(g,v)):(pos(g,x)||neg(g,x)))throw Error("partial");partialChecks++}
  for(let c=0;c<4;c++)for(let d=0;d<4;d++)if((a&c)===a&&(b&d)===b){if(pos(g,x)>pos(g,[c,d])||neg(g,x)>neg(g,[c,d]))throw Error("monotonicity");monotoneChecks++}
 }
 let n=5,gs=Array.from({length:n},(_,i)=>({q:rng(2)?"E":"A",table:rng(65536),deps:[rng(i+2),rng(i+2)]})),values=[rng(2),rng(2)],rs=values.map(v=>1<<v).concat(Array(n).fill(0));
 for(const h of gs){const v=values[h.deps[0]]+2*values[h.deps[1]];values.push(tableValue(h,v))}
 for(let round=0;round<n;round++){const next=rs.slice();gs.forEach((h,i)=>{let d=h.deps.map(j=>rs[j]);next[i+2]=(pos(h,d)<<1)|neg(h,d)});rs=next}
 if(rs.some((r,i)=>r!==(1<<values[i])))throw Error("DAG");tests++;
}
console.log({tests,monotoneChecks,partialChecks});
}
{
const fs=[0,8,10,12,14,15],ds=[[1,2],[0,2],[0,1]];const ev=(f,d,x)=>(f>>(((x>>d[0])&1)+2*((x>>d[1])&1)))&1;let count=0,valid=0;
for(const a of fs)for(const b of fs)for(const c of fs){const f=[a,b,c];let x=0;for(let t=0;t<4;t++){let y=0;for(let i=0;i<3;i++)y|=ev(f[i],ds[i],x)<<i;if(y===x)break;x=y}let union=0;
for(let r=0;r<64;r++){const ranks=[r&3,(r>>2)&3,(r>>4)&3];let ok=true,sel=0;for(let i=0;i<3;i++){if(!ranks[i])continue;sel|=1<<i;let z=0;for(const j of ds[i])if(ranks[j]&&ranks[j]<ranks[i])z|=1<<j;if(!ev(f[i],ds[i],z))ok=false}count++;if(ok){valid++;union|=sel;if(sel&~x)throw Error("unsound")}}if(union!==x)throw Error("incomplete")}
console.log({count,valid});
}
