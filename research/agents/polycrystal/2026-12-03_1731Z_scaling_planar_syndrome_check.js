// Independent finite parity-chain, exact Walsh packing and adapter checks.
function check(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const parity=x=>{let r=0;while(x){r^=1;x&=x-1}return r};
 let gadgetChecks=0;
 for(let d=1;d<=7;d++)for(let h=0;h<=1;h++){
  const n=3*d, adj=Array(n).fill(0);
  const edge=(u,v)=>{adj[u]|=1<<v;adj[v]|=1<<u};
  for(let i=0;i<d;i++){edge(3*i,3*i+1);edge(3*i,3*i+2);edge(3*i+1,3*i+2);if(i+1<d)edge(3*i+2,3*i+3)}
  const memo=new Map([[0,1]]);
  function count(mask){if(memo.has(mask))return memo.get(mask);const a=mask&-mask;let v=31-Math.clz32(a),ns=adj[v]&mask,c=0;while(ns){const b=ns&-ns;ns^=b;c+=count(mask^a^b)}memo.set(mask,c);return c}
  for(let z=0;z<(1<<d);z++){let mask=(1<<n)-1;if((d+h)%2)mask^=1<<(n-1);for(let i=0;i<d;i++)if(z>>i&1)mask^=1<<(3*i+1);assert(count(mask)===(parity(z)===h?1:0),"parity gadget");gadgetChecks++}
 }
 let seed=20261203, rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 let histChecks=0,assignments=0;
 for(let i=0;i<160;i++){
  let n=2+rnd()%7,t=rnd()%5,edges=[],rows=Array.from({length:t},()=>rnd()%(1<<n));
  for(let u=0;u<n;u++)for(let v=u+1;v<n;v++)if(rnd()%3===0)edges.push([u,v,1+rnd()%3,rnd()%2]);
  let B=1n<<BigInt(n+1), D=edges.reduce((s,e)=>s+e[2],0), hist=Array.from({length:1<<t},()=>Array(D+1).fill(0n)), f=Array(1<<t).fill(0n);
  for(let x=0;x<1<<n;x+=2){let c=0,s=0;for(let [u,v,w,p] of edges)c+=(((x>>u^x>>v)&1)!==p)?w:0;for(let j=0;j<t;j++)s|=parity(x&rows[j])<<j;hist[s][c]++;let w=B**BigInt(c);for(let a=0;a<1<<t;a++)f[a]+=parity(a&s)?-w:w;assignments++}
  for(let s=0;s<1<<t;s++){let z=0n;for(let a=0;a<1<<t;a++)z+=parity(a&s)?-f[a]:f[a];assert(z%BigInt(1<<t)===0n,"Fourier division");z/=BigInt(1<<t);for(let c=0;c<=D;c++){assert(z%B===hist[s][c],"coefficient");z/=B;histChecks++}assert(z===0n,"overflow")}
 }
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++){
  const v=(a,b,c)=>Number(a===b&&b===c);
  assert(Math.min(...[0,1].map(u=>v(a,b,u)+v(1-u,c,0)))===Number(!(a||b||c)),"adapter");
 }
 return {gadgetChecks,histChecks,assignments,adapterChecks:8};
}
console.log(JSON.stringify(check()));
