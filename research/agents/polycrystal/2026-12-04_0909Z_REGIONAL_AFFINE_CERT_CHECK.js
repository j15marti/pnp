// NLS-3: constructive affine image certificate for large rank.
// Node.js, exact BigInt labels. No truth table in the scaling controls.
const assert=(p,m)=>{if(!p)throw Error(m)};
function rankAdd(B,v){while(v){let j=v.toString(2).length-1;if(B.has(j))v^=B.get(j);else{B.set(j,v);return true}}return false}
function rank(vs){let B=new Map();for(let v of vs)rankAdd(B,v);return B.size}
function bit(x,i){return Number((x>>BigInt(i))&1n)}
function sat(x,C){return C.every(c=>c.some(([i,b])=>bit(x,i)===b))}
function lab(x,L){let a=0n;for(let i=0;i<L.length;i++)if(bit(x,i))a^=L[i];return a}
function cert(n,C,L){
  assert(sat(0n,C),"zero model");
  let reach=Array.from({length:n},(_,i)=>1n<<BigInt(i));
  for(let c of C)if(c.length===2&&c[0][1]!==c[1][1]){
    let [a,b]=c[0][1]===0?c:[c[1],c[0]];reach[a[0]]|=1n<<BigInt(b[0]);}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(bit(reach[i],j))reach[i]|=reach[j];
  let G=[],covered=0n;
  for(let i=0;i<n;i++)if(!bit(covered,i)){
    let g=0n;for(let j=0;j<n;j++)if(bit(reach[i],j)&&bit(reach[j],i))g|=1n<<BigInt(j);
    covered|=g;G.push({g,cl:reach[i],lab:lab(g,L)});
  }
  G=G.filter(g=>sat(g.cl,C));
  let hull=rank(G.map(g=>g.lab)),nonzero=G.reduce((a,g)=>a|(g.lab?g.g:0n),0n);
  let bank=[],B=new Map(),pairTests=0;
  for(let g of G){
    let v=lab(g.cl,L),ok=true;
    for(let h of bank){pairTests++;if((g.cl&h.cl&nonzero)!==0n||!sat(g.cl|h.cl,C)){ok=false;break}}
    if(ok&&rankAdd(B,v))bank.push(g);
  }
  return {hull,bank,pairTests,admitted:bank.length===hull};
}
let stats={random:0,admitted:0,independentChecks:0,scaling:[]},seed=129312;
function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>9)%n}
for(let t=0;t<400;t++){
  let n=1+rnd(8),C=[],L=Array.from({length:n},()=>BigInt(rnd(16)));
  for(let j=0,m=rnd(20);j<m;j++){let i=rnd(n),k=rnd(n);C.push([[i,0],[k,rnd(2)]])}
  let a=cert(n,C,L),S=new Set();
  for(let i=0;i<1<<n;i++)if(sat(BigInt(i),C))S.add(lab(BigInt(i),L));
  if(a.admitted){stats.admitted++;assert(S.size===2**a.hull,"full image");
    let seen=new Set();for(let i=0;i<1<<a.bank.length;i++){
      let x=0n,y=0n;for(let j=0;j<a.bank.length;j++)if((i>>>j)&1){x|=a.bank[j].cl;y^=lab(a.bank[j].cl,L)}
      assert(sat(x,C)&&lab(x,L)===y,"certificate reconstruction");seen.add(y);stats.independentChecks++;
    }assert(seen.size===S.size,"coverage");
  }stats.random++;
}
for(let d of [16,32,64,128]){
  let C=[],L=[0n];for(let i=1;i<=d;i++){C.push([[i,0],[0,1]]);L.push(1n<<BigInt(i-1))}
  let a=cert(d+1,C,L);assert(a.admitted&&a.hull===d,"scale admission");
  let x=0n,y=0n;for(let i=0;i<a.bank.length;i++)if(i%3===0){x|=a.bank[i].cl;y^=lab(a.bank[i].cl,L)}
  assert(sat(x,C)&&lab(x,L)===y,"scale reconstruction");
  stats.scaling.push({rank:d,storedClosures:a.bank.length,pairTests:a.pairTests});
}
console.log(JSON.stringify(stats));