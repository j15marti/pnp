function check(){
let seed=67890123;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
let trials=0,vertices=0,rankTests=0,controls=0;
function test(k,L,T){
 const M=2**k,C=L.length,hi=a=>a?Math.floor(Math.log2(a)):-1;
 const good=(x,i)=>{let y=T[i][x];return y>=0&&y<C&&T[i][y]===x&&L[y]===(L[x]^(1<<i))};
 const top=x=>{while(L[x]){let i=hi(L[x]);if(!good(x,i))break;x=T[i][x]}return x};
 const groups=new Map();let D=0;
 for(let x=0;x<C;x++)for(let i=hi(L[x]);i<k;i++){if(i<0||L[x]>=2**(i+1)||good(x,i))continue;D++;let t=top(x);if(!groups.has(t))groups.set(t,[]);if(!(L[x]&(1<<i)))groups.get(t).push([L[x]^(1<<i),i+1]);}
 const G=[...groups].sort((a,b)=>a[0]-b[0]);
 const intersect=(a,l,b,m)=>((a^b)&((1<<Math.min(l,m))-1))?0:2**(k-Math.max(l,m));
 const cnt=(t,holes,a,l)=>intersect(L[t],hi(L[t])+1,a,l)-holes.reduce((s,[b,m])=>s+intersect(b,m,a,l),0);
 let offset=0;const info=new Map();
 for(const [t,holes] of G){let size=cnt(t,holes,0,0);if(size!==L.filter((_,x)=>top(x)===t).length)throw Error("component size");info.set(t,{holes,size,offset});offset+=size}
 if(G.length>D)throw Error("components");
 function rank(x){let t=top(x),g=info.get(t);if(!g)return null;let a=0,r=g.offset;for(let i=0;i<k;i++){if(L[x]&(1<<i)){r+=cnt(t,g.holes,a,i+1);a|=1<<i}}return r}
 function unrank(r){let t=G.find(([t])=>r<info.get(t).offset+info.get(t).size)[0],g=info.get(t);r-=g.offset;let a=0;for(let i=0;i<k;i++){let n=cnt(t,g.holes,a,i+1);if(r>=n){r-=n;a|=1<<i}}let x=t;for(let i=hi(L[t])+1;i<k;i++)if(a&(1<<i)){if(!good(x,i))throw Error("path");x=T[i][x]}if(L[x]!==a||r!==0)throw Error("unrank");return x}
 const lab=x=>{let r=rank(x);return r===null?L[x]:r%M};
 function flip(x,i){let r=rank(x);if(r!==null){let z=(r^(1<<i));return z<offset?unrank(z):x}
 let a=L[x]^(1<<i),y=top(x);if(L[y]!==0)throw Error("full top");for(let j=0;j<k;j++)if(a&(1<<j))y=T[j][y];return y}
 let defects=0;
 for(let x=0;x<C;x++){let r=rank(x);if(r!==null){if(unrank(r)!==x)throw Error("inverse");rankTests++}for(let i=0;i<k;i++){let y=flip(x,i);if(flip(y,i)!==x)throw Error("involution");if(lab(y)!==(lab(x)^(1<<i)))defects++}}
 let rem=C%M,expect=0;for(let j=1;j<=k;j++){let v=rem%(2**j);expect+=Math.min(v,2**j-v)}
 if(defects!==expect||offset%M!==C%M)throw Error("optimum");trials++;vertices+=C;
}
function build(k,c){let L=[],groups=c.map((n,a)=>Array.from({length:n},()=>{L.push(a);return L.length-1})),T=Array.from({length:k},()=>L.map((_,i)=>i));for(let i=0;i<k;i++)for(let a=0;a<2**(i);a++){let b=a^(1<<i);for(let j=0;j<Math.min(c[a],c[b]);j++){let x=groups[a][j],y=groups[b][j];T[i][x]=y;T[i][y]=x}}return {L,T}}
for(let k=1;k<=6;k++){let M=2**k;for(let j=0;j<100;j++){let c=Array.from({length:M},()=>rnd(5)),{L,T}=build(k,c);if(L.length)for(let i=0;i<k;i++)for(let z=0;z<3;z++)T[i][rnd(L.length)]=rnd(L.length+1);test(k,L,T)}}
for(let k=2;k<=9;k++){let c=Array.from({length:2**k},(_,a)=>a&1?0:a&2?3:1),{L,T}=build(k,c);test(k,L,T);controls++}
return {trials,vertices,rankTests,controls,failures:0};
}
console.log(JSON.stringify(check()));
