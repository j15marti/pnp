function check(){
let tests=0,yes=0,no=0,dualTests=0,sharp=0,seed=0x20261203;
function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function pc(x){let n=0;while(x){x&=x-1;n++}return n}
function subs(x){let out=[];for(let s=x;;s=(s-1)&x){out.push(s);if(!s)return out}}
function direct(l,A,D,B){let map=new Map(),n=0;for(let i=0;i<D.length;i++)for(let s of subs(D[i]))map.set(i+":"+s,n++);let piv=new Map();for(let u=0;u<(1<<l);u++)for(let j=0;j<A.length;j++){let r=0n;for(let i=0;i<D.length;i++)if(A[j]>>i&1)r^=1n<<BigInt(map.get(i+":"+(u&D[i])));let b=B[j]>>u&1;while(r){let bit=r&(-r);if(!piv.has(bit)){piv.set(bit,[r,b]);break}const p=piv.get(bit);r^=p[0];b^=p[1]}if(!r&&b)return false}return true}
function dual(l,A,D,B){let min=l+1;for(let lam=1;lam<(1<<A.length);lam++){let row=0,rhs=0;for(let j=0;j<A.length;j++)if(lam>>j&1){row^=A[j];rhs^=B[j]}for(let T=0;T<(1<<l);T++){if(D.some((d,i)=>(row>>i&1)&&((T&d)===T)))continue;for(let u=0;u<(1<<l);u++)if(!(u&T)){let par=0;for(let v of subs(T))par^=rhs>>(u|v)&1;dualTests++;if(par)min=Math.min(min,pc(T));}}}return min}
function width(D){let w=0;for(let s=0;s<(1<<D.length);s++){let arr=D.filter((_,i)=>s>>i&1);if(arr.every((a,i)=>arr.every((b,j)=>i===j||((a&b)!==a&&(a&b)!==b))))w=Math.max(w,arr.length)}return w}
function test(l,A,D,B){const a=direct(l,A,D,B),d=dual(l,A,D,B);if(a!==(d>l)||(!a&&d>width(D)))throw Error(JSON.stringify({l,A,D,B,a,d,w:width(D)}));tests++;if(a)yes++;else no++;}
for(let a=0;a<16;a++)for(let d=0;d<16;d++)for(let b=0;b<256;b++)test(2,[a&3,a>>2],[d&3,d>>2],[b&15,b>>4]);
for(let i=0;i<6000;i++){let l=1+rand(3),n=1+rand(4),m=1+rand(3);test(l,Array.from({length:m},()=>rand(1<<n)),Array.from({length:n},()=>rand(1<<l)),Array.from({length:m},()=>rand(1<<(1<<l))))}
for(let l=1;l<=4;l++){let D=Array.from({length:l},(_,i)=>((1<<l)-1)^(1<<i));for(let b=0;b<(1<<(1<<Math.min(l,3)));b++){let B=[b];let a=direct(l,[(1<<l)-1],D,B),d=dual(l,[(1<<l)-1],D,B);if(a!==!(pc(b)%2)||(!a&&d!==l))throw Error("parity");sharp++}}
return {tests,yes,no,dualTests,sharp,discrepancies:0}
}
console.log(check());
