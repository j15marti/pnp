function suffixDP(P,O,cap=16384,clock=350000){
 let W={pivots:0,xors:0,steps:0,sort:0},R=O.map(i=>P.groups[i]);function high(x){return x.toString(2).length-1}
 function insert(B,x){while(x){let k=high(x);W.pivots++;if(!B.has(k)){B.set(k,x);return}x^=B.get(k);W.xors++}}
 function member(B,x){while(x){let k=high(x);W.pivots++;if(!B.has(k))return false;x^=B.get(k);W.xors++}return true}
 let S=Array(R.length+1);S[R.length]=new Map();for(let i=R.length-1;i>=0;i--){let B=new Map(S[i+1]);for(let [v] of R[i])insert(B,v);S[i]=B}
 let A=new Map(),cut=[0];for(let i=0;i<R.length;i++){for(let [v] of R[i])insert(A,v);cut.push(A.size+S[i+1].size-S[0].size)}
 let width=Math.max(...cut);if(!member(S[0],P.offset))return {status:"NO",reason:"linear",W,width,cut};let D=new Set([0n]),peak=1,layers=[1];for(let i=0;i<R.length;i++){let T=new Set();for(let a of D)for(let [b] of R[i]){if(++W.steps>clock)return {status:"UNKNOWN",reason:"transition-cap",W,width,cut,peak,layers};let v=a^b;if(!T.has(v)&&member(S[i+1],P.offset^v))T.add(v);if(T.size>cap)return {status:"UNKNOWN",reason:"state-cap",W,width,cut,peak:Math.max(peak,T.size),layers}}D=T;peak=Math.max(peak,D.size);layers.push(D.size);if(!D.size)return {status:"NO",reason:"empty-frontier",W,width,cut,peak,layers}}
 return {status:D.has(P.offset)?"YES":"NO",reason:"completed",W,width,cut,peak,layers}
}

function spectralOrders(F){let O=new Map(),h=F.length;F.forEach((f,i)=>f.B.forEach(v=>{if(!O.has(v))O.set(v,[]);O.get(v).push(i)}));let D=F.map(f=>f.B.reduce((s,v)=>s+O.get(v).length-1,0)),M=Math.max(...D,1),z=F.map((_,i)=>BigInt(2*i-h+1)),events=0;for(let k=0;k<12;k++){let sums=new Map();for(let [v,I] of O){let a=0n;for(let i of I){events++;a+=z[i]}sums.set(v,a)}z=F.map((f,i)=>{let a=BigInt(2*M-D[i])*z[i];for(let v of f.B){a+=sums.get(v)-z[i];events++}return a})}
 let ids=F.map((_,i)=>i),s=ids.slice().sort((i,j)=>z[i]<z[j]?-1:z[i]>z[j]?1:i-j),d=ids.slice().sort((i,j)=>D[j]-D[i]||(z[i]<z[j]?-1:z[i]>z[j]?1:i-j));return {s,d,events,maxScoreBits:Math.max(...z.map(x=>(x<0n?-x:x).toString(2).length))}
}
