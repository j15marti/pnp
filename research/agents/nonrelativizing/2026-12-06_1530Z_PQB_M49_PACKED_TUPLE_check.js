function check(){
const assert=(b,m)=>{if(!b)throw Error(m)}
function gm(a,b){let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&4)a^=7}return v}
const inv=a=>{assert(a!==0,"inverse");return gm(a,a)}
function trim(a){while(a.length>1&&!a[a.length-1])a.pop();return a}
function add(a,b){return trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>(a[i]||0)^(b[i]||0)))}
function mul(a,b){let v=Array(a.length+b.length-1).fill(0);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)v[i+j]^=gm(a[i],b[j]);return trim(v)}
function scale(a,c){return trim(a.map(x=>gm(x,c)))}
function evalp(a,x){let v=0;for(let i=a.length-1;i>=0;i--)v=gm(v,x)^a[i];return v}
function rem(a,b){a=a.slice();while(a.length>=b.length&&a.some(Boolean)){let shift=a.length-b.length,c=gm(a[a.length-1],inv(b[b.length-1]));for(let i=0;i<b.length;i++)a[shift+i]^=gm(c,b[i]);trim(a)}return a}
function monic(d,code){return [...Array.from({length:d},(_,i)=>(code>>(2*i))&3),1]}
function irreducible(d){for(let c=1;c<4**d;c++){if(!(c&3))continue;let p=monic(d,c),ok=true;for(let e=1;e<=Math.floor(d/2)&&ok;e++)for(let j=0;j<4**e;j++){if(!rem(p,monic(e,j)).some(Boolean)){ok=false;break}}if(ok)return p}throw Error("no irreducible")}
function interp(vals){let a=[0];for(let i=0;i<vals.length;i++){let t=[1],den=1;for(let j=0;j<vals.length;j++)if(i!==j){t=mul(t,[j,1]);den=gm(den,i^j)}a=add(a,scale(t,gm(vals[i],inv(den))))}return a}
function evalH(n,F,z,g){let out=[0];for(let x=0;x<2**n;x++)if((F>>x)&1){let a=[1];for(let j=0;j<n;j++){a=mul(a,(x>>j)&1?z[j]:add([1],z[j]));if(g)a=rem(a,g)}out=add(out,a)}return out}
let packed=0,recovered=0,injective=0,fieldControls=0;
for(let n of [2,3])for(let k of [2,3,4]){
 const D=n*(k-1)+1,g=irreducible(D),seen=new Set();fieldControls++;
 const count=n===2? (2**n)**k:Math.min(100,(2**n)**k);
 for(let i=0;i<count;i++){
  let v=i;if(n===3)v=(i*1837+91)%((2**n)**k);
  const xs=Array.from({length:k},(_,j)=>Math.floor(v/(2**n)**j)%(2**n));
  const z=Array.from({length:n},(_,j)=>interp(xs.map(x=>(x>>j)&1)));
  const key=JSON.stringify(z);
  assert(!seen.has(key),"tuple collision");seen.add(key);injective++;
  for(let F=0;F<(n===2?16:32);F++){
   const y=evalH(n,F,z,g),p=evalH(n,F,z,null);
   assert(p.length<=D && JSON.stringify(y)===JSON.stringify(p),"degree/no wrap");packed++;
   for(let j=0;j<k;j++){assert(evalp(y,j)===((F>>xs[j])&1),"decode");recovered++}
  }
 }
}
const z=[interp([0,1]),interp([0,1])];const y0=evalH(2,0,z,null),y1=evalH(2,2,z,null);
assert(JSON.stringify(y0)!==JSON.stringify(y1)&&evalp(y1,0)===0&&evalp(y1,1)===0,"extra information control");
let density=0;
for(let N=1;N<=16;N++)for(let c=0;c<=N;c++)for(let k=1;k<=N;k++){
 let a=1,b=1;for(let j=0;j<k;j++){a*=Math.max(0,c-j);b*=N-j}
 assert(a/b<=(c/N)**k+1e-12,"distinct tuple bound");density++;
}
return {packed,recovered,injective,fieldControls,density,extraInformationControl:1,failed:0};
}
console.log(JSON.stringify(check(),null,2));
