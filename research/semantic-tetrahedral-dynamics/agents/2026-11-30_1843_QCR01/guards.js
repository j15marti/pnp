const {native}=require("./qcr.js");
const bit=i=>1n<<BigInt(i);
function rank(rows){const p=new Map();for(let x of rows)while(x){let k=x.toString(2).length-1;if(p.has(k))x^=p.get(k);else{p.set(k,x);break}}return p.size}
function range(n){return Array.from({length:n},(_,i)=>i)}
function prism(n){return range(n).map(i=>[(i+n-1)%n,i,(i+1)%n].sort((a,b)=>a-b))}
function grid(r){const C=range(24*r*r).map(i=>prism(24)[i%24].map(j=>j+24*Math.floor(i/24)));function swap(a,i,b,j){const x=24*a+i,y=24*b+j,u=24*a+(i+1)%24,v=24*b+(j+1)%24;C[x]=C[x].map(c=>c===u?v:c).sort((a,b)=>a-b);C[y]=C[y].map(c=>c===v?u:c).sort((a,b)=>a-b)}for(let i=0;i<r;i++)for(let j=0;j<r;j++){const k=i*r+j;if(i+1<r)swap(k,14,k+r,2);if(j+1<r)swap(k,8,k+1,20)}return C}
function greedy(B){
 const {X,M,Q}=B,r=X.r;let mask=((1n<<BigInt(M.pairs.length))-1n)<<BigInt(r+1),G=[],out=[];
 const d=m=>rank(Q.map(q=>q&m));
 const row=()=>({guards:G.length,polarRank:d(mask),effective:G.length+d(mask)});
 out.push(row());const masks=Array.from({length:r},(_,i)=>M.pairs.reduce((a,[u,v],k)=>u===i||v===i?a|bit(r+1+k):a,0n));
 while(G.length<r){let best=-1,k=Infinity;for(let i=0;i<r;i++)if(!G.includes(i)){let x=d(mask&~masks[i]);if(x<k){best=i;k=x}}G.push(best);mask&=~masks[best];out.push(row())}
 return {best:out.reduce((a,b)=>a.effective<=b.effective?a:b),order:G,curve:out}
}
console.log(JSON.stringify([...Array.from({length:4},(_,i)=>({id:"grid-"+(i+2),...greedy(native(grid(i+2)))})),{id:"prism-96",...greedy(native(prism(96)))}],null,2));