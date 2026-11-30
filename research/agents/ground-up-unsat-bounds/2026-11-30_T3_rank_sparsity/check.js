function check(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const bit=i=>1n<<BigInt(i);
 const wt=v=>{let k=0;for(;v;v&=v-1n)k++;return k};
 const rank=rows=>{const piv=new Map();let xors=0;for(let x of rows){while(x){const p=x.toString(2).length-1;if(!piv.has(p)){piv.set(p,x);break}x^=piv.get(p);xors++}}return [piv.size,xors]};
 const out=[];let rowChecks=0,intervalChecks=0,rankXors=0,bruteWords=0;
 for(const n of [9,12,24,48,96,192,384,768,1536]){
  const C=Array.from({length:n},(_,i)=>[i,(i+1)%n,(i+2)%n]);const P=[[0,1,3],[2,4,7],[5,6,8]];for(let i=9;i<n;i+=3)P.push([i,i+1,i+2]);
  const A=[...C,...P].map(c=>c.reduce((s,j)=>s^bit(j),0n));
  const pos=new Array(n).fill(0),neg=new Array(n).fill(0);C.forEach(c=>{pos[c[0]]++;neg[c[1]]++;neg[c[2]]++});P.forEach(c=>c.forEach(i=>pos[i]++));
  assert(pos.every(x=>x===2)&&neg.every(x=>x===2),"balance");const [ar,rx]=rank(A);rankXors+=rx;assert(ar===n,"rank");
  if(n<=12){let sat=0,no=0;for(let x=0;x<2**n;x++){bruteWords++;const a=i=>(x>>i)&1;if(!C.every(c=>a(c[0])||!a(c[1])||!a(c[2]))||!P.every(c=>c.some(a)))continue;if(a(0)&&a(1)){if(a(2))sat++;else no++}}assert(sat===1&&no===0,"guard");}
  const dimacs=`p cnf ${n} ${A.length}\n`+C.map(c=>`${c[0]+1} -${c[1]+1} -${c[2]+1} 0\n`).join("")+P.map(c=>c.map(i=>i+1).join(" ")+" 0\n").join("");
  for(const b of [...new Set([3,5,10,Math.ceil(Math.sqrt(n)),n])].filter(b=>b>=3&&b<=n)){
   const S=Array(n).fill(0n),SA=Array(n).fill(0n),D=Array(n).fill(0n),load=Array(A.length).fill(0);
   for(let a=0;a<n;a+=b){let end=Math.min(a+b,n);for(let i=a;i<end;i++){if(i>=a+2){S[i]=bit(i-2)^S[i-1]^S[i-2];SA[i]=A[i-2]^SA[i-1]^SA[i-2]}D[i]=bit(i)^SA[i];let actual=0n,z=S[i];while(z){const low=z&-z;let j=low.toString(2).length-1;actual^=A[j];load[j]++;z^=low}assert(actual===SA[i],"SA");rowChecks++;}}
   const w=Math.max(...load);const [h,hx]=rank(D);rankXors+=hx;assert(w<=b-2&&h<=2*Math.ceil(n/b),"upper");const t=w+1,ell=3*t,lower=Math.floor((n-9)/ell);const res=[];
   for(let a=9;a+ell<=n;a+=ell){let u=0n;for(let j=a;j<a+ell;j+=3)u|=bit(j)|bit(j+1);let syn=0n;for(let j=0;j<A.length;j++)if(wt(A[j]&u)%2)syn|=bit(j);assert(wt(syn)===2&&wt(u)===2*t,"interval");let v=0n;for(let i=0;i<n;i++)if(wt(D[i]&u)%2)v|=bit(i);assert(v!==0n,"nonzero");res.push(v);intervalChecks++}
   const [rr,xx]=rank(res);rankXors+=xx;assert(rr===lower&&h>=lower,"lower");out.push({n,m:A.length,N:dimacs.length*8,b,w,h,lower});
  }
 }
 return {out,rowChecks,intervalChecks,rankXors,bruteWords,discrepancies:0};
}
console.log(JSON.stringify(check(),null,2));
