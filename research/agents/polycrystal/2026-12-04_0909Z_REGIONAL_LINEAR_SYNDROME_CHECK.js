// NLS-1/2 finite checker. Run: node file.js. No external dependencies.
// Small fixtures use exhaustive truth tables only as independent references.
// The algorithm uses transitive reachability to contract implication SCCs.
const assert=(p,m)=>{if(!p)throw Error(m)};
let seed=0xc0ffee;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function bit(x,i){return (x>>>i)&1}
function span(V){let S=new Set([0]);for(let v of V)for(let x of [...S])S.add(x^v);return S}
function xorLabel(x,L){let a=0;for(let j=0;j<L.length;j++)if(bit(x,j))a^=L[j];return a}
function sat(x,C){return C.every(c=>c.some(([i,b])=>bit(x,i)===b))}
let stats={fixtures:0,bruteModels:0,closureTests:0,sourceSubsets:0,accepted:0,hullChecks:0,rankBoundChecks:0,qbfCases:0,qbfAssignments:0,nativeClauseChecks:0};
function acquire(n,C,L,base){
  assert(sat(base,C),"base");
  const F=C.map(c=>c.map(([i,b])=>[i,b^bit(base,i)]));
  let reach=Array.from({length:n},(_,i)=>1<<i);
  for(let c of F)if(c.length===2&&c[0][1]!==c[1][1]){
    let [a,b]=c[0][1]===0?c:[c[1],c[0]];reach[a[0]]|=1<<b[0];
  }
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(bit(reach[i],k))reach[i]|=reach[k];
  let groups=[],covered=0;
  for(let i=0;i<n;i++)if(!bit(covered,i)){
    let g=0;for(let j=0;j<n;j++)if(bit(reach[i],j)&&bit(reach[j],i))g|=1<<j;
    covered|=g;groups.push({g,cl:reach[i],lab:xorLabel(g,L)});
  }
  groups=groups.filter(g=>{stats.closureTests++;return sat(g.cl,F)});
  let hull=span(groups.map(g=>g.lab)),r=Math.log2(hull.size);
  const P=new Map(),baseLab=xorLabel(base,L);
  function rec(i,mask,selected){
    stats.sourceSubsets++;
    if(!sat(mask,F))return;
    const y=base^mask,label=xorLabel(y,L);P.set(label,y);stats.accepted++;
    if(selected.size===hull.size)return;
    for(let j=i;j<groups.length;j++){
      let a=groups[j];if(selected.has(a.lab))continue;
      let next=new Set(selected);for(let v of selected)next.add(v^a.lab);
      rec(j+1,mask|a.cl,next);
    }
  }
  rec(0,0,new Set([0]));
  return {P,hull,baseLab,r,groups};
}
for(let t=0;t<500;t++){
  let n=1+rnd(8),k=1+rnd(5),base=rnd(1<<n),C=[];
  for(let j=0,m=rnd(22);j<m;j++){
    let c=Array.from({length:n===1?1:1+rnd(2)},()=>[rnd(n),rnd(2)]);
    if(!sat(base,[c]))c[0][1]=bit(base,c[0][0]);C.push(c);
  }
  let L=Array.from({length:n},()=>rnd(1<<k));
  let a=acquire(n,C,L,base),truth=new Set();
  for(let x=0;x<1<<n;x++){stats.bruteModels++;if(sat(x,C))truth.add(xorLabel(x,L));}
  assert(a.P.size===truth.size&&[...truth].every(y=>a.P.has(y)),"palette equality");
  for(let [y,x] of a.P)assert(sat(x,C)&&xorLabel(x,L)===y,"witness");
  let h=span([...truth].map(y=>y^a.baseLab));
  assert(h.size===a.hull.size&&[...h].every(y=>a.hull.has(y)),"affine hull");stats.hullChecks++;
  // Independently find an inclusion-minimal flip mask for each attained syndrome.
  for(let y of truth){
    let best=null;
    for(let x=0;x<1<<n;x++)if(sat(x,C)&&xorLabel(x,L)===y){
      let mask=x^base;
      if(best===null||mask.toString(2).replace(/0/g,"").length<best.toString(2).replace(/0/g,"").length)best=mask;
    }
    let active=a.groups.filter(g=>(best&g.g)===g.g);
    let sources=active.filter(g=>!active.some(h=>h!==g&&(h.cl&g.g)!==0));
    assert(span(sources.map(g=>g.lab)).size===2**sources.length,"source labels independent");stats.rankBoundChecks++;
  }
  stats.fixtures++;
}
// QBF selector reduction: H always has the zero model, output (u,t).
for(let t=0;t<100;t++){
  let n=3,u=1+rnd(2),m=1+rnd(3),F=[];
  for(let j=0;j<m;j++)F.push(Array.from({length:3},(_,i)=>[i,rnd(2)]));
  let H=[],L=Array.from({length:n+3*m},(_,i)=>i<u?1<<i:0);
  for(let j=0;j<m;j++)for(let a=0;a<3;a++){
    let p=n+3*j+a;L[p]=1<<(u+j);H.push([[p,0],F[j][a]]);
    for(let b=0;b<a;b++)H.push([[p,0],[n+3*j+b,0]]);
  }
  let a=acquire(L.length,H,L,0),expected=new Set();
  for(let x=0;x<1<<n;x++)for(let mask=0;mask<1<<m;mask++){
    stats.qbfAssignments++;
    if(F.every((c,j)=>!bit(mask,j)||sat(x,[c])))expected.add((x&((1<<u)-1))|(mask<<u));
  }
  assert(a.P.size===expected.size&&[...expected].every(y=>a.P.has(y)),"QBF selector image");
  assert(a.hull.size===1<<(u+m),"full hull");
  stats.qbfCases++;
}
// Native pointwise seven-clause adapter, with fixed L=1,M=2,H=3.
for(let X of [1,3])for(let Y of [1,3])for(let Z of [1,3]){
 let ok=false;
 for(let A=1;A<=3;A++)for(let B=1;B<=3;B++)for(let C=1;C<=3;C++){
   stats.nativeClauseChecks++;
   if((A>1||A>2)&&(B<3||B<2)&&(C<3||C<2)&&(1<B||1<X)&&(1<C||1<Y)&&(3>A||3>4-Z)&&(A>B||A>C))ok=true;
 }
 assert(ok===(X===3||Y===3||Z===3),"native adapter");
}
console.log(JSON.stringify(stats));