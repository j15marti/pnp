function audit(){
  let seed=20261201; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}; // use high bits via separate
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
  const base=[[0,1,11],[0,1,2],[1,2,3],[2,3,4],[3,4,11],[5,6,16],[5,7,9],[6,7,8],[7,8,9],[6,8,10],[4,9,10],[10,11,12],[12,13,17],[12,13,14],[13,14,15],[14,15,16],[15,16,17],[0,5,17]];
  const tab=new Map();let baseCandidates=0;
  for(let x=0;x<1<<18;x++){let z=x,k=0;while(z){z&=z-1;k++}if(k!==6)continue;baseCandidates++;if(base.every(c=>c.reduce((s,v)=>s+((x>>v)&1),0)===1)){let a=x&1,b=(x>>6)&1; if(tab.has(2*a+b))throw Error('duplicate');tab.set(2*a+b,x);if(((x>>2)&1)!==(1-a)*b||((x>>12)&1)!==1-(a^b))throw Error('gate');}}
  if(tab.size!==4)throw Error('table');
  const bit=(x,v)=>(x>>v)&1;
  const chk=(c,s)=>{if(!c.every(row=>row.reduce((n,v)=>n+(s.has(v)?1:0),0)===1))throw Error('native check')};
  let nativeChecks=0,coverChecks=0,gameChecks=0,steps=0;const instances=[];
  function build(m){const n=54*m,c=[];for(let g=0;g<3*m;g++)for(const row of base)c.push(row.map(v=>18*g+v));
    function splice(a,x,i,b,y,j){const p=18*a+i,q=18*b+j,v=18*a+x,w=18*b+y;const u=c[p].indexOf(v),t=c[q].indexOf(w);if(u<0||t<0)throw Error('splice');c[p][u]=w;c[q][t]=v}
    for(let i=0;i<m;i++){splice(3*i,2,1,3*i+1,0,0);splice(3*i+1,12,11,3*i+2,0,0);if(i)splice(3*i-1,2,1,3*i+2,6,5)}
    const adj=Array.from({length:2*n},()=>[]);c.forEach((row,i)=>{if(new Set(row).size!==3)throw Error('simple');for(const v of row){adj[v].push(n+i);adj[n+i].push(v)}});if(adj.some(a=>a.length!==3))throw Error('degree');const seen=new Set([0]),queue=[0];for(let i=0;i<queue.length;i++)for(const v of adj[queue[i]])if(!seen.has(v)){seen.add(v);queue.push(v)}if(seen.size!==2*n)throw Error('connected');
    const guards=[42,...Array.from({length:m},(_,i)=>[54*i,54*i+6,54*i+24]).flat(),54*m-16];return {n,clauses:c,guards}
  }
  function lift(m,w,x){let carry=w,s=new Set();for(let i=0;i<m;i++){let [a,b,y]=x.slice(3*i,3*i+3),A=tab.get(2*a+b),z=bit(A,2),B=tab.get(2*z+y),M=tab.get(2*bit(B,12)+carry);for(const [g,v] of [[3*i,A],[3*i+1,B],[3*i+2,M]])for(let j=0;j<18;j++)if(bit(v,j))s.add(18*g+j);carry=bit(M,2)}return [s,carry]}
  const bad=(x,i)=>x[3*i+2]===1-(1-x[3*i])*x[3*i+1];
  for(const m of [1,2,3,4,8,16,32]){const src=build(m),lim=m<=3?2**(3*m+1):256;for(let j=0;j<lim;j++){const w=m<=3?bit(j,0):rnd(2),x=Array.from({length:3*m},(_,i)=>m<=3?bit(j,i+1):rnd(2));let [s,h]=lift(m,w,x);if(h!==Number(w===1&&Array.from({length:m},(_,i)=>bad(x,i)).every(Boolean)))throw Error('output');chk(src.clauses,s);let vals=src.guards.map(v=>Number(s.has(v)));if(vals.join('')!==[w,...x,h].join(''))throw Error('guard');nativeChecks++}
    instances.push({m,native_variables:src.n,descriptor_bits:8*JSON.stringify(src).length,theoretical_holes:2**m});
  }
  for(let m=1;m<=5;m++)for(let z=0;z<2**(3*m);z++){const x=Array.from({length:3*m},(_,i)=>bit(z,i));const graph=Array.from({length:m},(_,i)=>bad(x,i)).every(Boolean);let a=0;for(let i=0;i<m;i++)a|=x[3*i]<<i;let hit=true;for(let i=0;i<m;i++)hit&&=x[3*i]===bit(a,i)&&bad(x,i);if(hit!==graph)throw Error('cover');coverChecks++}
  function qeval(order,qs,fn,n){const v=Array(n).fill(0);function r(i){if(i===order.length)return fn(v);const j=order[i];v[j]=0;const a=r(i+1);v[j]=1;const b=r(i+1);return qs[i]==='E'?a||b:a&&b}return r(0)}
  for(let m=1;m<=4;m++)for(let z=0;z<300;z++){let o=Array.from({length:3*m},(_,i)=>i);for(let i=o.length-1;i>0;i--){let j=rnd(i+1);[o[i],o[j]]=[o[j],o[i]]}let qs=o.map(()=>rnd(2)?'E':'A');let whole=qeval(o,qs,x=>!Array.from({length:m},(_,i)=>bad(x,i)).every(Boolean),3*m);let local=false;for(let i=0;i<m;i++){const ind=o.map((v,j)=>Math.floor(v/3)===i?j:-1).filter(j=>j>=0);local||=qeval(ind.map(j=>o[j]),ind.map(j=>qs[j]),x=>!bad(x,i),3*m)}if(whole!==local)throw Error('game');gameChecks++}
  const inter=(A,B)=>new Set([...A].filter(x=>B.has(x))), proj=(A,e)=>new Set([...A].map(x=>x&(e-1))), flip=(A,e)=>new Set([...A].map(x=>x^e)), full=(A,e)=>A.size>0&&[...A].every(x=>A.has(x^e));
  function affine(A){if(!A.size)return true;const a=A.values().next().value;for(const x of A)for(const y of A)if(!A.has(x^y^a))return false;return true}
  function gen(n){if(rnd(8)===0)return new Set();let A=new Set([rnd(2**n)]),r=rnd(n+1);for(let i=0;i<r;i++){let v=rnd(2**n);A=new Set([...A,...[...A].map(x=>x^v)])}return A}
  function elim(A,holes,e,q){if(!A.size||(q==='A'&&!full(A,e)))return [new Set(),[]];const P=proj(A,e);if(q==='A'||!full(A,e))return [P,holes.map(B=>proj(B,e)).filter(B=>B.size)];const F=holes.filter(B=>full(B,e)),S=holes.filter(B=>B.size&&!full(B,e)),out=F.map(B=>proj(B,e));for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){let B=proj(inter(S[i],flip(S[j],e)),e);if(B.size)out.push(B)}const unique=new Map(out.map(B=>[[...B].sort((a,b)=>a-b).join(','),B]));return [P,[...unique.values()]]}
  for(let j=0;j<1500;j++){let n=1+rnd(6),A=gen(n),H=Array.from({length:rnd(6)},()=>inter(A,gen(n))),ok=x=>A.has(x)&&!H.some(B=>B.has(x));let truth=new Set(Array.from({length:2**n},(_,x)=>x).filter(ok));for(let i=n-1;i>=0;i--){let e=2**i,q=rnd(2)?'E':'A';let expected=new Set(Array.from({length:e},(_,x)=>x).filter(x=>q==='E'?truth.has(x)||truth.has(x+e):truth.has(x)&&truth.has(x+e)));[A,H]=elim(A,H,e,q);if(!affine(A)||H.some(B=>!affine(B)))throw Error('not affine');let got=new Set([...A].filter(x=>!H.some(B=>B.has(x))));if(got.size!==expected.size||[...got].some(x=>!expected.has(x)))throw Error('projection');truth=expected;steps++}}
  return {seed:20261201,baseCandidates,nativeChecks,coverChecks,gameChecks,affineGames:1500,steps,instances,discrepancies:0}
}
console.log(JSON.stringify(audit(),null,2));
