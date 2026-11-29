/* Boolean-ring projection pilot. Run: node resultant.js compile.js benchmarks.json. Pinned inputs in report. */
const fs=require('node:fs');
function core(){
 const add=(p,q)=>{let r=new Set(p);for(let x of q)r.has(x)?r.delete(x):r.add(x);return [...r]};
 const key=p=>p.slice().sort((a,b)=>a<b?-1:a>b?1:0).map(x=>x.toString(16)).join(",");
 const norm=ps=>{const m=new Map;for(const p of ps)if(p.length)m.set(key(p),p);return [...m.values()]};
 const bits=x=>{let a=[];while(x){let b=x&-x;a.push(b);x^=b}return a};
 const deg=x=>bits(x).length;
 const support=p=>p.reduce((a,b)=>a|b,0n);
 const evalp=(p,x)=>p.reduce((a,b)=>a^Number((x&b)===b),0);
 function project(ps,x,ledger,cap){
  const mul=(p,q)=>{let z=new Set;for(const a of p)for(const b of q){ledger.products++;if(ledger.products>cap)throw Error("budget");let t=a|b;z.has(t)?z.delete(t):z.add(t)}return [...z]};
  let ab=ps.map(p=>[p.filter(m=>m&x).map(m=>m^x),p.filter(m=>!(m&x))]);
  // Invertible coefficient-row elimination; zero coefficient rows survive as b=0.
  ledger.coeffXors=(ledger.coeffXors||0); ledger.coeffScans=(ledger.coeffScans||0);
  const basis=new Map,zero=[]; const max=a=>a.reduce((u,v)=>u>v?u:v);
  let literal=ab.some(([a])=>a.length===1&&a[0]===0n);
  for(let [a,b] of ab){while(a.length){ledger.coeffScans+=a.length;let m=max(a);
    if(!basis.has(m)){basis.set(m,[a,b]);break}
    let [c,d]=basis.get(m);ledger.coeffXors++;ledger.coeffScans+=a.length+b.length+c.length+d.length;
    if(ledger.coeffScans>cap*8)throw Error("budget");
    a=add(a,c);b=add(b,d);
  }if(!a.length)zero.push(b)}
  ab=[...basis.values()];let out=zero.slice();
  ledger.coeffDependent=(ledger.coeffDependent||0)+zero.length;
  let i=ab.findIndex(([a])=>a.length===1&&a[0]===0n);
  if(i>=0&&!literal)ledger.spanPivots=(ledger.spanPivots||0)+1;
  if(i>=0){
    // Reduce a defining RHS modulo the span of coefficient-zero rows, high degree first.
    let zb=new Map; const leading=p=>p.reduce((a,b)=>deg(a)>deg(b)||(deg(a)===deg(b)&&a>b)?a:b);
    function red(p){let q=p.slice(),r=[];while(q.length){let m=leading(q);ledger.rhsScans=(ledger.rhsScans||0)+q.length;if(ledger.rhsScans>cap*8)throw Error("budget");if(zb.has(m)){q=add(q,zb.get(m));ledger.rhsXors=(ledger.rhsXors||0)+1}else{r.push(m);q=q.filter(t=>t!==m)}}return r}
    for(let p of zero){let q=red(p);if(q.length)zb.set(leading(q),q)}
    let b=red(ab[i][1]); if(key(b)!==key(ab[i][1]))ledger.rhsReduced=(ledger.rhsReduced||0)+1;
    for(let j=0;j<ab.length;j++)if(j!==i)out.push(add(ab[j][1],mul(ab[j][0],b)));
  }
  else {for(let [a,b] of ab)out.push(mul(add([0n],a),b));for(let i=0;i<ab.length;i++)for(let j=i+1;j<ab.length;j++)out.push(add(mul(ab[i][0],ab[j][1]),mul(ab[j][0],ab[i][1])))}
  return norm(out)
 }
 function spanOne(ps,x,ledger,cap){let piv=new Map;for(let p of ps){let a=p.filter(m=>m&x).map(m=>m^x);ledger.probeScans=(ledger.probeScans||0)+p.length;while(a.length){let m=a.reduce((u,v)=>u>v?u:v);ledger.probeScans+=a.length;if(ledger.probeScans>8*cap)throw Error("budget");if(m===0n)return true;if(!piv.has(m)){piv.set(m,a);break}a=add(a,piv.get(m));ledger.probeXors=(ledger.probeXors||0)+1}}return false}
 function chart(g){
  const n=g.types.length*4,p=Int32Array.from({length:n},(_,i)=>i),s=new Uint8Array(n),rank=new Uint8Array(n);
  function find(x){if(p[x]!==x){const y=p[x],r=find(y);s[x]^=s[y];p[x]=r}return p[x]}
  function join(a,b,t){let x=find(a),y=find(b),v=s[a]^s[b]^t;if(x===y){if(v)throw Error("parity contradiction");return}if(rank[x]>rank[y])[x,y]=[y,x];p[x]=y;s[x]=v;if(rank[x]===rank[y])rank[y]++}
  for(let i=0;i<g.types.length;i++)if(g.types[i]==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);
  for(const [a,b,t] of g.edges)join(a,b,t);
  const ids=new Map,rows=[];for(let i=0;i<g.types.length;i++)if(g.types[i]==="B"){let row=[];for(let j=0;j<4;j++){let u=4*i+j,r=find(u);if(!ids.has(r))ids.set(r,ids.size+1);row.push((1n<<BigInt(ids.get(r)))^BigInt(s[u]))}rows.push(row)}
  let ncar=ids.size,piv=new Map,ops=0,hi=x=>x.toString(2).length-1;
  for(const r of rows){let x=r.reduce((a,b)=>a^b,0n);while(x>1n&&piv.has(hi(x))){x^=piv.get(hi(x));ops++}if(x===1n)return {contradiction:true};if(x)piv.set(hi(x),x)}
  const free=Array.from({length:ncar},(_,i)=>i+1).filter(i=>!piv.has(i)),map=new Map(free.map((v,i)=>[v,i]));let memo=new Map([[0,1n]]);
  function expand(i){if(memo.has(i))return memo.get(i);let y=piv.has(i)?subst(piv.get(i)^(1n<<BigInt(i))):1n<<BigInt(map.get(i)+1);memo.set(i,y);return y}
  function subst(x){let y=0n;while(x){let i=hi(x);x^=1n<<BigInt(i);y^=expand(i)}return y}
  const terms=x=>bits(x).map(t=>t===1n?0n:t>>1n);
  const pol=[];for(const r of rows){let a=terms(subst(r[0]^r[1])^1n),b=terms(subst(r[0]^r[2])^1n),z=[];for(const x of a)for(const y of b)z=add(z,[x|y]);pol.push(z)}
  // root variables are free carrier bits, no source provenance used.
  function witness(word){let vals=new Map;for(const [root,i] of ids){let v=0;for(const t of terms(expand(i)))v^=Number(t===0n||(word&t)===t);vals.set(root,v)}let w=Array.from({length:n},(_,i)=>(vals.get(find(i))||0)^s[i]);for(const [a,b,t] of g.edges)if((w[a]^w[b])!==t)throw Error("edge witness");for(let i=0;i<g.types.length;i++){let a=w.slice(4*i,4*i+4);if(g.types[i]==="B"?a.reduce((a,b)=>a+b,0)!==2:a.some(x=>x!==a[0]))throw Error("vertex witness")}return w}
  return {pol:norm(pol),n:free.length,ncar,parityRank:piv.size,ops,witness,certificate:{roots:[...ids.keys()],free,forms:Array.from({length:ncar},(_,j)=>expand(j+1).toString(16))}};
 }
 function solve(pol,n,opts={}){
  const ledger={products:0,candidates:0,scannedTerms:0,eliminations:0,rejected:0,peakTerms:0,branchNodes:0,peakDegree:0,linearAdmissions:0,gaussXors:0},cap=opts.cap||1500000,trace=[];
  const maxDegree=opts.degree||4,maxTerms=opts.terms||12000,maxOcc=opts.occ||4,maxNodes=opts.nodes||256;
  const size=ps=>ps.reduce((a,p)=>a+p.length,0);
  const contradiction=ps=>ps.some(p=>p.length===1&&p[0]===0n);
  const affine=p=>p.every(m=>m===0n||(m&(m-1n))===0n);
  function linearRows(ps){let base=new Map,out=[];const greater=(a,b)=>deg(a)>deg(b)||(deg(a)===deg(b)&&a>b);for(let p of ps){p=p.slice();while(p.length){let m=p.reduce((a,b)=>greater(a,b)?a:b);if(!base.has(m)){base.set(m,p);if(affine(p)&&!affine(ps.find(q=>key(q)===key(p))||[3n]))out.push(p);break}p=add(p,base.get(m));ledger.gaussXors++;if(p.length>maxTerms||ledger.gaussXors>cap)throw Error("budget")}}return out}
  function rec(ps,depth){
   ledger.branchNodes++;if(ledger.branchNodes>maxNodes)return {status:"UNKNOWN"};
   let frames=[];
   while(true){
    ps=norm(ps);ledger.peakTerms=Math.max(ledger.peakTerms,size(ps));for(let p of ps)for(let m of p)ledger.peakDegree=Math.max(ledger.peakDegree,deg(m));
    if(contradiction(ps)){trace.push(["reject",depth]);return {status:"UNSAT"}}
    if(!ps.length){let word=0n;for(let i=frames.length-1;i>=0;i--){let [x,old]=frames[i];if(old.some(p=>evalp(p,word)))word|=x;if(old.some(p=>evalp(p,word)))throw Error("bad lift")}return {status:"SAT",word}}
    let occ=new Map;for(let i=0;i<ps.length;i++){ledger.scannedTerms+=ps[i].length;for(let x of bits(support(ps[i]))){if(!occ.has(x))occ.set(x,[]);occ.get(x).push(i)}}
    if(ledger.scannedTerms>cap*8)throw Error("budget");
    let candidates=[...occ].sort((a,b)=>a[1].length-b[1].length||(a[0]<b[0]?-1:1));
    let lin=ps.find(p=>affine(p));if(lin){let x=bits(support(lin))[0];if(x){let e=candidates.findIndex(t=>t[0]===x);candidates.unshift(candidates.splice(e,1)[0])}}
    let changed=false;
    for(const [x,idx] of candidates){if(idx.length>maxOcc&&!(lin&&(support(lin)&x))){if(!opts.wide||!spanOne(idx.map(i=>ps[i]),x,ledger,cap))continue;ledger.widePivots=(ledger.widePivots||0)+1;}ledger.candidates++;let set=new Set(idx),old=idx.map(i=>ps[i]),out=project(old,x,ledger,cap),rest=ps.filter((_,i)=>!set.has(i));if(out.some(p=>p.some(m=>deg(m)>maxDegree))||size(rest)+size(out)>maxTerms){ledger.rejected++;continue}
     ledger.eliminations++;trace.push(["elim",depth,x.toString(16),old.map(key),out.map(key)]);frames.push([x,old]);ps=rest.concat(out);changed=true;break;
    }
    if(changed)continue;
    let derived=linearRows(ps);if(derived.length){let next=norm(ps.concat(derived));if(next.length>ps.length){ledger.linearAdmissions+=next.length-ps.length;trace.push(["linear",depth,derived.map(key)]);ps=next;continue}}
    if(!opts.branch||ledger.branchNodes>=maxNodes)return {status:"UNKNOWN",residual:{variables:occ.size,rows:ps.length,terms:size(ps)}};
    let x=[...occ].sort((a,b)=>b[1].length-a[1].length||(a[0]<b[0]?-1:1))[0][0];
    trace.push(["branch",depth,x.toString(16)]);
    function assign(v){return ps.map(p=>{let r=[];for(let m of p)if(!(m&x)||v)r=add(r,[m&~x]);return r})}
    let a=rec(assign(0),depth+1),b=a.status==="SAT"?null:rec(assign(1),depth+1);
    let hit=a.status==="SAT"?a:b?.status==="SAT"?{status:"SAT",word:b.word|x}:null;
    if(hit){let word=hit.word;for(let i=frames.length-1;i>=0;i--){let [y,old]=frames[i];if(old.some(p=>evalp(p,word)))word|=y;if(old.some(p=>evalp(p,word)))throw Error("bad lift")}return {status:"SAT",word}}
    return {status:a.status==="UNSAT"&&b?.status==="UNSAT"?"UNSAT":"UNKNOWN"};
   }
  }
  let r;try{r=rec(pol,0)}catch(e){if(e.message!=="budget")throw e;r={status:"UNKNOWN",reason:"budget"}}
  if(r.status==="SAT"&&pol.some(p=>evalp(p,r.word)))throw Error("invalid model");
  return {...r,ledger,trace}
 }
 return {add,project,chart,solve,evalp,norm,bits};
}
const {chart,solve}=core(); const s=fs.readFileSync(process.argv[2],'utf8'); const compile=Function(s.slice(s.indexOf('function compile'),s.indexOf('function auditLocal'))+';return compile')(); const corpus=JSON.parse(fs.readFileSync(process.argv[3],'utf8')); const crypto=require('node:crypto'); const hash=s=>crypto.createHash('sha256').update(s).digest('hex'); for(const x of corpus.instances.filter(x=>['JOINT-24','RANDOM-3CNF-40'].includes(x.id))){const g=compile(x).network,raw=JSON.stringify(g)+'\n',c=chart(g); const out=[];for(const branch of [false,true]){const r=solve(c.pol,c.n,{cap:1500000,branch,wide:true,nodes:256});if(r.status==='SAT')c.witness(r.word);out.push({...r,word:r.word?.toString(16)});} console.log(JSON.stringify({id:x.id,sha256:hash(raw),N:raw.length*8,cnfsha:hash(x.dimacs),n:c.n,ncar:c.ncar,parityRank:c.parityRank,rows:c.pol.length,chart:c.certificate,out}));}
