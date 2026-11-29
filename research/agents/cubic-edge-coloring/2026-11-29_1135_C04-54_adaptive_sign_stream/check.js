function check54(){
  const assert=(v)=>{if(!v)throw Error("assertion failed")};
  const rank=(a)=>{const b=new Map();for(let x of a){while(x){let p=x.toString(2).length-1;if(b.has(p))x^=b.get(p);else{b.set(p,x);break}}}return b.size};
  const comps=(n,E)=>{let p=Array.from({length:n},(_,i)=>i);function f(i){while(p[i]!==i)i=p[i];return i}for(let [u,v] of E)p[f(u)]=f(v);return new Set(p.map((_,i)=>f(i))).size};
  const lam=(n,E,I)=>{let A=E.filter((_,i)=>I.has(i)),B=E.filter((_,i)=>!I.has(i));let m=F=>F.map(([a,b])=>(1n<<BigInt(a))^(1n<<BigInt(b)));let l=rank(m(A))+rank(m(B))-(n-1);assert(l===n+1-comps(n,A)-comps(n,B));let d=Array(n).fill(0),e=Array(n).fill(0);for(let [u,v] of A){d[u]++;d[v]++}for(let [u,v] of B){e[u]++;e[v]++}let s=d.filter((x,i)=>x&&e[i]).length;if(A.length>=2&&B.length>=2)assert(6*(l-1)>=s);return l};
  let n=5,E=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)E.push([i,j]);
  let W=Array.from({length:1<<(n-1)},(_,x)=>E.map(([u,v])=>((x>>u)^(x>>v))&1));
  let residual=(I,J,s)=>[...new Set(W.filter(w=>I.every(i=>w[i]===s[i])).map(w=>J.map(i=>w[i]).join("")))].sort().join(",");
  let cuts=0,adaptive=0;
  for(let a=0;a<1<<E.length;a++){let I=E.map((_,i)=>i).filter(i=>(a>>i)&1),J=E.map((_,i)=>i).filter(i=>!((a>>i)&1)),l=lam(n,E,new Set(I)),C=new Map();for(let s of W){let r=residual(I,J,s);C.set(r,(C.get(r)||0)+1)}assert(C.size===2**l);for(let v of C.values())assert(v*2**l===W.length);cuts++}
  for(let seed=0;seed<32;seed++){let paths=W.map(s=>{let A=[],R=E.map((_,i)=>i),z=seed+1;while(R.length){let i=R.splice(z%R.length,1)[0];A.push(i);z=(3*z+5*i+11*s[i]+1)%65521}return A});for(let t=1;t<E.length;t++){let C=new Map();for(let k=0;k<W.length;k++){let I=paths[k].slice(0,t).sort((a,b)=>a-b),J=E.map((_,i)=>i).filter(i=>!I.includes(i)),r=I.join(".")+";"+residual(I,J,W[k]);let p=C.get(r)||{I,count:0};p.count++;C.set(r,p)}for(let {I,count} of C.values()){assert(count*2**lam(n,E,new Set(I))<=W.length);adaptive++}}}
  let ring=[];for(let n of [5,7,11,17,31,64,127,256]){let E=[],D=[];for(let j of [1,2])for(let i=0;i<n;i++){let v=(i+j)%n;E.push([Math.min(i,v),Math.max(i,v)]);D.push(j)}let A=new Set(),s=0,p=0;for(let i=0;i<E.length;i++){A.add(i);let l=lam(n,E,A);s+=l;p=Math.max(p,l)}if(n%2)assert(s===n*n-1&&p===n-1);let order=E.map((_,i)=>i).sort((a,b)=>E[a][0]-E[b][0]||E[a][1]-E[b][1]);A=new Set();let lex=0;for(let i of order){A.add(i);lex=Math.max(lex,lam(n,E,A))}assert(lex<=4);ring.push({n,blocked_peak:p,blocked_sum:s,lex_peak:lex})}
  return {cuts,adaptive,ring};
}
console.log(JSON.stringify(check54(),null,2));
