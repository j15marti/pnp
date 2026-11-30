function check(){
 const bits=(n)=>Array.from({length:1<<n},(_,i)=>Array.from({length:n},(_,j)=>(i>>j)&1));
 const truth=(c,x)=>c.some(l=>x[Math.abs(l)-1]===+(l>0));
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
 let local=0;
 for(const w of bits(3)){
  let allowed=false;
  for(const q of bits(3)){const x=w.concat(q);if(S([1,2,3],4,5,6).every(c=>truth(c,x)))allowed=true;local++;}
  if(allowed!==w.some(Boolean))throw Error('S');
  if(!P([1,2,3],4,5,6).every(c=>truth(c,w.concat([1,1,1]))))throw Error('P');
 }
 for(let v=0;v<2;v++) {
  let got=false;
  for(const q of bits(7)){
   const x=[v].concat(q);
   if(S([1,2,2],3,4,5).concat(S([1,-2,-2],6,7,8)).every(c=>truth(c,x)))got=true;
   local++;
  }
  if(got!==Boolean(v))throw Error('force');
 }
 function make(src){
  let occ=new Map, count=new Map, m=src.length;
  for(const c of src)for(const l of c)count.set(Math.abs(l),(count.get(Math.abs(l))||0)+1);
  if([...count.values()].includes(1))src=src.concat(src);
  let n=0,H=[],M=[],pad=[];
  function fresh(kind,v){M[++n]=[kind,v];return n;}
  for(const c of src) H.push(c.map(l=>{
   const o=Math.abs(l),x=fresh('v',o), a=occ.get(o)||[];a.push(x);occ.set(o,a);
   const z=x*Math.sign(l);pad.push(-z);return z;
  }));
  for(const a of occ.values())for(let j=0;j<a.length;j++){
   const x=a[j],y=a[(j+1)%a.length],g=fresh('c',1),z=fresh('c',0);if(x===y)throw Error('singleton');
   H.push([-x,y,-g]);for(const t of [z,-z])H.push(...S([g,t,t],fresh('c',1),fresh('c',0),fresh('c',0)));pad.push(-g);
  }
  for(let i=0;i<pad.length;i+=3)H.push(...P(pad.slice(i,i+3),fresh('c',1),fresh('c',1),fresh('c',1)));
  if(n!==33*src.length||H.length!==44*src.length)throw Error('size');
  const cnt=new Map, key=c=>c.slice().sort((a,b)=>a-b).join(',');
  for(const c of H){if(new Set(c.map(Math.abs)).size!==3)throw Error('distinct');for(const l of c)cnt.set(l,(cnt.get(l)||0)+1);}
  for(let x=1;x<=n;x++)if(cnt.get(x)!==2||cnt.get(-x)!==2)throw Error('balance');
  if(new Set(H.map(key)).size!==H.length)throw Error('duplicate');
  let got=new Set;
  for(const c of H){
   let q=[],yes=false;
   for(const l of c){const [k,v]=M[Math.abs(l)];if(k==='c'){if(v===+(l>0))yes=true;}else q.push(v*Math.sign(l));}
   if(!yes&&!q.some(l=>q.includes(-l)))got.add(key([...new Set(q)]));
  }
  if([...new Set(src.map(key))].sort().join(';')!==[...got].sort().join(';'))throw Error('section');
  return H.length;
 }
 let clauses=0;
 for(const b of bits(3))clauses+=make([[1,2,3].map((v,i)=>v*(b[i]?1:-1))]);
 const universe=bits(3).map(b=>[1,2,3].map((v,i)=>v*(b[i]?1:-1)));
 for(let mask=1;mask<256;mask++)clauses+=make(universe.filter((_,j)=>mask>>j&1));
 return {local,small_sources:263,projected_target_clauses:clauses};
}
console.log(JSON.stringify(check()));
