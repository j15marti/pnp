function check(){
 let seed=49321;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 function assert(v){if(!v)throw Error("failed")}
 function rank(A){if(!A.length)return 0;let B=A.map(r=>r.slice()),r=0;for(let j=0;j<B[0].length&&r<B.length;j++){let k=r;while(k<B.length&&!B[k][j])k++;if(k===B.length)continue;[B[k],B[r]]=[B[r],B[k]];for(let i=r+1;i<B.length;i++)if(B[i][j])for(let l=j;l<B[i].length;l++)B[i][l]^=B[r][l];r++}return r}
 function basis(A){let I=[];for(let i=0;i<A.length;i++)if(rank([...I.map(j=>A[j]),A[i]])>I.length)I.push(i);return I}
 function inv(A){let n=A.length,B=A.map((r,i)=>r.concat(Array.from({length:n},(_,j)=>+(i===j))));for(let j=0;j<n;j++){let k=j;while(k<n&&!B[k][j])k++;assert(k<n);[B[j],B[k]]=[B[k],B[j]];for(let i=0;i<n;i++)if(i!==j&&B[i][j])for(let l=0;l<2*n;l++)B[i][l]^=B[j][l]}return B.map(r=>r.slice(n))}
 function mul(a,b){let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&4)a^=7}return v}
 function vm(v,M){return M[0].map((_,j)=>v.reduce((s,x,i)=>s^mul(x,M[i][j]),0))}
 function evaluate(f,m){let R=[],C=[],I=[],T=[];for(let i=0;i<=m;i++){let M=Array.from({length:2**i},(_,u)=>f.slice(u*2**(m-i),(u+1)*2**(m-i)));let rows=basis(M);let cols=basis(M[0].map((_,j)=>rows.map(u=>M[u][j])));R.push(rows);C.push(cols);assert(rows.length===cols.length);I.push(rows.length?inv(rows.map(u=>cols.map(v=>M[u][v]))):[])}
 if(!R[0].length){assert(f.every(x=>!x));return [0,0,0]}
 for(let i=0;i<m;i++){T.push([0,1].map(b=>R[i].map(u=>vm(C[i+1].map(v=>f[(2*u+b)*2**(m-i-1)+v]),I[i+1]))))}
 function calc(w){let v=[1];for(let i=0;i<m;i++){let A=T[i][0].map((row,j)=>row.map((a,l)=>mul(a,w[i][0])^mul(T[i][1][j][l],w[i][1])));v=vm(v,A)}return v[0]}
 let points=0,cubes=0,field=0;
 for(let x=0;x<f.length;x++){let w=Array.from({length:m},(_,i)=>((x>>(m-i-1))&1)?[0,1]:[1,0]);assert(calc(w)===f[x]);points++}
 for(let s=0;s<(m<=4?3**m:60);s++){let z=m<=4?s:rand(3**m);let w=Array.from({length:m},()=>{let a=z%3;z=Math.floor(z/3);return a===0?[1,0]:a===1?[0,1]:[1,1]});let v=0;for(let x=0;x<f.length;x++){if(w.every((a,i)=>a[(x>>(m-i-1))&1]))v^=f[x]}assert(calc(w)===v);cubes++}
 for(let j=0;j<6;j++){let w=Array.from({length:m},()=>[rand(4),rand(4)]),v=0;for(let x=0;x<f.length;x++){let y=f[x];for(let i=0;i<m;i++)y=mul(y,w[i][(x>>(m-i-1))&1]);v^=y}assert(calc(w)===v);field++}
 return [points,cubes,field]}
 let counts={tables:0,points:0,subcubes:0,field:0,codeCuts:0,uniformSyndrome:0,rankOnePatch:0};
 function run(f,m){let [a,b,c]=evaluate(f,m);counts.tables++;counts.points+=a;counts.subcubes+=b;counts.field+=c}
 for(let m=1;m<=3;m++)for(let t=0;t<2**(2**m);t++)run(Array.from({length:2**m},(_,i)=>(t>>i)&1),m);
 for(let m=4;m<=6;m++)for(let j=0;j<70;j++)run(Array.from({length:2**m},()=>rand(2)),m);
 for(let n=1;n<=4;n++)for(let z=0;z<(n<=2?2**(2*n*n):64);z++){
 let H=Array.from({length:n},(_,i)=>Array.from({length:2*n},(_,j)=>n<=2?(z>>(2*n*i+j))&1:rand(2)));
 let N=2*n,HR=rank(H);
 function syn(x,cols){let a=0;for(let i=0;i<n;i++){let b=0;for(let j=0;j<cols.length;j++)b^=H[i][cols[j]]*((x>>j)&1);a|=b<<i}return a}
 for(let mask=0;mask<2**N;mask++){let A=[],B=[];for(let j=0;j<N;j++)((mask>>j)&1?A:B).push(j);
 let rA=rank(H.map(row=>A.map(j=>row[j]))),rB=rank(H.map(row=>B.map(j=>row[j])));
 let M=Array.from({length:2**A.length},(_,u)=>Array.from({length:2**B.length},(_,v)=>+(syn(u,A)===syn(v,B))));
 let rr=rank(M);assert(rr===2**(rA+rB-HR));counts.codeCuts++;
 let hist={};for(let u=0;u<M.length;u++)for(let v=0;v<M[u].length;v++)if(M[u][v]){let s=syn(u,A);hist[s]=(hist[s]||0)+1}
 let h=Object.values(hist);assert(h.length===rr&&h.every(x=>x===h[0]));counts.uniformSyndrome++;
 let u=rand(M.length),v=rand(M[0].length);M[u][v]^=1;assert(Math.abs(rank(M)-rr)<=1);counts.rankOnePatch++;
 }}
 return counts
}
console.log(JSON.stringify(check(),null,2));
