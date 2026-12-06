function checker(){
 let state=123456789;function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n}
 const odds=[1,2,4,7,8,11,13,14], units=[1,2,4,8];
 function basis(xs){let a=[];for(let v of xs){for(const u of a)v=Math.min(v,v^u);if(v){a.push(v);a.sort((x,y)=>y-x)}}return a}
 function vals(xs){let a=[0];for(const v of xs)a=a.concat(a.map(x=>x^v));return a}
 function prod(lists){let a=[0];for(let j=0;j<lists.length;j++)a=a.flatMap(x=>lists[j].map(d=>x|(d<<(4*j))));return a}
 function good(d,e,m){for(let j=0;j<m;j++)if(!((d&e)>>(4*j)&15))return false;return true}
 function parity(v){let p=0;for(;v;v&=v-1)p^=1;return p}
 function evalC(d,gates,out){let z=d;for(let j=0;j<gates.length;j++){let [a,b,c,f]=gates[j];z|=((parity(z&a)^c)&(parity(z&b)^f))<<(16+j)}let y=0;for(let i=0;i<out.length;i++)y|=(parity(z&out[i][0])^out[i][1])<<i;return [y,z]}
 let circuits=0,points=0,gateFix=0,caseA=0,caseB=0,hidden=0,failedConjecture=null;
 for(let m=1;m<=3;m++)for(let it=0;it<220;it++){
   let K=2*m+rnd(m), G=rnd(3*m-K), gates=[],out=[];
   const n=4*m;
   for(let j=0;j<G;j++){let mask=(1<<n)-1;for(let i=0;i<j;i++)mask|=1<<(16+i);gates.push([rnd(1<<20)&mask,rnd(1<<20)&mask,rnd(2),rnd(2)])}
   for(let j=0;j<K;j++){let mask=(1<<n)-1;for(let i=0;i<G;i++)mask|=1<<(16+i);out.push([rnd(1<<20)&mask,rnd(2)])}
   let C=Array.from({length:G},(_,g)=>out.reduce((a,[v],i)=>a|(((v>>>(16+g))&1)<<i),0)), cb=basis(C),r=cb.length;
   function reduce(v){for(const u of cb)v=Math.min(v,v^u);return v}
   function L(d){return out.reduce((a,[v],i)=>a|(parity(d&v)<<i),0)}
   function Q(d){return reduce(L(d))}
   let selected=[],V=[];for(let j=0;j<m;j++){let dirs=[3,5,9].map(e=>Q(e<<(4*j)));let next=basis(V.concat(dirs));if(next.length===V.length+3){selected.push(j);V=next}}
   let b=selected.length, A=prod(Array.from({length:m},(_,j)=>selected.includes(j)?odds:units));
   let residual=Array.from({length:m},(_,j)=>j).filter(j=>!selected.includes(j)), vs=new Set(vals(V)), pairs={};
   for(const j of residual){let e=[3,5,6,9,10,12,15].find(e=>vs.has(Q(e<<(4*j))));if(!e)throw Error("buffer");let u=e&-e;pairs[j]=[u,u^e]}
   let buf=prod(Array.from({length:m},(_,j)=>selected.includes(j)?odds:[0])), lookup=new Map(buf.map(d=>[Q(d),d]));
   let rem=prod(Array.from({length:m},(_,j)=>selected.includes(j)?[0]:pairs[j]));let q0=Q(buf[0]^rem[0]);let B=rem.map(d=>{let x=lookup.get(q0^Q(d));if(x===undefined)throw Error("compensation");return x^d});
   let useA=b-(K-2*m)>=m-b-r, P=useA?A:B;
   if(useA)caseA++;else caseB++;
   let groups=new Map();for(let d of P){let [f]=evalC(d,gates,out);let arr=groups.get(f)||[];arr.push(d);groups.set(f,arr)}
   let deficit=Math.max(b-(K-2*m),m-b-r);
   if(groups.size*2**deficit>P.length)throw Error("density");
   for(const arr of groups.values())for(let i=0;i<arr.length;i++)for(let j=0;j<i;j++){if(good(arr[i],arr[j],m))throw Error("collision compatible");points++}
   if(G<m-b){let cur=B.slice();for(let j=0;j<G;j++){let [a,b,c,f]=gates[j];function operand(d,mask,p){return parity(evalC(d,gates,out)[1]&mask)^p}
       let zero=cur.filter(d=>operand(d,a,c)===0);if(zero.length)cur=zero;else {zero=cur.filter(d=>operand(d,b,f)===0);if(zero.length)cur=zero}
     }if(cur.length<2)throw Error("gate dimension");
     let images=new Set(cur.map(d=>evalC(d,gates,out)[0]));
     if(images.size>1&&!failedConjecture)failedConjecture={m,K,G,r,b,flat:cur,images:[...images],gates,out};
     if(G+r<m-b){let base=L(cur[0]), final=cur.filter(d=>L(d)===base);if(final.length<2||new Set(final.map(d=>evalC(d,gates,out)[0])).size!==1)throw Error("corrected constant flat");gateFix++}
   }
   circuits++;
 }
 for(let d of odds){let succ=0;for(let skip=0;skip<4;skip++){let a=units.filter((_,j)=>j!==skip);let ans=a.find(x=>x&d)||a[2];if(ans&d)succ++}let indexAns=units.reduce((a,u,i)=>d&u?a^i:a,0);if(units[indexAns]&d)succ++;if(succ!==4)throw Error("hidden");hidden++}
 if(!failedConjecture)throw Error("negative control missing");
 return {circuits,caseA,caseB,collidingPairsChecked:points,constantFlatChecks:gateFix,hiddenEncoderChecks:hidden,failedConjecture};
}
console.log(checker());
