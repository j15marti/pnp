function check(){
const pc=x=>{let n=0;for(;x;x&=x-1)n++;return n};
const hash=(a,x,m,r)=>{let y=0;for(let i=0;i<r;i++){let z=0;for(let j=0;j<m;j++)z^=((a>>(m-1+i-j))&1)*((x>>j)&1);y|=z<<i}return y};
const image=(a,S,m,r)=>{let z=0;for(let x=0;x<(1<<m);x++)if((S>>x)&1)z|=1<<hash(a,x,m,r);return z};
const shift=(A,v,r)=>{let B=0;for(let y=0;y<(1<<r);y++)if((A>>y)&1)B|=1<<(y^v);return B};
const expand=(A,r)=>{let B=A;for(let v=0;v<(1<<r);v++){let C=A|shift(A,v,r);if(pc(C)>pc(B))B=C}return B};
let collision=0,sets=0,cover=0,sound=0,greedy=0,karatsuba=0,precision=0;
for(let m=1;m<=6;m++)for(let r=1;r<=m;r++)for(let x=1;x<(1<<m);x++){let n=0;for(let a=0;a<(1<<(m+r-1));a++)if(hash(a,x,m,r)===0)n++;if(n!==(1<<(m-1)))throw Error("collision");collision++}
for(let m=1;m<=3;m++)for(let r=1;r<=m;r++){let d=Math.ceil(Math.log2(m+1)),full=(1<<(1<<r))-1;for(let S=0;S<(1<<(1<<m));S++){sets++;let best=0;for(let a=0;a<(1<<(m+r-1));a++){let A=image(a,S,m,r);if(pc(A)>pc(best))best=A;let B=A;for(let j=0;j<d;j++)B=expand(B,r);if(B===full){if(pc(S)*(1<<d)<(1<<r))throw Error("sound");sound++}}if(pc(S)>=(1<<r)){if(pc(best)<(1<<(r-1)))throw Error("image");for(let j=0;j<d;j++)best=expand(best,r);if(best!==full)throw Error("cover");cover++}}}
for(let r=1;r<=4;r++){let full=(1<<(1<<r))-1;for(let A=0;A<=full;A++){let B=expand(A,r),q=(1<<r)-pc(A),q1=(1<<r)-pc(B);if(q1*(1<<r)>q*q)throw Error("greedy");greedy++}}
const mul=(x,y,n)=>{if(n===1)return x&y;let h=n/2,mask=(1n<<BigInt(h))-1n,x0=x&mask,x1=x>>BigInt(h),y0=y&mask,y1=y>>BigInt(h),a=mul(x0,y0,h),b=mul(x1,y1,h),c=mul(x0^x1,y0^y1,h)^a^b;return a^(c<<BigInt(h))^(b<<BigInt(n))};
for(let n of [1,2,4,8])for(let x=0;x<(1<<n);x++)for(let y=0;y<(1<<n);y++){let z=0n;for(let i=0;i<n;i++)if((y>>i)&1)z^=BigInt(x)<<BigInt(i);if(z!==mul(BigInt(x),BigInt(y),n))throw Error("mul");karatsuba++}
for(let m=1;m<=256;m++)for(let j=1;j<=16;j++){let eta=1/j,B=Math.ceil(Math.log2(8*(m+1)/eta)),v=Math.ceil(8*B/eta),M=m*v,d=Math.ceil(Math.log2(M+1));if((d+1)/v>Math.log2(1+eta))throw Error("precision");precision++}
return {collision,sets,cover,sound,greedy,karatsuba,precision,discrepancies:0}
}
console.log(check());
