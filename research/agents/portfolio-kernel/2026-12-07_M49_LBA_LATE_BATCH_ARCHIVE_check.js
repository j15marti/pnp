// Node.js finite controls, not an asymptotic proof.
function run() {
let exact=0,tail=0,rankTail=0,nonlin=0,anchors=0,gadget=0,clause=0;
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const pc=x=>{let n=0;while(x){n++;x&=x-1}return n};
const span=rows=>{let a=new Set([0]);for(let r of rows)for(let x of [...a])a.add(x^r);return a};
const choose=(n,q)=>{let c=1;for(let i=1;i<=q;i++)c=c*(n-i+1)/i;return c};
const calc=(U,Y,n,q)=>{let memo=new Map();function f(U,q){let key=U+":"+q;if(memo.has(key))return memo.get(key);let counts=new Map();for(let x=0;x<2**n;x++)if(U>>x&1){let v=Y.reduce((a,y)=>2*a+parity(x&y),0);counts.set(v,1+(counts.get(v)||0))}let best=Math.max(0,...counts.values());if(q)for(let i=0;i<n;i++){let L=0;for(let x=0;x<2**n;x++)if((U>>x&1)&&!(x>>i&1))L|=1<<x;let R=U^L;if(L&&R)best=Math.max(best,f(L,q-1)+f(R,q-1))}memo.set(key,best);return best}return f(U,q)};
let anchorSolutions=[];for(let v=0;v<729;v++){let a=Array.from({length:6},(_,i)=>1+Math.floor(v/3**i)%3);let [M,N,L,K,H,J]=a;if([M,N].every(t=>(t>L||t>K)&&(t<H||t<J))&&[L,K].every(t=>t<M||t<N)&&[H,J].every(t=>t>M||t>N))anchorSolutions.push(a);anchors++}
if(JSON.stringify(anchorSolutions)!=="[[2,2,1,1,3,3]]")throw Error("anchor");
let gadgetSolutions=[];for(let v=0;v<81;v++){let a=Array.from({length:4},(_,i)=>1+Math.floor(v/3**i)%3);let [l,L,h,H]=a;if(l<3&&L<3&&h>1&&H>1&&(1<l||1<L)&&(2>l||2>L)&&(2<h||2<H)&&(3>h||3>H)&&l<h&&L<H)gadgetSolutions.push(a);gadget++}
if(gadgetSolutions.map(x=>x.join(",")).sort().join(";")!=="1,2,2,3;2,1,3,2")throw Error("gadget");
for(let a=0;a<=1;a++)for(let b=0;b<=1;b++)for(let c=0;c<=1;c++){if(Boolean(2+a>2-b||2+a>2-c)!==Boolean(a||b||c))throw Error("3clause");clause++}
for(let a=0;a<=1;a++)for(let b=0;b<=1;b++){if(Boolean(2+a>2-b||2+a>3)!==Boolean(a||b))throw Error("2clause");clause++}
for(let a=0;a<=1;a++){if(Boolean(2+a>2||2+a>3)!==Boolean(a))throw Error("unit");clause++}
for(let n=1;n<=3;n++){let N=2**n,spaces=new Map();for(let c=0;c<2**N;c++){let C=span(Array.from({length:N},(_,i)=>i).filter(i=>c>>i&1));spaces.set([...C].sort((a,b)=>a-b).join(","),C)}
for(let C of spaces.values()){let s=Math.log2(C.size), U=0;for(let x=0;x<N;x++)if([...C].every(c=>parity(c&x)===0))U|=1<<x;for(let k=1;k<=2;k++){let count=Array.from({length:n+1},()=>Array(k+1).fill(0));for(let j=0;j<N**k;j++){let Y=Array.from({length:k},(_,i)=>Math.floor(j/N**i)%N);for(let q=0;q<=n;q++){let rr=k;for(let S=0;S<N;S++)if(pc(S)===q){let P=span([...C,...Array.from({length:n},(_,i)=>1<<i).filter(x=>S&x)]);let r=Math.log2(span([...P,...Y]).size/P.size);rr=Math.min(rr,r)}let a=calc(U,Y,n,q);if(a!==pc(U)/2**rr)throw Error("rank");exact++;for(let l=rr;l<=k;l++)count[q][l]++}}
for(let q=0;q<=n-s;q++){if(count[q][0]/N**k>choose(n,q)*2**(-k*(n-s-q))+1e-12)throw Error("tail");tail++;for(let j=0;j<Math.min(k,n-s-q);j++){if(count[q][j]/N**k>4*choose(n,q)*2**(-(k-j)*(n-s-q-j))+1e-12)throw Error("rankTail");rankTail++}}}}
if(n===3)for(let U=1;U<(1<<N)-1;U++){let V=((1<<N)-1)^U;for(let k=1;k<=2;k++)for(let q=0;q<=n;q++){let hit=0;for(let j=0;j<N**k;j++){let Y=Array.from({length:k},(_,i)=>Math.floor(j/N**i)%N);hit+=calc(U,Y,n,q)+calc(V,Y,n,q)}let d=Array.from({length:q+1},(_,i)=>choose(n,i)).reduce((a,b)=>a+b,0);let bound=2**(-k)+(1-2**(-k))*Math.sqrt(2*d/N);if(hit/(N**(k+1))>bound+1e-12)throw Error("nonlinear");nonlin++}}}
return {anchors,gadget,clause,exact,tail,rankTail,nonlin,total:anchors+gadget+clause+exact+tail+rankTail+nonlin};
}
console.log(JSON.stringify(run(),null,2));
