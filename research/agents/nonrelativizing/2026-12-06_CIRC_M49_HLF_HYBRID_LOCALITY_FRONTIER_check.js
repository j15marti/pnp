function check(){
let counts={upper:0,cover:0,order:0,multibit:0};let seed=1861;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const assert=(x)=>{if(!x)throw Error("assertion")};const f=(x,r,b=1)=>x+Math.min(r,(2**b-1)*x);const w=(t,h,r)=>{let x=t+1;for(let i=0;i<h;i++)x=f(x,r);return x};const par=x=>{let p=0;while(x){p^=x&1;x>>>=1}return p};const bit=(x,j)=>(x>>>j)&1;
for(let m=1;m<=6;m++)for(let t=0;t<m;t++)for(let h=0;h<=3;h++)for(let r=1;r<=m;r++){
let W=w(t,h,r),B=Math.ceil(m/W);
for(let y=0;y<2**m;y++)if(par(y))for(let z=0;z<2**m;z++)if(!par(z)){
let d=y^z,lo=-1,hi=-1;for(let j=0;j<B;j++){let a=j*W,b=Math.min(m,a+W);if(par((d>>>a)&((1<<(b-a))-1))){lo=a;hi=b;break}}assert(lo>=0);
let helpers=0,raw=0;for(let k=h;k>0&&hi-lo>t+1;k--){let prev=w(t,k-1,r),a=Math.min(r,prev,hi-lo-1);if(a<=0)break;assert(a<=r);if(par((d>>>lo)&((1<<a)-1)))hi=lo+a;else lo+=a;helpers++;assert(hi-lo<=prev)}
assert(hi-lo<=t+1);let j=lo;while(j<hi-1){raw++;if(bit(d,j))break;j++}assert(bit(d,j)&&raw<=t&&helpers<=h);counts.upper++;
}}
const perm=(xs)=>xs.length?xs.flatMap((x,i)=>perm(xs.filter((_,j)=>i!==j)).map(v=>[x,...v])):[[]];
for(let i=0;i<120;i++){let a=Array.from({length:5},()=>1+rnd(12));let opt=Math.max(...perm(a).map(v=>v.reduce((x,r)=>f(x,r),1)));assert(opt===a.sort((a,b)=>a-b).reduce((x,r)=>f(x,r),1));counts.order++}
function tree(m,types){if(!types.length||rnd(7)===0)return {out:rnd(m)};let j=rnd(types.length),{r,b}=types[j],remain=types.filter((_,i)=>i!==j);let supp=[];while(supp.length<Math.min(r,m)){let a=rnd(m);if(!supp.includes(a))supp.push(a)}let table=Array.from({length:2**supp.length},()=>rnd(2**b));return {supp,table,children:Array.from({length:2**b},()=>tree(m,remain)),remain,r,b}}
const reply=(node,y)=>node.table[node.supp.reduce((a,j,i)=>a+(bit(y,j)<<i),0)];
const cap=types=>types.length?Math.max(...types.map(({r,b},i)=>f(cap(types.filter((_,j)=>i!==j)),r,b))):1;
function cert(node,z){if(node.out!==undefined)return 1<<node.out;let all=node.children.reduce((a,ch)=>a|cert(ch,z),0),local=node.supp.reduce((a,j)=>a|(1<<j),cert(node.children[reply(node,z)],z));return parCount(all)<=parCount(local)?all:local}
function parCount(x){let n=0;while(x){n+=x&1;x>>>=1}return n}
function run(node,y){while(node.out===undefined)node=node.children[reply(node,y)];return node.out}
for(let i=0;i<250;i++){let m=3+rnd(5),types=Array.from({length:1+rnd(3)},()=>({r:1+rnd(m),b:1+rnd(2)})),tr=tree(m,types),W=cap(types);for(let z=0;z<2**m;z++){let S=cert(tr,z);assert(parCount(S)<=W);for(let y=0;y<2**m;y++){if(!((y^z)&S))assert(!bit(y^z,run(tr,y)));counts.cover++}}}
for(let r=1;r<=15;r++)for(let b=1;b<=4;b++)for(let x=1;x<=12;x++){let n=f(x,r,b),sizes=[],left=n-x;while(left){let a=Math.min(x,left);sizes.push(a);left-=a}sizes.push(x);assert(sizes.length<=2**b&&sizes.slice(0,-1).reduce((a,v)=>a+v,0)<=r&&Math.max(...sizes)<=x);counts.multibit++}
return counts;
}
console.log(JSON.stringify(check()));
