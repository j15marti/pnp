function close(C,mode,reverse=false,cap=1800000){
 const h=C.ids.length,M=new Map(),F=[],bits=Array.from({length:h},(_,i)=>1n<<BigInt(i)),par=x=>{let n=0;while(x){x&=x-1n;n^=1}return n};let work=0,round=0,rank=0,firstRank=0,trace=[],basis=new Map(),initial=0;
 const tick=(n=1)=>{if(work+n>cap)throw Error("CAP");work+=n};
 function put(B,x,y){while(x){tick();let k=x&-x;if(!B.has(k)){B.set(k,[x,y]);return true}let z=B.get(k);x^=z[0];y^=z[1]}return y?-1:false}
 function hull(t){let out=[];if(!t.a.length)return null;for(let m=1;m<2**t.v.length;m++){let b=par(BigInt(t.a[0]&m)),ok=true;for(let w of t.a){tick();if(par(BigInt(w&m))!==b){ok=false;break}}if(ok){let x=0n;t.v.forEach((v,j)=>{if(m&(1<<j))x|=bits[v]});out.push([x,b])}}return out}
 const order=()=>reverse?F.slice().reverse():F;
 for(let t of C.F){let k=t.v.join(":");if(M.has(k)){let u=M.get(k);u.a=u.a.filter(w=>t.a.includes(w));}else{let u={v:t.v.slice(),a:t.a.slice()};M.set(k,u);F.push(u)}}
 initial=F.reduce((s,t)=>s+t.a.length,0);
 const pairs=[];for(let i=0;i<F.length;i++)for(let j=i+1;j<F.length;j++){let u=F[i],v=F[j],x=[],y=[];for(let k=0;k<u.v.length;k++){let l=v.v.indexOf(u.v[k]);if(l>=0){x.push(k);y.push(l)}}if(x.length)pairs.push([u,v,x,y])}
 function key(w,p){let z=0;p.forEach((j,i)=>z|=((w>>j)&1)<<i);tick(p.length+1);return z}
 function semijoin(){let n=0;for(let [u,v,x,y] of reverse?pairs.slice().reverse():pairs){let a=new Set(v.a.map(w=>key(w,y))),b=new Set(u.a.map(w=>key(w,x)));let U=u.a.filter(w=>a.has(key(w,x))),V=v.a.filter(w=>b.has(key(w,y)));n+=u.a.length+v.a.length-U.length-V.length;u.a=U;v.a=V;if(!U.length||!V.length)return -1}return n}
 function affine(){let B=new Map();for(let t of order()){let H=hull(t);if(!H)return -1;for(let [x,y] of H)if(put(B,x,y)===-1)return -1}basis=B;rank=B.size;if(round===1)firstRank=rank;
 // For each factor eliminate exterior columns first, extracting precisely all implied equations on its scope.
 let n=0;for(let t of order()){let S=t.v.reduce((s,v)=>s|bits[v],0n),E=new Map(),L=[];for(let [x0,y0] of B.values()){let x=x0,y=y0;while(x&~S){tick();let z=x&~S,k=z&-z;if(!E.has(k)){E.set(k,[x,y]);break}let q=E.get(k);x^=q[0];y^=q[1]}if(!(x&~S))L.push([x,y]);}
 let U=t.a.filter(w=>{let z=t.v.reduce((s,v,j)=>s|(((w>>j)&1)?bits[v]:0n),0n);return L.every(([x,y])=>{tick();return par(x&z)===y})});n+=t.a.length-U.length;t.a=U;if(!U.length)return -1}return n}
 let decision="UNKNOWN",why="fixed-point",enumerated=0,assignment=null;
 try{for(;;){round++;let s=mode.includes("join")?semijoin():0;if(s<0){decision="UNSAT";why="semijoin";break}let g=mode.includes("aff")?affine():0;if(g<0){decision="UNSAT";why="affine";break}trace.push([s,g,rank]);if(!s&&!g)break;}
 if(decision==="UNKNOWN"&&mode.includes("aff")&&h-rank<=12){let free=bits.filter(x=>!basis.has(x)),piv=[...basis].sort((a,b)=>a[0]>b[0]?-1:1);for(let w=0;w<2**free.length;w++){tick();enumerated++;let z=0n;free.forEach((x,j)=>{if((w>>j)&1)z|=x});for(let [k,[x,y]] of piv){tick();if(par(x&z)!==y)z|=k}let ok=C.F.every(t=>{tick();let u=t.v.reduce((s,v,j)=>s|((z&bits[v]?1:0)<<j),0);return t.a.includes(u)});if(ok){assignment=C.ids.map((v,j)=>[v,z&bits[j]?1:0]);decision="SAT";why="enumeration";break}}if(decision!=="SAT"){decision="UNSAT";why="enumeration"}}}catch(e){if(e.message!=="CAP")throw e;why="cap"}
 return {mode,reverse,h,initial,remaining:F.reduce((s,t)=>s+t.a.length,0),pairs:pairs.length,round,rank,firstRank,trace,decision,why,enumerated,assignment,work,equations:[...basis.values()].map(([x,y])=>[C.ids.filter((v,i)=>Boolean(x&bits[i])),y])};
}
module.exports={close};
