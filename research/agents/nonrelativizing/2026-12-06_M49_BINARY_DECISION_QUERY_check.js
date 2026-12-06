"use strict";
function checkBDQ(){
 const counts={walsh:0,fibers:0,noisy:0,gate:0,game:0,packet:0};
 const ok=(x,k)=>{if(!x)throw Error("failure "+k);counts[k]++};
 const wt=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const mod=(x,q)=>((x%q)+q)%q;
 const tree=(Y,a,q)=>{if(Y.length===1)return Y[0];const h=Y.length/2;return mod(tree(Y.slice(0,h),a%h,q)+(a>=h?-1:1)*tree(Y.slice(h),a%h,q),q)};
 const binom=(n,k)=>{let v=1;for(let j=1;j<=k;j++)v=v*(n-j+1)/j;return Math.round(v)};
 for(const N of [2,4,8])for(const q of [3,5,7]){
  const d=Math.ceil(Math.log2(q)), banks=[];
  for(let y=0;y<2**N;y++){
   const Y=Array.from({length:N},(_,i)=>(y>>i)&1);
   const vals=Y.map((_,a)=>mod(Y.reduce((s,b,x)=>s+((wt(a&x)&1)?-b:b),0),q));
   vals.forEach((v,a)=>ok(v===tree(Y,a,q),"walsh"));
   banks.push(vals);
  }
  for(let mask=1;mask<2**N;mask++){
   const A=Array.from({length:N},(_,a)=>a).filter(a=>(mask>>a)&1),c=A.length,t=N/c;
   const D=Array.from({length:q},(_,u)=>Math.abs(Math.cos(Math.PI*u/q))**t).reduce((a,b)=>a+b,0);
   const prob=Math.min(2**(-c),(D/q)**c), cap=(2**N)*prob;
   const hist=new Map();
   for(const Z of banks){let key=0;for(const a of A)key=key*2**d+Z[a];hist.set(key,(hist.get(key)||0)+1)}
   ok(Math.max(...hist.values())<=cap+1e-8,"fibers");
   if(c<=2||(c===3&&q===3)){
    const b=c*d,e=Math.floor(b/4),V=Array.from({length:e+1},(_,i)=>binom(b,i)).reduce((x,y)=>x+y,0);
    for(let center=0;center<2**b;center++){
     let mass=0;for(const [v,count] of hist)if(wt(v^center)<=e)mass+=count;
     ok(mass<=cap*V+1e-7,"noisy");
    }
   }
  }
 }
 // Standard width-three Tseitin clauses for AND, XOR, NOT.
 const clauses={and:[[-1,-2,3],[1,-3],[2,-3]],xor:[[1,2,-3],[-1,-2,-3],[1,-2,3],[-1,2,3]],not:[[1,3],[-1,-3]]};
 for(const [g,cs] of Object.entries(clauses))for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let z=0;z<2;z++){
  const v=[0,a,b,z],sat=cs.every(C=>C.some(l=>l>0?v[l]===1:v[-l]===0)), truth=g==="and"?(a&b):g==="xor"?(a^b):1-a;
  ok(sat===(z===truth),"gate");
 }
 // Every label polarity has a witness iff SAT flag and authentic label.
 for(let F=0;F<256;F++)for(let v=0;v<2;v++){
  const admitted=[0,1].map(i=>Array.from({length:8},(_,w)=>w).some(w=>((F>>w)&1)&&i===v));
  ok(admitted.filter(Boolean).length===Number(F!==0),"game");
  ok(admitted[v]===(F!==0),"game");
 }
 // Exhaustive small codebook unions for actual source bits: 2-bit online transcript,
 // N=4, c=2, q=3; codebooks of <=2 centers, error <=1.
 const N=4,q=3,A=[0,1],d=2,c=2,b=4,t=2,D=1+2**(1-t),cap=2**N*Math.min(2**(-c),(D/q)**c),V=1+b;
 const words=Array.from({length:16},(_,y)=>A.reduce((acc,a)=>acc*2**d+tree(Array.from({length:N},(_,i)=>(y>>i)&1),a,q),0));
 for(let u=0;u<16;u++)for(let v=0;v<16;v++){
  const mass=words.filter(z=>wt(z^u)<=1||wt(z^v)<=1).length;
  ok(mass<=Math.min(16,2*cap*V)+1e-8,"packet");
 }
 return counts;
}
console.log(JSON.stringify(checkBDQ()));

function packetControls(){
 const wt=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const hist=new Map(),N=16,c=4,q=3,d=2,e=1,B=8;
 for(let y=0;y<2**N;y++){
   let code=0;for(let a=0;a<c;a++){let z=0;for(let x=0;x<N;x++)z+=((y>>x)&1)*((wt(a&x)&1)?-1:1);code=4*code+((z%q)+q)%q}
   hist.set(code,(hist.get(code)||0)+1);
 }
 const entries=[...hist],sets=Array.from({length:2**B},(_,u)=>entries.map(([z])=>wt(u^z)<=e));
 const cap=2**N*((1+2**(1-N/c))/q)**c,V=1+B;
 let count=0,max=0;
 for(let u=0;u<2**B;u++)for(let v=0;v<2**B;v++){
   let mass=0;for(let i=0;i<entries.length;i++)if(sets[u][i]||sets[v][i])mass+=entries[i][1];
   if(mass>2*cap*V+1e-8||2*cap*V>=2**N)throw Error("nontrivial packet bound");
   count++;max=Math.max(max,mass);
 }
 return {count,max,upper:2*cap*V,sourceCount:2**N};
}
console.log(JSON.stringify(packetControls()));
