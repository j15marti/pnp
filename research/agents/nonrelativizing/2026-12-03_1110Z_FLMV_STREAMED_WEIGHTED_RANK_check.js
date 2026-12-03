"use strict";
// Finite regression only; arrays materialized for small controls.
function run(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 function rem(a,b){let deg=x=>31-Math.clz32(x); while(a&&deg(a)>=deg(b))a^=b<<(deg(a)-deg(b));return a}
 function field(bound){let e=1;while((1<<e)<=bound)e++;let p;
 for(let f=(1<<e)|1;f<(1<<(e+1));f+=2){let ok=true;for(let k=1;k<=Math.floor(e/2)&&ok;k++)for(let g=1<<k;g<(1<<(k+1));g++)if(rem(f,g)===0){ok=false;break}if(ok){p=f;break}}
 assert(p,"irreducible");let size=1<<e;
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>>=1;a<<=1;if(a&size)a^=p}return r}
 function pow(a,k){let r=1;while(k){if(k&1)r=mul(r,a);a=mul(a,a);k>>>=1}return r}
 return {size,mul,pow};}
 function rank(A,n){let m=A.length;if(!m||!n)return 0;let a=Math.min(m,n),b=Math.max(m,n),get=m<=n?(i,j)=>A[i][j]:(i,j)=>A[j][i];const {size,mul,pow}=field(a*(a+b));let best=0;
 for(let z=0;z<size;z++){
 function mv(v){let j=v.length,w=Array(j).fill(0);for(let c=0;c<b;c++){let dot=0;for(let i=0;i<j;i++)if(get(i,c))dot^=v[i];dot=mul(dot,pow(z,c+1));for(let i=0;i<j;i++)if(get(i,c))w[i]^=dot}return w.map((v,i)=>mul(v,pow(z,i+1)))}
 let P=[1];for(let j=1;j<=a;j++){let v=Array(j).fill(0);v[j-1]=1;let s=[1];for(let l=1;l<=j;l++){v=mv(v);s.push(v[j-1])}let Q=[1];for(let l=1;l<=j;l++){let x=P[l]||0;for(let i=1;i<=l;i++)x^=mul(s[i],Q[l-i]);Q.push(x)}P=Q}
 for(let i=1;i<=a;i++)if(P[i])best=Math.max(best,i);if(best===a)break;
 }return best}
 function gauss(A,n){let M=A.map(r=>r.slice()),r=0;for(let j=0;j<n&&r<M.length;j++){let i=r;while(i<M.length&&!M[i][j])i++;if(i===M.length)continue;[M[i],M[r]]=[M[r],M[i]];for(let k=r+1;k<M.length;k++)if(M[k][j])for(let c=j;c<n;c++)M[k][c]^=M[r][c];r++}return r}
 let seed=0x9e3779b9;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
 let rankChecks=0,gameChecks=0,leaves=0,maxQ=0;
 for(let m=1;m<=3;m++)for(let n=1;n<=3;n++)for(let mask=0;mask<2**(m*n);mask++){let A=Array.from({length:m},(_,i)=>Array.from({length:n},(_,j)=>(mask>>(i*n+j))&1));assert(rank(A,n)===gauss(A,n),"rank");rankChecks++}
 for(let t=0;t<100;t++){let m=1+rnd(5),n=1+rnd(6),A=Array.from({length:m},()=>Array.from({length:n},()=>rnd(2)));assert(rank(A,n)===gauss(A,n),"random rank");rankChecks++}
 function dot(row,x){return row.reduce((a,v,i)=>a^(v&x[i]),0)}
 function game(qs,fn){let x=Array(qs.length).fill(0);function rec(i){if(i===qs.length)return fn(x);x[i]=0;let l=rec(i+1);x[i]=1;let r=rec(i+1);return qs[i]?l||r:l&&r}return rec(0)}
 function contracted(H,B,c,qs,pay){let n=qs.length,U=H.concat(B),piv=[],free=[],d=0,r=0;
 if(rank(H.map((row,i)=>row.concat(c[i])),n+1)!==rank(H,n))return false;
 for(let i=n-1;i>=0;i--){let ds=rank(U.map(row=>row.slice(i)),n-i),rs=rank(H.map(row=>row.slice(i)),n-i);
 if(rs>r){if(!qs[i])return false;piv.push(i)}else if(ds>d)free.push(i);d=ds;r=rs}
 free.reverse();maxQ=Math.max(maxQ,free.length);assert(free.length===d-r,"residual");
 return game(free.map(i=>qs[i]),bits=>{leaves++;let x=Array(n).fill(0);free.forEach((i,j)=>x[i]=bits[j]);let rhs=H.map((row,i)=>c[i]^dot(row,x));
 for(let j=0;j<piv.length;j++){let J=piv.filter((_,l)=>l!==j);let M=H.map((row,i)=>J.map(k=>row[k]).concat(rhs[i]));x[piv[j]]=rank(M,J.length+1)>J.length?1:0}
 assert(H.every((row,i)=>dot(row,x)===c[i]),"affine recovery");return pay(B.map(row=>dot(row,x)))})}
 for(let t=0;t<360;t++){let n=1+rnd(5),m=rnd(4),b=rnd(4),H=Array.from({length:m},()=>Array.from({length:n},()=>rnd(2))),B=Array.from({length:b},()=>Array.from({length:n},()=>rnd(2))),c=Array.from({length:m},()=>rnd(2)),qs=Array.from({length:n},()=>rnd(2)),table=Array.from({length:2**b},()=>rnd(2)),pay=y=>!!table[y.reduce((v,z,i)=>v+(z<<i),0)];let truth=game(qs,x=>H.every((row,i)=>dot(row,x)===c[i])&&pay(B.map(row=>dot(row,x))));assert(contracted(H,B,c,qs,pay)===truth,"QBF");gameChecks++}
 return {rankChecks,gameChecks,leaves,maxQ,discrepancies:0}
}
console.log(JSON.stringify(run(), null, 2));
