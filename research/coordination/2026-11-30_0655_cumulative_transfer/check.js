function check(){
 const A=[[1,4,6],[5,-3,-1],[2,-5,-6],[5,-2,3],[4,-6,1],[-3,-1,2],[3,-5,-4],[-2,-4,6]], B=[[-1,-4,6],[-5,-3,-1],[2,-5,-6],[5,-2,3],[4,-6,1],[3,1,2],[-3,5,-4],[-2,4,6]];
 const assert=(v)=>{if(!v)throw Error("assertion");};
 const lit=(l,x)=>(((x>>(Math.abs(l)-1))&1)===(l>0?1:0));
 const occ=(F,x)=>F.map(c=>c.filter(l=>lit(l,x)).length);
 const E=(F,x)=>occ(F,x).filter(v=>v===0).length;
 const gauge=(F,a)=>F.map(c=>c.map(l=>(a>>(Math.abs(l)-1))&1?-l:l));
 const product=(F,g)=>Array.from({length:g},(_,j)=>F.map(c=>c.map(l=>Math.sign(l)*(Math.abs(l)+6*j)))).flat();
 const validate=(F,n)=>{const counts={};assert(3*F.length===4*n);assert(new Set(F.map(c=>[...c].sort((a,b)=>a-b).join(","))).size===F.length);for(const c of F){assert(new Set(c.map(Math.abs)).size===3);for(const l of c)counts[l]=(counts[l]||0)+1;}for(let i=1;i<=n;i++)assert(counts[i]===2&&counts[-i]===2);};
 const hist=(F,n)=>{const h=Array(F.length+1).fill(0);for(let x=0;x<2**n;x++)h[E(F,x)]++;return h;};
 validate(A,6);validate(B,6);let gaugeWords=0,flipChecks=0;
 for(let a=0;a<64;a++){const F=gauge(B,a^48);validate(F,6);for(let x=0;x<64;x++){assert((E(F,x)>2)===(a===x));gaugeWords++;const O=occ(F,x),e=E(F,x),c2=O.filter(v=>v===2).length;const d=Array.from({length:6},(_,i)=>E(F,x^(1<<i))-e);assert(d.every(v=>v>=-2&&v<=2));assert(2*d.reduce((a,b)=>a+b,0)===12-9*e-c2);flipChecks+=6;}}
 const P=product(B,2);validate(P,12);let count=0;for(let x=0;x<4096;x++)if(E(P,x)>5)count++;assert(count===1);
 const a=hist(A,6),b=hist(B,6);assert(a.slice(0,4).join(",")==="17,30,17,0");assert(b.slice(0,4).join(",")==="16,33,14,1");
 return {histA:a,histB:b,gaugeWords,flipChecks,twoBlockWords:4096,twoBlockExcluded:count};
}
console.log(JSON.stringify(check(),null,2));
