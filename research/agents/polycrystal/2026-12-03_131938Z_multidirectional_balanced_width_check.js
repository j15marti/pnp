function check(){
 let seed=173012; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
 function rank(vs){let basis=new Map();for(let v of vs){while(v){let p=v.toString(2).length-1;if(basis.has(p))v^=basis.get(p);else{basis.set(p,v);break}}}return basis.size}
 const assert=(x)=>{if(!x)throw Error("assert")};
 let out=[];
 for(let n of [12,24,48,96]){
 let E=[], seen=new Set();const key=(i,j)=>Math.min(i,j)+":"+Math.max(i,j);
 for(let i=0;i<n;i++){let j=(i+1)%n;E.push([i,j]);seen.add(key(i,j))}
 let order,attempt=0;
 do{order=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=rnd(i+1);[order[i],order[j]]=[order[j],order[i]]}attempt++;if(attempt>10000)throw Error("cycle")}while(order.some((v,i)=>seen.has(key(v,order[(i+1)%n]))));
 for(let i=0;i<n;i++)E.push([order[i],order[(i+1)%n]]);
 let counts=Array(n).fill(0), F=[];
 for(let [i,j] of E){let a=counts[i]++<2?i+1:-(i+1),b=counts[j]++<2?j+1:-(j+1);F.push([a,b,n+F.length+1])}
 let L=2*n/3;
 for(let j=0;j<L;j++)for(let d=0;d<3;d++){let ids=[n+j+1,n+L+(j+d)%L+1,n+2*L+(j+2*d)%L+1];F.push(ids.map((v,k)=>k===d?v:-v))}
 let pos=Array(3*n).fill(0),neg=pos.slice(),pairs=new Set(), coeff=new Map();
 for(let C of F){assert(new Set(C.map(Math.abs)).size===3);for(let l of C)(l>0?pos:neg)[Math.abs(l)-1]++;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){let k=key(Math.abs(C[i]),Math.abs(C[j]));assert(!pairs.has(k));pairs.add(k)}for(let a=1;a<8;a++){let v=0n,c=1;for(let j=0;j<3;j++)if(a>>j&1){v|=1n<<BigInt(Math.abs(C[j])-1);c*=Math.sign(C[j])}coeff.set(v,(coeff.get(v)||0)+c)}}
 assert(pos.every((v,i)=>v===2&&neg[i]===2));let S=[...coeff].filter(([_,c])=>c).map(([v])=>v), G=E.map(([i,j])=>(1n<<BigInt(i))|(1n<<BigInt(j))), gs=new Set(G);assert(S.length===16*n);assert(G.every(v=>S.includes(v)));assert(rank(G)===n-1);
 for(let t=0;t<64;t++){let x=Array.from({length:n},()=>rnd(2)).concat(Array(2*n).fill(1));assert(F.every(C=>C.some(l=>x[Math.abs(l)-1]===(l>0?1:0))))}
 let min=Infinity,max=0;
 for(let t=0;t<30;t++){let A=[],B=[];for(let v of S)(rnd(2)?A:B).push(v);let q=rank(A)+rank(B)-rank(S),p=rank(A.filter(v=>gs.has(v)))+rank(B.filter(v=>gs.has(v)))-rank(G);assert(q>=p);min=Math.min(min,p);max=Math.max(max,p)}
 out.push({baseVertices:n,sourceVariables:3*n,clauses:F.length,characters:S.length,cycleRank:rank(G),sampledPairIntersection:[min,max],attempt});
 }
 return out
}
console.log(JSON.stringify(check(),null,2));
