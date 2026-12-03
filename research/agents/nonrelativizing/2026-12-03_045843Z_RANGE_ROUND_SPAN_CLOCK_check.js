// Standalone exact finite verification, Node.js, no dependencies.
function checkRSC(){
 const assert=(x)=>{if(!x)throw Error("failed")};
 let batches=0,searches=0,span=0,games=0;
 for(let b=0;b<65536;b++){let q=0;for(let j=0;j<16;j++)q+=(b>>j)&1;if(q>3)continue;let cells=new Map();for(let z=0;z<4;z++){let a=0;for(let j=0;j<16;j++)if((b>>j)&1)a=(a<<1)|Number(Boolean(j&((1<<(z+1))-1)));if(!cells.has(a))cells.set(a,[]);cells.get(a).push(z)}assert(cells.size<=q+1);let best=0;for(let cell of cells.values()){assert(cell.at(-1)-cell[0]+1===cell.length);let odd=cell.filter(z=>z%2).length;best+=Math.max(odd,cell.length-odd)}assert(2*best<=4+cells.size);batches++}
 for(let mask=1;mask<256;mask++)for(let r=1;r<=3;r++){let lo=0,hi=7;for(let i=0;i<r;i++){let k=1<<(Math.floor(3/r)+Number(i<3%r)),len=hi-lo+1,start=lo;for(let j=1;j<k;j++){let t=start+Math.floor(len*j/k);if(mask>>t)lo=Math.max(lo,t);else hi=Math.min(hi,t-1)}}assert(lo===hi&&lo===31-Math.clz32(mask));searches++}
 let state=19;const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n};
 const dot=(a,b)=>{let z=a&b,p=0;while(z){p^=z&1;z>>>=1}return p};
 const mv=(A,v)=>A.reduce((s,row,i)=>s|(dot(row,v)<<i),0);
 const vm=(v,A)=>A.reduce((s,row,i)=>s^(((v>>i)&1)?row:0),0);
 const basis=vs=>{let p=[];for(let v of vs){while(v){let i=31-Math.clz32(v);if(p[i])v^=p[i];else{p[i]=v;break}}}return p.filter(Boolean)};
 for(let k=0;k<600;k++){let m=1+rnd(6),d=1+rnd(6),a=rnd(1<<d),b=rnd(1<<d),M=Array.from({length:m},()=>Array.from({length:2},()=>Array.from({length:d},()=>rnd(1<<d))));let S=Array(m+1);S[m]=basis([b]);for(let i=m-1;i>=0;i--)S[i]=basis(M[i].flatMap(A=>S[i+1].map(v=>mv(A,v))));let row=a,x=-1;if(S[0].some(v=>dot(row,v))){x=0;for(let i=0;i<m;i++){let y=vm(row,M[i][1]),bit=Number(S[i+1].some(v=>dot(y,v)));row=vm(row,M[i][bit]);x=(x<<1)|bit}}let expected=-1;for(let t=0;t<1<<m;t++){let v=a;for(let i=0;i<m;i++)v=vm(v,M[i][(t>>(m-i-1))&1]);if(dot(v,b))expected=t}assert(x===expected);span++}
 const qe=(n,q,pred,x=0,i=0)=>i===n?pred(x):q>>i&1?(qe(n,q,pred,x,i+1)&&qe(n,q,pred,x|(1<<i),i+1)):(qe(n,q,pred,x,i+1)||qe(n,q,pred,x|(1<<i),i+1));
 for(let t=0;t<300;t++){let n=1+rnd(4),c=1+rnd(7),z=Math.ceil(Math.log2(c));let clauses=Array.from({length:c},()=>Array.from({length:rnd(4)},()=>[rnd(n),rnd(2)]));const u=(j,x)=>Number(clauses[j].every(([i,b])=>((x>>i)&1)!==b));const F=x=>clauses.every((_,j)=>!u(j,x));const A=x=>{let j=x>>n;return j>=c||!u(j,x)};for(let q=0;q<1<<n;q++){assert(qe(n,q,F)===qe(n+z,q|(((1<<z)-1)<<n),A));games++}}
 return {batches,searches,span,games,discrepancies:0};
}
console.log(checkRSC());
