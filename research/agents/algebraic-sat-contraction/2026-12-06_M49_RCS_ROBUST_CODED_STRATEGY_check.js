function check(){
 const q=16, mask=15, irr=19; let checks=0;
 const assert=(v)=>{if(!v)throw Error("assertion "+checks);checks++};
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&q)a^=irr}return r}
 function pow(a,e){let r=1;while(e){if(e&1)r=mul(r,a);a=mul(a,a);e>>=1}return r}
 function poly(c,x){let r=0;for(let i=c.length-1;i>=0;i--)r=mul(r,x)^c[i];return r}
 function solve(A,n){let piv=[],r=0;for(let c=0;c<n&&r<A.length;c++){let j=r;while(j<A.length&&!A[j][c])j++;if(j===A.length)continue;[A[r],A[j]]=[A[j],A[r]];let z=pow(A[r][c],q-2);A[r]=A[r].map(v=>mul(v,z));for(let k=0;k<A.length;k++)if(k!==r&&A[k][c]){let v=A[k][c];A[k]=A[k].map((a,i)=>a^mul(v,A[r][i]))}piv.push(c);r++}for(let i=r;i<A.length;i++)if(A[i][n])return null;let x=Array(n).fill(0);for(let i=0;i<r;i++)x[piv[i]]=A[i][n];return x}
 function decode(y,d){const e=Math.floor((q-2-d)/2),l=d+e+1,n=l+e;let A=y.map((v,i)=>{let t=i+1;return [...Array.from({length:l},(_,j)=>pow(t,j)),...Array.from({length:e},(_,j)=>mul(v,pow(t,j))),mul(v,pow(t,e))]});let x=solve(A,n);if(!x)return null;let N=x.slice(0,l),E=[...x.slice(l),1],P=Array(d+1).fill(0);for(let i=N.length-1;i>=e;i--){let z=N[i];P[i-e]=z;for(let j=0;j<=e;j++)N[i-e+j]^=mul(z,E[j])}return N.some(Boolean)?null:P}
 function ext(f,z){let a=0;for(let x=0;x<f.length;x++){let p=f[x];for(let i=0;i<z.length;i++)p=mul(p,(x>>i)&1?z[i]:1^z[i]);a^=p}return a}
 let seed=123456;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16}
 for(let a=1;a<q;a++)assert(mul(a,pow(a,q-2))===1);
 for(let f=0;f<16;f++){let F=Array.from({length:4},(_,i)=>(f>>i)&1);for(let x=0;x<4;x++){let X=[x&1,x>>1];assert(ext(F,X)===F[x]);for(let r=0;r<256;r++){let R=[r&15,r>>4];let y=Array.from({length:q-1},(_,j)=>ext(F,X.map((a,i)=>a^mul(j+1,R[i]))));let e=Math.floor((q-2-2)/2);let p=decode(y,2);assert(p!==null&&p[0]===F[x]);for(let j=0;j<e;j++)y[j]^=1+(rand()%15);p=decode(y,2);assert(p!==null&&p[0]===F[x]);}}}
 for(let x=0;x<4;x++)for(let t=1;t<q;t++){let s=new Set();for(let r=0;r<256;r++)s.add(((x&1)^mul(t,r&15))|(((x>>1)^mul(t,r>>4))<<4));assert(s.size===256)}
 // finite union-bound and acceptance arithmetic; no claims about actual MIP compilation
 for(let total=1;total<=128;total++)for(let bad=0;bad<=total;bad++){// 0.95 <= 1 - (2/3)delta implies delta <= .075
 if(20*(3*total-2*bad)>=57*total)assert(40*bad<=3*total)}
 return checks;
}
console.log('finite checks:',check());
