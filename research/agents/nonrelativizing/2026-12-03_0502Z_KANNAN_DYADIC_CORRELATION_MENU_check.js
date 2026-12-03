// DCM-1 regression; node this-file.js. No asymptotic or runtime claim.
const counts=(n,r)=>{const b=Array.from({length:n+1},()=>Array(r+1).fill(0n));for(let i=0;i<=n;i++){b[i][0]=1n;for(let j=1;j<=r;j++) b[i][j]=i===0?1n:b[i-1][j]+b[i-1][j-1]}return b};
function unrank(n,r,z,b){let mask=0;for(let i=n;i>0;i--){const z0=b[i-1][r];if(z>=z0){z-=z0;mask|=1<<(i-1);r--;if(r<0)throw Error("invalid");}}if(z!==0n)throw Error("rank");return mask}
const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
let ranks=0,sets=0,partial=0,menus=0;
for(let n=1;n<=12;n++)for(let r=0;r<=n;r++){const b=counts(n,r),got=new Set();for(let z=0n;z<b[n][r];z++){let e=unrank(n,r,z,b);if(pop(e)>r||got.has(e))throw Error("mask");got.add(e);ranks++}for(let e=0;e<2**n;e++)if(got.has(e)!==(pop(e)<=r))throw Error("missing");sets++}
for(let n=1;n<=7;n++)for(let t=0;t<2**n;t++)for(let p=0;p<3**n;p++){let a=p,C=0,W=0,u=0,v=0;for(let i=0;i<n;i++){const b=(t>>i)&1,x=a%3;a=Math.floor(a/3);if(x===2){u+=b===0;v+=b===1}else {C+=x===b;W+=x!==b;u+=x===b;v+=x===b}}if(u+v!==n+C-W)throw Error("completion");partial++}
for(let m=16;m<=250;m++){let M=1n<<BigInt(m);let b=BigInt(Math.ceil(Math.log2(m+1)));for(let j=Math.ceil(2*Math.log2(m+1));j<=m-4;j++){let K=1n<<BigInt(j),g=K/(128n*BigInt(m+1));let ell=BigInt((BigInt(m)+g+1n).toString(2).length);let L=g*(4n+2n*ell)+ell;if(L>K/8n||L+b+M-2n*K>M-1n)throw Error("budget");menus++}}
console.log(JSON.stringify({ranks,sets,partial,menus,discrepancies:0}));
