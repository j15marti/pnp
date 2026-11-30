// Standalone fixed-syndrome reference, raw free-coordinate hub version. Node.js.
function reference(F,n,y,pins=[],K=1000n,hubCap=2,rankCap=16){
  const basis=new Map(), parity=x=>{let b=0;while(x){x&=x-1n;b^=1}return b}, idx=x=>x.toString(2).length-1;
  const rows=F.map((c,j)=>[c.reduce((a,l)=>a^(1n<<BigInt(Math.abs(l)-1)),0n),1^y[j]^(c.filter(l=>l<0).length%2)]).concat(pins.map(([i,b])=>[1n<<BigInt(i),b]));
  for(let [a,b] of rows){while(a){const j=idx(a);if(!basis.has(j)){basis.set(j,[a,b]);break}const [u,v]=basis.get(j);a^=u;b^=v}if(!a&&b)return {status:"EXACT",hist:new Map(),empty:true}}
  const forms=[],phase=[];let d=0;for(let j=0;j<n;j++){if(!basis.has(j)){forms.push(1n<<BigInt(d++));phase.push(0);continue}let [a,b]=basis.get(j);a^=1n<<BigInt(j);let v=0n;while(a){const t=idx(a);a^=1n<<BigInt(t);v^=forms[t];b^=phase[t]}forms.push(v);phase.push(b)}
  for(const [a,b] of rows){let v=0n,t=0;for(let j=0;j<n;j++)if((a>>BigInt(j))&1n){v^=forms[j];t^=phase[j]}if(v||t!==b)throw Error("affine certificate")}
  const coef=new Map();let constant=y.reduce((a,b)=>a+b,0);for(let i=0;i<F.length;i++)if(y[i])for(const l of F[i]){const j=Math.abs(l)-1,a=forms[j],w=(l<0?-1:1)*(phase[j]?-1:1);coef.set(a,(coef.get(a)||0)+w)}
  constant+=coef.get(0n)||0;coef.delete(0n);for(const [a,w] of coef)if(!w)coef.delete(a);
  const rankBasis=new Map();for(let a of coef.keys()){while(a){const j=idx(a);if(!rankBasis.has(j)){rankBasis.set(j,a);break}a^=rankBasis.get(j)}}
  const rank=rankBasis.size,bitset=v=>{const out=[];while(v){const j=idx(v);v^=1n<<BigInt(j);out.push(j)}return out};
  const free=new Set(Array.from({length:d},(_,i)=>i)),H=[];let mask=0n,G;
  for(;;){const parent=Array.from({length:d},(_,i)=>i);const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};const deg=new Map();
    for(const a of coef.keys()){const b=bitset(a&~mask);for(const j of b)deg.set(j,(deg.get(j)||0)+1);for(const j of b.slice(1))parent[root(j)]=root(b[0])}
    G=new Map();for(const j of free){const p=root(j);if(!G.has(p))G.set(p,[]);G.get(p).push(j)}
    if([...G.values()].every(v=>v.length<=rankCap))break;
    if(H.length>=hubCap)return {status:"UNKNOWN",d,rank,period:d-rank};
    const big=new Set([...G.values()].filter(v=>v.length>rankCap).flat());
    const j=[...big].sort((a,b)=>(deg.get(b)||0)-(deg.get(a)||0)||a-b)[0];H.push(j);mask|=1n<<BigInt(j);free.delete(j);
  }
  const cap=a=>a>K?K:a,put=(m,k,v)=>m.set(k,cap((m.get(k)||0n)+v)),conv=(a,b)=>{const h=new Map();for(const [i,c] of a)for(const [j,e] of b)put(h,i+j,c*e);return h};
  const result=new Map();for(let u=0;u<2**H.length;u++){let x=0n;for(let j=0;j<H.length;j++)if(u>>j&1)x|=1n<<BigInt(H[j]);const a=new Map();for(const [v,w] of coef){const k=v&~mask;a.set(k,(a.get(k)||0)+w*(parity(v&x)?-1:1))}let h=new Map([[constant+(a.get(0n)||0),1n]]);a.delete(0n);
    for(const g of G.values()){const gm=g.reduce((v,j)=>v|(1n<<BigInt(j)),0n), terms=[];for(const [v,w] of a)if(v&gm){if((v&gm)!==v)throw Error("split");terms.push([v,w]);a.delete(v)}const hh=new Map();for(let z=0;z<2**g.length;z++){let q=0n;for(let j=0;j<g.length;j++)if(z>>j&1)q|=1n<<BigInt(g[j]);let w=0;for(const [v,c] of terms)w+=c*(parity(v&q)?-1:1);put(hh,w,1n)}h=conv(h,hh)}
    if(a.size)throw Error("missing term");for(const [v,c] of h){if(v%4||v<0)throw Error("energy");put(result,v/4,c)}
  }
  return {status:"EXACT",hist:result,d,rank,period:d-rank,hubs:H.length};
}
function test(){
  let cases=0; const F=[[1,2,3],[-1,-2,-3],[4,5,6],[-4,-5,-6],[2,3,4],[-2,-3,-4],[5,6,1],[-5,-6,-1]];
  const truth=(l,x)=>((x>>(Math.abs(l)-1))&1)^(l<0?1:0);
  const syn=x=>F.map(c=>1^(c.reduce((s,l)=>s+truth(l,x),0)%2));
  const E=x=>F.filter(c=>!c.some(l=>truth(l,x))).length;
  for(let x=0;x<64;x++)for(const pins of [[],[[0,0]],[[0,1]]]){const y=syn(x),a=reference(F,6,y,pins,7n,2,2),h=new Map();for(let z=0;z<64;z++)if(pins.every(([i,b])=>(z>>i&1)===b)&&syn(z).join("")===y.join(""))h.set(E(z),Math.min(7,(h.get(E(z))||0)+1));if(a.status!=="EXACT"||a.hist.size!==h.size||[...h].some(([k,v])=>a.hist.get(k)!==BigInt(v)))throw Error("differential");cases++}
  return cases;
}
console.log('verified differential queries',test());
