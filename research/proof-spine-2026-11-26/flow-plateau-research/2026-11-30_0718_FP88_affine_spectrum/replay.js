/* Independent FP88 exact affine spectrum replay, Node.js. */
function verify(){
 const out=[];
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const bks=(yes)=>{let F=[...S([1,2,2],4,5,6),...S([1,-2,-2],7,8,9),...S([-1,3,3],10,11,12),...S([-1,-3,-3],13,14,15)];return F.map((c,i)=>c.map(l=>yes&&Math.abs(l)==1&&(i==0||i==10)?-l:l));};
 const parity=g=>Array.from({length:g},(_,j)=>[0,3,5,6].map(k=>[0,1,2].map(i=>(3*j+i+1)*(k>>i&1?-1:1)))).flat();
 const energy=(F,x)=>F.filter(c=>c.every(l=>((x>>(Math.abs(l)-1)&1)==0)==(l>0))).length;
 const W=A=>{for(let h=1;h<A.length;h*=2)for(let j=0;j<A.length;j+=2*h)for(let i=j;i<j+h;i++){const x=A[i],y=A[i+h];A[i]=x+y;A[i+h]=x-y;}return A;};
 for(const [F,n,e] of [[parity(1),3,0],[parity(2),6,1],[bks(false),15,0],[bks(false),15,1],[bks(true),15,0]]){
   for(let v=1;v<=n;v++)if(F.flat().filter(l=>l==v).length!=2||F.flat().filter(l=>l==-v).length!=2)throw Error('balance');
   const X=Array.from({length:1<<n},(_,i)=>i).filter(x=>energy(F,x)==e);
   if(!X.length){out.push({n,e,Z:0});continue;}
   const a=X[0],p=Array(n).fill(0);
   for(const x of X){let v=x^a;for(let i=n-1;i>=0;i--)if(v>>i&1){if(p[i])v^=p[i];else{p[i]=v;break;}}}
   const B=p.filter(Boolean),d=B.length,L=1<<d,M=Array.from({length:n},(_,i)=>B.reduce((s,b,j)=>s|((b>>i&1)<<j),0));
   const A=Array(L).fill(0);
   for(const c of F)for(let h=0;h<8;h++){let j=0,sg=0;for(let i=0;i<3;i++)if(h>>i&1){const v=Math.abs(c[i])-1;j^=M[v];sg^=(a>>v&1)^(c[i]<0);}A[j]+=sg?-1:1;}
   W(A);let num=0;
   for(let z=0;z<L;z++){let x=a;for(let j=0;j<d;j++)if(z>>j&1)x^=B[j];if(A[z]!==8*energy(F,x))throw Error('energy');A[z]=+(A[z]===8*e);num+=A[z];}
   if(num!==X.length)throw Error('count');W(A);
   let guards=0;
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let b=0;b<4;b++){let u=(a>>i&1)^(b&1),v=(a>>j&1)^(b>>1);let got=(A[0]+(u?-1:1)*A[M[i]]+(v?-1:1)*A[M[j]]+((u^v)?-1:1)*A[M[i]^M[j]])/4;let ref=X.filter(x=>(x>>i&1)==(b&1)&&(x>>j&1)==(b>>1)).length;if(got!==ref)throw Error('guard');guards++;}
   out.push({n,e,Z:num,d,chartWords:L,guards});
 }
 return out;
}
console.log(JSON.stringify(verify(),null,2));
