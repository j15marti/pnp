function fiber(D,trace){
 let ops=0;const B=trace.map(({v})=>{let x=BigInt("0x"+v);return [1n<<BigInt(x.toString(2).length-1),x]});
 const red=x=>{for(const [p,v] of B){ops++;if(x&p)x^=v}return x};
 let t=0n;const R=D.map(A=>{t^=A[0];return [...new Set(A.map(x=>red(x^A[0])))]});t=red(t);
 if(R.some(A=>A.length!==3||A[0]!==0n))throw Error("triangle hypotheses");
 const columns=R.flatMap(A=>A.slice(1)),piv=new Map(),nulls=[];
 function eliminate(v,w){for(const [p,[x,y]] of piv){ops++;if(v&p){v^=x;w^=y}}return [v,w]}
 columns.forEach((x,j)=>{let [v,w]=eliminate(x,1n<<BigInt(j));if(v)piv.set(1n<<BigInt(v.toString(2).length-1),[v,w]);else nulls.push(w)});
 let [left,part]=eliminate(t,0n);if(left)return {terminal:"NO",reason:"outside global affine hull",ops};
 const dirs=R.map(A=>[A[1],A[2],A[1]^A[2]]),idx=new Map();
 dirs.forEach((A,i)=>A.forEach(x=>{if(!idx.has(x))idx.set(x,[]);idx.get(x).push(i)}));
 const pairs=new Set();for(let ids of idx.values())for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)pairs.add(ids[i]+":"+ids[j]);
 function project(w,ids){let s=0n;for(let i of ids){ops++;if(w&(1n<<BigInt(2*i)))s^=R[i][1];if(w&(1n<<BigInt(2*i+1)))s^=R[i][2]}return s}
 function check(ids){
  const a=project(part,ids),P=new Set([0n]);for(let w of nulls){let x=project(w,ids);if(!P.has(x))for(let y of [...P])P.add(x^y)}
  let C=[0n];for(let i of ids)C=[...new Set(C.flatMap(x=>R[i].map(y=>x^y)))];
  const allowed=C.filter(x=>P.has(x^a)),r=allowed.length?new Set(allowed.map(x=>x^allowed[0])):new Set();
  // Exact affine test, including empty and singleton.
  let affine=allowed.length>0&&[...r].every(x=>[...r].every(y=>r.has(x^y)));
  return {ids,ambientSupport:C.length,linearFiber:P.size,allowed:allowed.length,affine,filtered:C.length-allowed.length,part:a.toString(16),fiber:[...P].map(x=>x.toString(16)),support:allowed.map(x=>x.toString(16))};
 }
 const singles=R.map((_,i)=>check([i])),ps=[...pairs].map(k=>check(k.split(":").map(Number)));
 function summary(A){let hist={};for(let x of A){let k=`${x.ambientSupport}/${x.linearFiber}/${x.allowed}/${x.affine}`;hist[k]=(hist[k]||0)+1}return {count:A.length,hist,productive:A.filter(x=>x.filtered>0).length,affine:A.filter(x=>x.affine).length}}
 return {rank:piv.size,kernel:nulls.length,ops,singles:summary(singles),pairs:summary(ps),examples:ps.filter(x=>x.filtered||x.affine).slice(0,20),terminal:"UNKNOWN"};
}
module.exports={fiber};
