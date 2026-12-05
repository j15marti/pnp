const check = function check(){
 let seed=184291; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 function assert(b){if(!b)throw Error("assert")}
 function span(v){let s=[0];for(let x of v)s=s.concat(s.map(y=>x^y));return s}
 function add(B,x){for(let y of B)x=Math.min(x,x^y);if(!x)return false;B.push(x);B.sort((a,b)=>b-a);return true}
 function basis(xs){let B=[];for(let x of xs)add(B,x);return B}
 function reduce(B,x){for(let y of B)x=Math.min(x,x^y);return x}
 function fw(a){a=a.slice();for(let k=1;k<a.length;k*=2)for(let i=0;i<a.length;i+=2*k)for(let j=0;j<k;j++){let x=a[i+j],y=a[i+j+k];a[i+j]=x+y;a[i+j+k]=x-y}return a}
 let mults=0,adds=0;
 function str(A,B){let n=A.length;if(n===1){mults++;return [[A[0][0]*B[0][0]]]}let h=n/2;
 const sub=(M,r,c)=>Array.from({length:h},(_,i)=>M[r*h+i].slice(c*h,(c+1)*h));
 const plus=(M,N,s=1)=>M.map((r,i)=>r.map((x,j)=>{adds++;return x+s*N[i][j]}));
 let a=sub(A,0,0),b=sub(A,0,1),c=sub(A,1,0),d=sub(A,1,1),e=sub(B,0,0),f=sub(B,0,1),g=sub(B,1,0),h2=sub(B,1,1);
 let p=str(plus(a,d),plus(e,h2)),q=str(plus(c,d),e),r=str(a,plus(f,h2,-1)),s=str(d,plus(g,e,-1)),t=str(plus(a,b),h2),u=str(plus(c,a,-1),plus(e,f)),v=str(plus(b,d,-1),plus(g,h2));
 let C=plus(plus(plus(p,s),t,-1),v),D=plus(r,t),E=plus(q,s),F=plus(plus(plus(p,q,-1),r),u);
 return C.map((row,i)=>row.concat(D[i])).concat(E.map((row,i)=>row.concat(F[i])));
 }
 function rect(A,B){let n=A.length,k=B.length,m=B[0].length,h=Math.min(n,k,m);let R=Array.from({length:n},()=>Array(m).fill(0));for(let i=0;i<n;i+=h)for(let j=0;j<m;j+=h)for(let l=0;l<k;l+=h){let C=str(A.slice(i,i+h).map(r=>r.slice(l,l+h)),B.slice(l,l+h).map(r=>r.slice(j,j+h)));for(let a=0;a<h;a++)for(let b=0;b<h;b++){R[i+a][j+b]+=C[a][b];adds++}}return R}
 let checks=0,states=0,witnesses=0,nonzeroI=0,nonzeroD=0,affine=0;
 function trial(m,X,Y,Z){let cap=1<<m;const SX=new Set(X),SY=new Set(Y),SZ=new Set(Z);
 let I=basis(X.filter(x=>SY.has(x)&&SZ.has(x))),is=span(I),t=I.length;
 let xp=[...new Set(X.map(x=>reduce(I,x)))],yp=[...new Set(Y.map(x=>reduce(I,x)))],zp=[...new Set(Z.map(x=>reduce(I,x)))],zset=new Set(zp);
 let pack=(x,y)=>x|(y<<m),unpack=h=>[h&(cap-1),h>>m],H=[];
 for(let x of xp)for(let y of yp)if(zset.has(x^y))H.push(pack(x,y));
 let A=basis(H.filter(h=>{let [x,y]=unpack(h);return x===y})),B=basis(H.filter(h=>unpack(h)[1]===0)),C=basis(H.filter(h=>unpack(h)[0]===0));
 let all=basis(A.concat(B,C));assert(all.length===A.length+B.length+C.length);
 let D=[];for(let h of basis(H))if(add(all,h))D.push(h);assert((1<<all.length)===H.length);
 let as=span(A),bs=span(B),cs=span(C),ds=span(D),w=Math.max(Math.log2(X.length),Math.log2(Y.length),Math.log2(Z.length));
 assert(t+D.length+Math.log2(bs.length*cs.length)<=w+1e-9);
 assert(t+D.length+Math.log2(as.length*bs.length)<=w+1e-9);
 assert(t+D.length+Math.log2(as.length*cs.length)<=w+1e-9);
 if(t)nonzeroI++;if(D.length)nonzeroD++;
 let ox=rand(cap),oy=rand(cap),oz=ox^oy;if(ox||oy)affine++;
 let f=new Set(X.filter(()=>rand(3)>0).map(x=>x^ox)),g=new Set(Y.filter(()=>rand(3)>0).map(y=>y^oy));
 let expected=new Map(Z.map(z=>[z^oz,0]));for(let x of f)for(let y of g)if(expected.has(x^y))expected.set(x^y,expected.get(x^y)+1);
 let got=new Map(Z.map(z=>[z^oz,0]));
 for(let d of ds){
   let U=as.map(a=>bs.map(b=>{let [x]=unpack(a^b^d);return fw(is.map(i=>+f.has(x^i^ox)))}));
   let V=as.map(a=>cs.map(c=>{let [,y]=unpack(a^c^d);return fw(is.map(i=>+g.has(y^i^oy)))}));
   let out=bs.map(()=>cs.map(()=>Array(is.length).fill(0)));
   for(let q=0;q<is.length;q++){
     let P=rect(bs.map((_,b)=>as.map((_,a)=>U[a][b][q])),as.map((_,a)=>cs.map((_,c)=>V[a][c][q])));
     for(let b=0;b<bs.length;b++)for(let c=0;c<cs.length;c++)out[b][c][q]=P[b][c];
   }
   for(let b=0;b<bs.length;b++)for(let c=0;c<cs.length;c++){let [x,y]=unpack(bs[b]^cs[c]^d),z=x^y;let arr=fw(out[b][c]);for(let i=0;i<is.length;i++){assert(arr[i]%is.length===0);got.set(z^is[i]^oz,arr[i]/is.length)}}
 }
 for(let [z,v] of expected){assert(got.get(z)===v);states++;if(v){assert([...f].some(x=>g.has(x^z)));witnesses++}}
 checks++;
 }
 for(let i=0;i<700;i++){let m=3+rand(5);let gen=()=>span(basis(Array.from({length:rand(m+1)},()=>rand(1<<m))));trial(m,gen(),gen(),gen())}
 // structured common intersection, three independent pair spaces, and diagonal residual
 for(let t=0;t<=2;t++)for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)for(let d=0;d<=1;d++){
  let n=0,vec=k=>Array.from({length:k},()=>1<<(n++)),I=vec(t),A=vec(a),B=vec(b),C=vec(c),D=vec(d),E=vec(d);
  if(n>10)continue;
  trial(Math.max(1,n),span(I.concat(A,B,D)),span(I.concat(A,C,E)),span(I.concat(B,C,D.map((x,i)=>x^E[i]))));
 }
 return {checks,states,witnesses,nonzeroI,nonzeroD,affine,mults,adds,failures:0};
};
console.log(JSON.stringify(check(),null,2));
