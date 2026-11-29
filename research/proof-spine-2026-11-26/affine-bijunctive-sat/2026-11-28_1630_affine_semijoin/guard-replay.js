function verifyGuard(C,cap=1300000){
 let F=[],M=new Map(),h=C.ids.length,work=0,trace=[],rank=0,eqs=[],tick=(n=1)=>{if(work+n>cap)throw Error("CAP");work+=n},bits=Array.from({length:h},(_,i)=>1n<<BigInt(i)),hi=x=>1n<<BigInt(x.toString(2).length-1),par=x=>{let a=0;while(x){x&=x-1n;a^=1}return a};
 for(let t of C.F){let k=t.v.join(",");if(M.has(k)){let u=M.get(k);u.a=u.a.filter(w=>t.a.includes(w))}else{let u={v:t.v.slice(),a:t.a.slice()};M.set(k,u);F.push(u)}}
 const pairs=[];for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){tick();let x=F[i].v.flatMap((v,k)=>F[j].v.includes(v)?[[k,F[j].v.indexOf(v)]]:[]);if(x.length)pairs.push([i,j,x])}
 function insert(B,x,b){while(x){tick();let k=hi(x);if(!B.has(k)){B.set(k,[x,b]);return true}let q=B.get(k);x^=q[0];b^=q[1]}return b?-1:false}
 try{for(let round=0;round<100;round++){let s=0,g=0;for(let [i,j,x] of pairs.slice().reverse()){let u=F[i],v=F[j];for(let side=0;side<2;side++){let t=side?v:u,z=side?u:v,a=t.a.filter(w=>z.a.some(q=>x.every(k=>{tick();return (w>>k[side]&1)===(q>>k[1-side]&1)})));s+=t.a.length-a.length;t.a=a;if(!a.length)return {status:"UNSAT",work,trace}}}
 let B=new Map();for(let t of F){for(let m=1;m<2**t.v.length;m++){let b=par(BigInt(t.a[0]&m));if(!t.a.every(w=>{tick();return par(BigInt(w&m))===b}))continue;let x=t.v.reduce((s,v,j)=>s|((m>>j&1)?bits[v]:0n),0n);if(insert(B,x,b)===-1)return {status:"UNSAT",work,trace}}}
 rank=B.size;eqs=[...B.values()].map(([x,y])=>[C.ids.filter((_,i)=>x&bits[i]),y]);
 // derive each coordinate as affine expression in independent free bits, lowest pivot first
 let ex=bits.map(k=>[k,0]);for(let [k,[x,b]] of [...B].sort((a,b)=>a[0]<b[0]?-1:1)){let v=bits.indexOf(k),u=x^k,z=0n,c=b;for(let j=0;j<h;j++)if(u&bits[j]){tick();z^=ex[j][0];c^=ex[j][1]}ex[v]=[z,c]}
 for(let t of F){let A=t.a.filter(w=>{let L=new Map();for(let j=0;j<t.v.length;j++){tick();let [x,b]=ex[t.v[j]];if(insert(L,x,b^(w>>j&1))===-1)return false}return true});g+=t.a.length-A.length;t.a=A;if(!A.length)return {status:"UNSAT",work,trace}}
 trace.push([s,g,rank]);if(!s&&!g)return {status:"UNKNOWN",why:"fixed point",rank,remaining:F.reduce((s,t)=>s+t.a.length,0),trace,eqs,work,tableHash:null,tables:F}}
 return {status:"UNKNOWN",why:"round cap",work,trace}}catch(e){if(e.message!=="CAP")throw e;return {status:"UNKNOWN",why:"event cap",work,trace,rank}}
}
module.exports={verifyGuard};
