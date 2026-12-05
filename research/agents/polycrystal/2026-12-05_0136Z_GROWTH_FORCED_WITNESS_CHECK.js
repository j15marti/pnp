function check(){
 let tests=0,hostile=0,witness=0;
 for(let mask=0;mask<16;mask++){
  // Four input rows and one Boolean gate given its truth table.
  // Represent output and complement as fixed-size monotone DNF over dual rails.
  let g=22,D=g+1,X=2*g+1,C=[],n=0,outputs=[];
  function pair(deps=[]){let a=n;n+=2;for(let v=a;v<a+2;v++)for(const [b,c] of deps)C.push([v,b,c]);return [a,a+1]}
  let chain=[];for(let j=0;j<X;j++)chain.push(pair(j?[chain[j-1]]:[]))
  for(let a=0;a<4;a++){
   const R=[];function constant(b){return pair(b?[]:[chain[D-2]])}
   for(let bit=0;bit<2;bit++)R.push([constant(!(a>>bit&1)),constant(!!(a>>bit&1))])
   let terms=[[],[]];
   for(let b=0;b<4;b++){let p=R[0][b&1],q=R[1][b>>1];let t=pair([p,q]);terms[mask>>b&1].push(t)}
   function orAll(l){if(!l.length)return constant(false);while(l.length>1){let p=l.shift(),q=l.shift();l.push(pair([[p[0],q[0]]]))}return l[0]}
   let neg=orAll(terms[0]),pos=orAll(terms[1]),r=pair([[neg[0],pos[0]]]);outputs.push([pos[0],neg[0],!!(mask>>a&1)]);
   for(let k=0;k<g;k++)r=pair([r])
  }
  function least(pin=-1){let r=Array(n).fill(1);if(pin>=0)r[pin]=D;for(let iter=0;iter<=X+1;iter++){let ch=false;for(let [a,b,c] of C){let z=Math.max(r[a],Math.min(X+1,1+Math.min(r[b],r[c])));if(z!==r[a]){r[a]=z;ch=true}}if(!ch||r.includes(X+1))break}return r}
  let r=least();if(Math.max(...r)!==X)throw Error("height");tests++;
  if(!C.every(([a,b,c])=>r[a]>r[b]||r[a]>r[c]))throw Error("witness");witness+=C.length;
  for(let [u,v,b] of outputs){if((r[u]<=g)!==b||(r[v]<=g)===b)throw Error("rank");if(!least(b?u:v).includes(X+1))throw Error("hostile");hostile++}
 }
 return {tests,hostile,witness}
}
console.log(JSON.stringify(check()));
