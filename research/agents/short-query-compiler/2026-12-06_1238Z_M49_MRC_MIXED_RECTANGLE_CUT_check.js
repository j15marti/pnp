const run = function(){
 let tests=0;function check(x){tests++;if(!x)throw Error("failed "+tests)}
 let seed=391623;function rnd(k){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k}
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 function mul(x,y,n,p){let z=0;while(y){if(y&1)z^=x;y>>=1;x<<=1;if(x&(1<<n))x^=p}return z}
 function rank(M,n){let a=Array.from({length:n},(_,i)=>(M>>(i*n))&((1<<n)-1));let r=0;for(let j=0;j<n;j++){let k=a.findIndex((v,i)=>i>=r&&((v>>j)&1));if(k<0)continue;[a[r],a[k]]=[a[k],a[r]];for(let i=r+1;i<n;i++)if((a[i]>>j)&1)a[i]^=a[r];r++}return r}
 function mat(n,p,a,j){let M=0;for(let i=0;i<n;i++)for(let k=0;k<n;k++){let z=1<<k;for(let l=0;l<j;l++)z=mul(z,z,n,p);if(mul(1<<i,mul(a,z,n,p),n,p)&1)M|=1<<(i*n+k)}return M}
 function bil(M,x,y,n){let z=0;for(let i=0;i<n;i++)if((x>>i)&1)z^=parity(((M>>(i*n))&((1<<n)-1))&y);return z}
 let n=2,N=1<<n;
 for(let M=0;M<16;M++)for(let A=0;A<16;A++)for(let B=0;B<16;B++){let v=0;for(let x=0;x<N;x++)for(let y=0;y<N;y++)if((A>>x&1)&&(B>>y&1))v+=bil(M,x,y,n)?-1:1;let aa=0,bb=0;for(let i=0;i<N;i++){aa+=(A>>i)&1;bb+=(B>>i)&1}check(v*v<=aa*bb*2**(2*n-rank(M,n)))}
 const rectTests=tests;
 for(const [n,p] of [[2,7],[3,11],[4,19],[5,37]]){const N=1<<n;for(let d=1;d<=Math.min(n-1,2);d++)for(let a=1;a<N;a++)for(let k=0;k<N**d;k++){let M=mat(n,p,a,0),v=k;for(let j=1;j<=d;j++){M^=mat(n,p,v%N,j);v=Math.floor(v/N)}check(rank(M,n)>=n-d)}}
 const fieldTests=tests-rectTests;
 n=4;N=1<<n;const p=19,d=1,bank=Array.from({length:N},(_,a)=>mat(n,p,a,1));
 function tree(depth){if(!depth||rnd(5)===0)return {out:rnd(2)};let kind=rnd(3),M=0,D=0;if(kind===2){D=rnd(2)?0:1<<rnd(n*n);M=bank[rnd(N)]^D}return {kind,M,D,A:rnd(1<<N),B:rnd(1<<N),kids:[tree(depth-1),tree(depth-1)]}}
 function spanmax(v){let z=[0];for(const M of v)z=z.concat(z.map(x=>x^M));return Math.max(...z.map(M=>rank(M,n)))}
 function cap(T,t=0,c=0,v=[]){if(T.out!==undefined)return t+c+spanmax(v);return Math.max(...T.kids.map(K=>cap(K,t+1,c+(T.kind===2?1:0),T.kind===2?v.concat(T.D):v)))}
 function evalT(T,x,y){if(T.out!==undefined)return T.out;let b=T.kind===0?T.A>>x&1:T.kind===1?T.B>>y&1:(T.A>>x&1)^(T.B>>y&1)^bil(T.M,x,y,n);return evalT(T.kids[b],x,y)}
 for(let i=0;i<300;i++){let T=tree(2),L=cap(T);for(let a=1;a<N;a++){let M=mat(n,p,a,0),v=0;for(let x=0;x<N;x++)for(let y=0;y<N;y++)v+=(bil(M,x,y,n)^evalT(T,x,y))?-1:1;check(v*v<=2**(3*n+L+d))}}
 return {tests,rectTests,fieldTests,treeTests:tests-rectTests-fieldTests}
};
console.log(run());
