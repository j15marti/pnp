
function spectral(q,limit=300000){
 let G=q.chartFactors,inc=new Map(),cols=G.map(f=>f.v.map(()=>0n)),tag=0,events=0;
 const tick=(n=1)=>{events+=n;if(events>limit)throw Error("CAP")};
 G.forEach((f,i)=>f.v.forEach((v,j)=>{if(!inc.has(v))inc.set(v,[]);inc.get(v).push([i,j])}));
 for(let L of inc.values())for(let j=1;j<L.length;j++){let b=1n<<BigInt(tag++);for(let [i,l] of [L[0],L[j]])cols[i][l]^=b}
 let D=G.map((f,i)=>f.a.map(w=>f.v.reduce((s,_,j)=>s^((w&(1<<j))?cols[i][j]:0n),0n)));
 let H=[],results=[],rankCheck=0;
 function red(x,B=H){for(let [p,v] of B){tick();if(x&p)x^=v}return x}
 function add(x){x=red(x);if(!x)return false;H.push([x&-x,x]);return true}
 function group(ids){
  let U=[0n];for(let i of ids){let V=[...new Set(D[i].map(x=>red(x)))],T=[];if(U.length*V.length>4096)return null;for(let a of U)for(let b of V){tick();T.push(a^b)}U=[...new Set(T)]}
  let v0=U[0],P=[],coords=[];
  function coord(x){let z=0;for(let [p,v,b] of P){tick();if(x&p){x^=v;z^=b}}if(x){let bit=1<<P.length;if(P.length>=12)return null;P.push([x&-x,x,bit]);z^=bit}return z}
  for(let v of U){let z=coord(v^v0);if(z===null)return null;coords.push(z)}
  let W=new Int32Array(1<<P.length);for(let z of coords)W[z]=1;
  for(let l=1;l<W.length;l*=2)for(let i=0;i<W.length;i+=2*l)for(let j=i;j<i+l;j++){tick();let a=W[j],b=W[j+l];W[j]=a+b;W[j+l]=a-b}
  let B=[];for(let i=0;i<W.length;i++)if(W[i]){let v=i;for(let [p,w] of B){tick();if(v&p)v^=w}if(v)B.push([v&-v,v])}
  const par=x=>{let z=0;while(x){x&=x-1;z^=1}return z};
  let S=new Set(coords),periods=[];
  for(let h of coords){let good=B.every(([_,w])=>{tick();return par(h&w)===0}),direct=coords.every(x=>{tick();return S.has(x^h)});if(good!==direct)throw Error("Walsh disagreement");if(good&&h){let word=0n;P.forEach(([,v,b])=>{if(h&b)word^=v});periods.push(word)}}
  return {size:U.length,localRank:P.length,spectralRank:B.length,periodDim:P.length-B.length,periods}
 }
 try{
  // root trigger: singles, then selected adjacent pairs; after each certified quotient recheck exact local spectral support.
  for(let i=0;i<G.length;i++){let z=group([i]);if(z)results.push({stage:"initial",ids:[i],size:z.size,localRank:z.localRank,spectralRank:z.spectralRank,periodDim:z.periodDim})}
  for(let h of q.history){let z=group(h.ids);if(!z)throw Error("admitted spectral support too wide");let v=red(BigInt("0x"+h.h));if(!z.periods.includes(v))throw Error("spectral replay rejected");if(!add(v))throw Error("dependent");rankCheck++;results.push({stage:"replay",ids:h.ids,localRank:z.localRank,spectralRank:z.spectralRank,periodDim:z.periodDim})}
  let pair=new Set();for(let L of inc.values())for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){let a=L[i][0],b=L[j][0];if(a!==b)pair.add(Math.min(a,b)+","+Math.max(a,b))}
  for(let k of pair){let ids=k.split(",").map(Number),z=group(ids);if(z)results.push({stage:"post-quotient-pair",ids,size:z.size,localRank:z.localRank,spectralRank:z.spectralRank,periodDim:z.periodDim})}
 }catch(e){if(e.message!=="CAP")throw e;return {events,rankCheck,capped:true,results}}
 return {events,rankCheck,capped:false,results}
}

module.exports={spectral};
