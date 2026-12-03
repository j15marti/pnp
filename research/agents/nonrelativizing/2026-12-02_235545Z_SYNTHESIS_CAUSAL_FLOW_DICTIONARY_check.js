// CFD-1 finite controls; node >=18. Explicit enumeration is only the reference.
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0n);
const abs=x=>x<0n?-x:x;
function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b]}return a}
function rank(M){let A=M.map(r=>r.slice()),r=0;if(!A.length)return 0;
for(let c=0;c<A[0].length&&r<A.length;c++){let j=r;while(j<A.length&&!A[j][c])j++;if(j===A.length)continue;[A[r],A[j]]=[A[j],A[r]];
for(let i=r+1;i<A.length;i++)if(A[i][c]){let a=A[r][c],b=A[i][c];A[i]=A[i].map((v,k)=>a*v-b*A[r][k]);let g=A[i].reduce(gcd,0n);if(g>1n)A[i]=A[i].map(v=>v/g)}r++}return r}
function truth(f,Q){let v=f.slice();for(let j=Q.length-1;j>=0;j--)v=Array.from({length:v.length/2},(_,i)=>Q[j]?v[2*i]&&v[2*i+1]:v[2*i]||v[2*i+1]);return v[0]}
function marginal(W,j,n){let a=Array(1<<j).fill(0n);for(let z=0;z<W.length;z++)a[z>>(n-j)]+=W[z];return a}
function defects(W,f,Q){let n=Q.length,d=[],energy=0n,u=0,e=0;for(let j=1;j<=n;j++){if(Q[j-1]){let a=marginal(W,j,n),b=Array.from({length:a.length/2},(_,i)=>a[2*i]-a[2*i+1]);d.push(...b);energy+=(1n<<BigInt(2*u+e))*dot(b,b);u++}else e++}
let bad=W.filter((_,i)=>!f[i]);d.push(...bad);energy+=(1n<<BigInt(2*u+e))*dot(bad,bad);return {d,energy,u}}
function gram(D){return D.map(a=>D.map(b=>dot(a,b)))}
function admits(B,f,Q){let D=B.map(w=>defects(w,f,Q).d),G=gram(D),l=B.map(w=>w.reduce((a,b)=>a+b,0n));let rows=Array.from({length:D[0].length},(_,j)=>D.map(d=>d[j]));let r=rank(rows),g=rank(G);if(r!==g)throw Error('Gram kernel');let direct=rank([...rows,l])>r,viaGram=rank([...G,l])>g;if(direct!==viaGram)throw Error('admission');return viaGram}
let seed=12345;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
let games=0,dictChecks=0,robustChecks=0,sharpChecks=0;
for(let n=1;n<=3;n++){let M=1<<n,points=Array.from({length:M},(_,i)=>Array.from({length:M},(_,j)=>BigInt(i===j)));
for(let q=0;q<M;q++){let Q=Array.from({length:n},(_,j)=>Boolean(q&(1<<j)));
for(let t=0;t<(1<<M);t++){let f=Array.from({length:M},(_,i)=>Boolean(t&(1<<i))),yes=truth(f,Q);games++;
if(admits(points,f,Q)!==yes)throw Error('point completeness');dictChecks++;
let B=Array.from({length:3},()=>{let m=rand(M),b=rand(2);return Array.from({length:M},(_,i)=>{let v=i&m,p=0;while(v){p^=1;v&=v-1}return BigInt(p===b)})});
let got=admits(B,f,Q);if(got&&!yes)throw Error('false dictionary admission');dictChecks++;
if(!yes){for(let k=0;k<3;k++){let W=Array.from({length:M},()=>BigInt(rand(17)-8)),root=W.reduce((a,b)=>a+b,0n),{energy,u}=defects(W,f,Q);if(BigInt(u+1)*energy<root*root)throw Error('robust false bound');robustChecks++}}
}}}
for(let u=1;u<=12;u++){let M=1<<u,W=Array(M).fill(1n);W[0]=0n;W[1]=2n;let f=Array(M).fill(true);f[0]=false;let {d,energy}=defects(W,f,Array(u).fill(true));if(d.filter(x=>x!==0n).length!==1||d.find(x=>x!==0n)!==-2n||energy!==BigInt(M)**2n)throw Error('sharp defect');sharpChecks++}
console.log(JSON.stringify({games,dictChecks,robustChecks,sharpChecks,discrepancies:0}));
