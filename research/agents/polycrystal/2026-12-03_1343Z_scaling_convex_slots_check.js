(function check(){
 let state=20261203;const rnd=n=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state%n};
 const val=(l,x)=>((x>>(Math.abs(l)-1))&1)^(l<0?1:0);
 const count=x=>{let n=0;while(x){n+=x&1;x>>>=1}return n};
 const compare=(F,n)=>{
  let opt=Infinity;for(let x=0;x<1<<n;x++)opt=Math.min(opt,F.reduce((z,[L,f])=>z+f[L.reduce((a,l)=>a+val(l,x),0)],0));
  let adj=[],mand=[],occ=Array.from({length:n+1},()=>[]),base=0;
  function node(m){let a=adj.length;adj.push([]);mand.push(m);return a}
  function edge(a,b,c){adj[a].push([b,c]);adj[b].push([a,c])}
  for(let [L,f] of F){base+=f[0];let S=L.map(()=>node(false));for(let l of L){let a=node(true);occ[Math.abs(l)].push([a,l<0]);for(let j=0;j<S.length;j++)edge(a,S[j],f[j+1]-f[j])}}
  for(let o of occ){if(o.length===1)edge(o[0][0],node(false),0);if(o.length===2){let [[a,s],[b,t]]=o;if(s===t)edge(a,b,0);else{let z=node(true);edge(a,z,0);edge(b,z,0)}}}
  let memo=new Map();function go(mask){if(memo.has(mask))return memo.get(mask);let a=mand.findIndex((m,i)=>m&&!(mask&(1<<i)));if(a<0)return 0;let z=Infinity;for(let [b,c] of adj[a])if(!(mask&(1<<b)))z=Math.min(z,c+go(mask|(1<<a)|(1<<b)));memo.set(mask,z);return z}
  if(adj.length>=31)throw Error("mask size");if(opt!==base+go(0))throw Error("matching disagreement");
 };
 let trials=240;for(let t=0;t<trials;t++){let n=2+rnd(3),A=Array.from({length:n},(_,i)=>i+1).flatMap(x=>[x,x]),F=[];while(A.length){let pool=[...new Set(A)],d=1+rnd(Math.min(3,pool.length)),L=[];for(let j=0;j<d;j++){let i=rnd(pool.length),v=pool.splice(i,1)[0];A.splice(A.indexOf(v),1);L.push(rnd(2)?v:-v)}let delta=L.map(()=>rnd(15)-7).sort((a,b)=>a-b),f=[rnd(7)-3];for(let z of delta)f.push(f.at(-1)+z);F.push([L,f])}compare(F,n)}
 let local=0;for(let q=0;q<16;q++)for(let U=0;U<16;U++){let a=count(q&U),b=count(U)-a,c=0;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){let u=(U>>i)&1,v=(U>>j)&1;if(u!==v)c++;else if(u&&v&&(((q>>i)^(q>>j))&1)===0)c+=2}if(c!==3*(a+b)-2*a*b|| (a+b>0&&c<3))throw Error("local cut");local++}
 let E=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)E.push([i,j]);let masks=0;for(let U=1;U<1<<10;U++){let touched=new Set();for(let i=0;i<10;i++)if(U>>i&1)for(let v of E[i])touched.add(v);if(count(U)>1&&touched.size<3)throw Error("overlap");masks++}
 let optimum=[];for(let flip=0;flip<2;flip++){let best=99;for(let x=0;x<1<<10;x++){let z=0;for(let i=0;i<5;i++){let L=E.map((e,j)=>e.includes(i)?j+1:0).filter(Boolean);if(flip&&i===0)L[0]*=-1;let k=L.reduce((a,l)=>a+val(l,x),0);z+=[4,1,0,1,4][k]}best=Math.min(best,z)}optimum.push(best)}if(optimum.join()!= "0,1")throw Error("pair");
 return {trials,local_cut_checks:local,nonempty_subsets:masks,paired_K5_factor_graph_exhaustive_optima:optimum};
})();
// To print results: node -e 'console.log(eval(require("fs").readFileSync(process.argv[1],"utf8")))' FILE
