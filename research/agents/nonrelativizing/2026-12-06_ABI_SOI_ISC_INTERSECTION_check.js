const checkIntersection=function checkIntersection(){
let s=42;const rnd=n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s>>>9)%n};
function img(cols,m,Q){let a=new Map([["0,".repeat(m-1)+"0",Array(m).fill(0)]]);for(let c of cols){let b=new Map();for(let x of a.values())for(let i=0;i<Q;i++){let y=x.map((v,j)=>(v+i*c[j])%Q);b.set(y.join(","),y)}a=b}return a}
let tests=0,nonempty=0,points=0;
for(let k=0;k<250;k++){let m=1+rnd(3),q=1+rnd(3),Q=2**q;let A=Array.from({length:rnd(4)},()=>Array.from({length:m},()=>rnd(Q))),B=Array.from({length:rnd(4)},()=>Array.from({length:m},()=>rnd(Q))),a=Array.from({length:m},()=>rnd(Q));let H=img(A,m,Q),F=img(B,m,Q),J=img([...A,...B],m,Q);let inter=[...H.values()].filter(x=>F.has(x.map((v,j)=>(v-a[j]+Q)%Q).join(",")));let size=H.size*F.size/J.size;if(inter.length!==0&&inter.length!==size)throw Error("size");if((inter.length>0)!==J.has(a.join(",")))throw Error("membership");tests++;if(inter.length){nonempty++;points+=inter.length}}
return {tests,nonempty,points}};
console.log(JSON.stringify(checkIntersection(),null,2));
