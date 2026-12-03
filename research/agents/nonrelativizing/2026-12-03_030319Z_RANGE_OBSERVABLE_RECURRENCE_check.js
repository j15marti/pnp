// Exact finite controls; exhaustive truth-table miter, not a SAT performance test.
function checker() {
 const xor=(a,b)=>a^b;
 const parity=x=>{let p=0n;while(x){p^=1n;x&=x-1n;}return Number(p)};
 const bit=(x,i)=>Number((x>>BigInt(i))&1n);
 const pack=a=>a.reduce((v,b,i)=>v|(BigInt(b)<<BigInt(i)),0n);
 function solve(rows,rhs,r) {
   let a=rows.map((x,i)=>x|(BigInt(rhs[i])<<BigInt(r)));
   for(let j=0;j<r;j++){
     let k=a.findIndex((x,i)=>i>=j&&bit(x,j));
     if(k<0) throw Error("singular");
     [a[j],a[k]]=[a[k],a[j]];
     for(let i=0;i<r;i++)if(i!==j&&bit(a[i],j))a[i]^=a[j];
   }
   return pack(a.map(x=>bit(x,r)));
 }
 function orbit(T,o,cap) {
   let f=o,fs=[],rows=[],points=[],queries=0;
   for(let j=0;j<=cap;j++){
     let c=solve(rows,points.map(x=>bit(f,x)),j);
     let pred=0n;for(let i=0;i<j;i++)if(bit(c,i))pred^=fs[i];
     let diff=f^pred;queries++;
     if(!diff)return {fs,c,queries};
     if(j===cap)return null;
     let x=0;while(!bit(diff,x))x++;
     points.push(x);
     rows=rows.map((row,i)=>row|(BigInt(bit(f,points[i]))<<BigInt(j)));
     rows.push(pack([...fs,f].map(g=>bit(g,x))));
     fs.push(f);f=pack(T.map(y=>bit(f,y)));
   }
   throw Error("unreachable");
 }
 function rankIndependent(T,o) {
   let piv=new Map(),f=o,r=0;
   while(true){
     let v=f;
     while(v){let i=v.toString(2).length-1;if(!piv.has(i)){piv.set(i,v);break;}v^=piv.get(i)}
     if(!v)return r;
     r++;f=pack(T.map(y=>bit(f,y)));
   }
 }
 function mul(a,b,c,r){
   let z=0n;while(b){if(b&1n)z^=a;b>>=1n;a<<=1n;if(bit(a,r))a^=(1n<<BigInt(r))|c;}return z;
 }
 function endpoint(model,H,x){
   let {fs,c}=model,r=fs.length;if(!r)return 0;
   let a=1n,b=r===1?c:2n;
   while(H){if(H&1n)a=mul(a,b,c,r);H>>=1n;b=mul(b,b,c,r);}
   return parity(a&pack(fs.map(f=>bit(f,x))));
 }
 const check=(b)=>{if(!b)throw Error("discrepancy")};
 let systems=0,endpoints=0,capChecks=0,lip=0,anf=0,coNP=0;
 for(let code=0;code<256;code++){
   let T=Array.from({length:4},(_,i)=>(code>>(2*i))&3);
   for(let o=0n;o<16n;o++){
     let d=rankIndependent(T,o),model=orbit(T,o,4);check(model.fs.length===d);systems++;
     for(let cap=0;cap<=4;cap++){check(Boolean(orbit(T,o,cap))===(d<=cap));capChecks++}
     for(let x=0;x<4;x++){
       let y=x;
       for(let h=0;h<21;h++){check(endpoint(model,BigInt(h),x)===bit(o,y));y=T[y];endpoints++}
       const h=(1n<<100n)+13n;let seen=[],z=x;while(!seen.includes(z)){seen.push(z);z=T[z]}
       let start=seen.indexOf(z),period=seen.length-start;
       let idx=h<BigInt(seen.length)?Number(h):start+Number((h-BigInt(start))%BigInt(period));
       check(endpoint(model,h,x)===bit(o,seen[idx]));endpoints++;
     }
   }
 }
 for(let u=2;u<=8;u++){
   let M=2**u,T=Array.from({length:M},(_,x)=>(x+M-1)%M),S=T.slice();S[0]=0;
   let o=pack(T.map((_,x)=>x%2));
   check(rankIndependent(T,o)===2);check(rankIndependent(S,o)===M-1);lip++;
 }
 for(let m=3;m<=6;m++){
   let M=2**(2*m+1),P=x=>{let p=1;for(let i=0;i<m;i++)p&=((x>>(2*i))^(x>>(2*i+1)))&1;return p;};
   let T=Array.from({length:M},(_,x)=>x^(P(x)<<(2*m))),o=pack(T.map((_,x)=>x>>(2*m)));
   check(rankIndependent(T,o)===2);
   let a=Array.from({length:2**(2*m)},(_,x)=>P(x));
   for(let i=0;i<2*m;i++)for(let x=0;x<a.length;x++)if(x&(1<<i))a[x]^=a[x^(1<<i)];
   check(a.reduce((x,y)=>x+y,0)===2**m);anf++;
 }
 for(let phi=0n;phi<256n;phi++){
   let T=Array.from({length:16},(_,x)=>(x&7)|(bit(phi,x&7)<<3));
   let o=pack(T.map((_,x)=>x>>3));
   check(rankIndependent(T,o)===(phi===0n?1:2));coNP++;
 }
 return {systems,endpoints,capChecks,lip,anf,coNP,discrepancies:0};
}
console.log(JSON.stringify(checker()));
