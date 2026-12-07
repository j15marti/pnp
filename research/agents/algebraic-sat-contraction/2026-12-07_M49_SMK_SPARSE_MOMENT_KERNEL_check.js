// ASC-M49-SMK finite checks. Run: node check.js
function check(b){if(!b)throw Error("assertion failed");count++}
let count=0, rm=0, moments=0, collision=0;
const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
const parity=x=>pc(x)&1;
const mods={1:3,2:7,3:11,4:19,5:37};
function mul(a,b,n){let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&(1<<n))a^=mods[n]}return z}
function pow(a,j,n){let r=1;while(j){if(j&1)r=mul(r,a,n);a=mul(a,a,n);j>>=1}return r}
function rank(rows){let piv={};for(let r of rows){while(r){let p=31-Math.clz32(r);if(piv[p]!==undefined)r^=piv[p];else{piv[p]=r;break}}}return Object.keys(piv).length}
for(let n=1;n<=4;n++){let D=1<<n;for(let d=0;d<n;d++){
 let masks=[];for(let m=0;m<D;m++)if(pc(m)<=d){let v=0;for(let x=0;x<D;x++)if((x&m)===m)v|=1<<x;masks.push(v)}
 check(rank(masks)===masks.length);
 let min=D+1;for(let v=1;v<2**D;v++)if(masks.every(m=>!parity(m&v)))min=Math.min(min,pc(v));
 check(min===2**(d+1));rm+=2;
 let flat=(1<<(1<<(d+1)))-1, first=(1<<(1<<d))-1, second=flat^first;
 check(masks.every(m=>parity(m&first)===parity(m&second)));collision++;
 // field coordinate masks have Boolean ANF degree <= popcount(j)
 for(let j=0;j<2**(d+1)-1;j++)for(let bit=0;bit<n;bit++){
 let f=Array.from({length:D},(_,x)=>(pow(x,j,n)>>bit)&1);
 for(let i=0;i<n;i++)for(let x=0;x<D;x++)if(x&(1<<i))f[x]^=f[x^(1<<i)];
 check(f.every((v,x)=>!v||pc(x)<=pc(j)));moments++;
 }
 // Verify nonzero sparse supports have nonzero first t moments, and no
 // collisions on supports of size <=2^d-1 via first 2t moments.
 let t=2**(d+1)-1,u=2**d-1;
 let powers=Array.from({length:t},(_,j)=>Array.from({length:D},(_,x)=>pow(x,j,n)));
 let seen=new Set();
 for(let v=0;v<2**D;v++){let w=pc(v);if(w>t)continue;
 let s=powers.map(row=>{let a=0;for(let x=0;x<D;x++)if(v&(1<<x))a^=row[x];return a});
 if(v){check(s.some(a=>a!==0));moments++}
 if(w<=u){let key=s.slice(0,2*u).join(",");check(!seen.has(key));seen.add(key);moments++}
 }
}}
const result={count,rm,moments,collision}; if(typeof console!=="undefined")console.log(JSON.stringify(result));
