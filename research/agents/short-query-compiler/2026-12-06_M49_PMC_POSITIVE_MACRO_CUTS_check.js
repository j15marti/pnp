// M49-PMC finite checks, node or JS shell.
function assert(b){if(!b)throw Error("assertion")}
function edges(n){let a=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)a.push([i,j]);return a}
function clique(n,k,e){for(let x=0;x<1<<n;x++){let c=0;for(let i=0;i<n;i++)c+=(x>>i)&1;if(c<k)continue;if(edges(n).every(([i,j],l)=>!(x>>i&1)||!(x>>j&1)||(e>>l&1)))return true}return false}
function satTemplate(n,k,e){let out=false;for(let x=0;x<1<<n;x++){let a=Array(k+1).fill(false);a[0]=true;for(let i=0;i<n;i++){let b=a.slice();for(let j=1;j<=k;j++)b[j]=a[j]||(a[j-1]&&!!(x>>i&1));a=b}
if(a[k]&&edges(n).every(([i,j],l)=>(e>>l&1)||!(x>>i&1)||!(x>>j&1)))out=true}return out}
let count={profile:0,guard:0,padding:0,disjointness:0,dualRail:0,macro:0};
for(let n=2;n<=5;n++)for(let k=2;k<=n;k++)for(let e=0;e<1<<edges(n).length;e++){assert(clique(n,k,e)===satTemplate(n,k,e));count.profile++}
for(let x=0;x<16;x++){let [s,a,b,c]=[0,1,2,3].map(i=>!!(x>>i&1));let y=[false,true].some(t=>(s||a||t)&&(!t||b||c));assert(y===(s||a||b||c));if(s)assert((s||a)&& (b||c||true));count.guard++}
function mask(n,fn){return edges(n).reduce((a,[i,j],l)=>a+(fn(i,j)?2**l:0),0)}
for(let r=2;r<=4;r++)for(let h=0;h<=2;h++)for(let k=2;k<=r;k++)for(let e=0;e<1<<edges(r).length;e++){let em=new Map(edges(r).map(([i,j],l)=>[i+','+j,!!(e>>l&1)]));let m=r+h+1, E=mask(m,(i,j)=>j===m-1?false:j>=r?true:em.get(i+','+j));assert(clique(m,k+h,E)===clique(r,k,e));count.padding++}
for(let D=1;D<=2;D++)for(let h=0;h<=1;h++)for(let u=0;u<1<<D;u++)for(let v=0;v<1<<D;v++){let n=3*D+h;let e=mask(n,(i,j)=>{if(i<h)return true;let a=i-h,b=j-h;if(Math.floor(a/3)!==Math.floor(b/3))return false;let t=Math.floor(a/3);return a%3===0&&b%3===2||a%3===0&&b%3===1&&!!(u>>t&1)||a%3===1&&b%3===2&&!!(v>>t&1)});assert(clique(n,h+3,e)===!!(u&v));count.disjointness++}
for(let a of [0,1])for(let b of [0,1]){let na=1-a,nb=1-b;assert((a&b)===1-(na|nb));assert((a|b)===1-(na&nb));count.dualRail+=2}
for(let f=0;f<256;f++){let v=x=>f>>x&1;let mono=true;for(let x=0;x<8;x++)for(let y=0;y<8;y++)if((x&y)===x&&v(x)>v(y))mono=false;if(!mono)continue;for(let y=0;y<8;y++){assert(v(y)===Number(Array.from({length:8},(_,x)=>x).some(x=>v(x)&&(x&y)===x)));count.macro++}}
console.log(JSON.stringify(count));