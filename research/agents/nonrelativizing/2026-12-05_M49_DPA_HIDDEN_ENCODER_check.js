function checker(){
 const odds=[1,2,4,7,8,11,13,14],units=[1,2,4,8];let state=91737;function rnd(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return (state>>>8)%n}
 function par(v){let p=0;for(;v;v&=v-1)p^=1;return p}
 function basis(xs){let a=[];for(let v of xs){for(let u of a)v=Math.min(v,v^u);if(v){a.push(v);a.sort((x,y)=>y-x)}}return a}
 function vals(xs){let a=[0];for(let v of xs)a=a.concat(a.map(x=>x^v));return a}
 function prod(lists){let a=[0];for(let j=0;j<lists.length;j++)a=a.flatMap(x=>lists[j].map(d=>x|(d<<(4*j))));return a}
 function correct(d,e,m){for(let j=0;j<m;j++)if(!((d&e)>>(4*j)&15))return false;return true}
 let cases=0,cosets=0,points=0,local=0,nonlinear=0,maxRatio=0;
 for(let e of [3,5,6,9,10,12,15]){let pairs=odds.filter(d=>d<(d^e));let cnt=pairs.filter(d=>!(d&(d^e))).length;if(cnt!==(e===15?4:1))throw Error("local");local++}
 for(let m=1;m<=3;m++)for(let it=0;it<180;it++){
   let K=rnd(3*m+1),G=rnd(3),n=4*m,gates=[],out=[];
   for(let j=0;j<G;j++){let mask=(1<<n)-1;for(let i=0;i<j;i++)mask|=1<<(16+i);gates.push([rnd(1<<20)&mask,rnd(1<<20)&mask,rnd(2),rnd(2)])}
   for(let i=0;i<K;i++){let mask=(1<<n)-1;for(let j=0;j<G;j++)mask|=1<<(16+j);out.push([rnd(1<<20)&mask,rnd(2)])}
   function F(d){let z=d;for(let j=0;j<G;j++){let [a,b,c,f]=gates[j];z|=((par(z&a)^c)&(par(z&b)^f))<<(16+j)}return out.reduce((y,[v,c],i)=>y|((par(z&v)^c)<<i),0)}
   let cb=basis(Array.from({length:G},(_,g)=>out.reduce((a,[v],i)=>a|(((v>>>(16+g))&1)<<i),0))),r=cb.length;
   function Q(d){let x=out.reduce((a,[v],i)=>a|(par(d&v)<<i),0);for(let u of cb)x=Math.min(x,x^u);return x}
   let selected=[],V=[];for(let j=0;j<m;j++){let next=basis(V.concat([3,5,9].map(e=>Q(e<<(4*j)))));if(next.length===V.length+3){selected.push(j);V=next}}
   let residual=Array.from({length:m},(_,j)=>j).filter(j=>!selected.includes(j)),d=residual.length;
   let bufferDir=prod(Array.from({length:m},(_,j)=>selected.includes(j)?[0,3,5,6,9,10,12,15]:[0]));let lookup=new Map(bufferDir.map(v=>[Q(v),v]));
   let localEs=residual.map(j=>[3,5,6,9,10,12,15].find(e=>lookup.has(Q(e<<(4*j)))));let dirs=residual.map((j,i)=>{let z=localEs[i]<<(4*j);return z^lookup.get(Q(z))});let U=vals(dirs);if(new Set(U).size!==2**d||U.some(v=>Q(v)!==0))throw Error("orbit");
   const domain=prod(Array(m).fill(odds)),answers=prod(Array(m).fill(units));let seen=new Set(),boundSum=0,optimalWithCoset=0,mgf=0;
   for(let x of domain)if(!seen.has(x)){let orbit=U.map(v=>x^v);orbit.forEach(v=>seen.add(v));let J=residual.reduce((a,j,i)=>{let w=(x>>(4*j))&15;return a+Number((w&(w^localEs[i]))===0)},0);let groups=new Map();for(let v of orbit){let arr=groups.get(F(v))||[];arr.push(v);groups.set(F(v),arr)}if(groups.size>2**r)throw Error("reply rank");let opt=0;for(let arr of groups.values()){let mx=0;for(let a of answers){let c=arr.filter(v=>correct(v,a,m)).length;mx=Math.max(mx,c)}if(mx>2**(d-J))throw Error("cell");opt+=mx}
     let cap=Math.min(2**d,2**(r+d-J));if(opt>cap)throw Error("coset bound");optimalWithCoset+=opt;boundSum+=cap;mgf+=2**(-J);cosets++;points+=orbit.length;
   }
   let count=seen.size/2**d,expected=localEs.reduce((a,e)=>a*(e===15?.5:.875),1);if(Math.abs(mgf/count-expected)>1e-10)throw Error("mgf");if(optimalWithCoset/domain.length>Math.min(1,2**r*expected)+1e-10)throw Error("global");maxRatio=Math.max(maxRatio,optimalWithCoset/domain.length/Math.min(1,2**r*expected));cases++;if(G)nonlinear++;
 }
 return {cases,nonlinear,cosets,sourcePoints:points,localDirectionChecks:local,maxRatio};
}
console.log(checker());
