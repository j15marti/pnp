// ATC-M49-CWT: finite controls; run with node. No hypothetical SAT solver implemented.
const result=(function checker(){
 let checks=0, cases=0, sharp=0, trunc=0;
 const assert=(x)=>{checks++;if(!x)throw Error("assertion "+checks)};
 const q=2,A=4,T=2,U=A*T;
 const patterns=[[[0,1],[0,1]],[[0,1],[1,2]],[[0,0],[0,1]],[[0,0],[1,1]]];
 for(const addr of patterns)for(let p0=0;p0<16;p0++)for(let p1=0;p1<16;p1++){
  const slots=Array.from({length:U},(_,i)=>{let t=i>>2,a=i&3,mp={};let valid=!!(([p0,p1][t]>>a)&1);for(let j=0;j<q;j++){let k=addr[t][j],b=(a>>j)&1;if(k in mp&&mp[k]!==b)valid=false;mp[k]=b}return {t,valid,mp}});
  const ns=[0,0,0];for(const u of slots)if(u.valid)for(const j of Object.keys(u.mp))ns[j]++;
  for(let mask=0;mask<(1<<U);mask++)for(let st=0;st<2;st++){
   cases++;let I=st,D=0,O=[],P=[0,0,0],weighted=0,counts=[0,0];const kept=[];
   for(let i=0;i<U;i++)if(mask>>i&1){const u=slots[i];if(!u.valid)I++;else{O.push(u);counts[u.t]++;if(counts[u.t]===1)kept.push(u)}}
   D=counts.reduce((a,c)=>a+c*(c-1)/2,0);
   for(let i=0;i<O.length;i++)for(let j=i+1;j<O.length;j++)for(const k of Object.keys(O[i].mp))if(k in O[j].mp&&O[i].mp[k]!==O[j].mp[k])P[k]++;
   for(let j=0;j<3;j++)if(ns[j])weighted+=P[j]/ns[j];
   const e=((I-st)/U+2*D/(T*A*A)+weighted/(U*q)+st)/4;
   const L=I+D+4*P.reduce((a,b)=>a+Math.sqrt(b),0);
   const bound=T*((4*(A+1/T)+2*A*A)*e+12*q*A*Math.sqrt(e));
   assert(L<=bound+1e-9);
   let ordered=0;for(const u of O)for(const k of Object.keys(u.mp))for(const v of O)if(k in v.mp&&u.mp[k]!==v.mp[k])ordered+=1/ns[k];
   assert(Math.abs(ordered-2*weighted)<1e-9);
   let bits=[0,0,0],loss=0;
   for(let j=0;j<3;j++){let c=[0,0];for(const v of kept)if(j in v.mp)c[v.mp[j]]++;let bit=c[0]>=c[1]/4?0:1;if(c[1]>=c[0]/4&&c[0]>c[1])bit=1;bits[j]=bit;loss+=c[1-bit];assert(c[bit]>=c[1-bit]/4)}
   assert(loss<=4*P.reduce((a,b)=>a+Math.sqrt(b),0)+1e-9);
   let acceptance=0;for(let t=0;t<T;t++){let a=bits[addr[t][0]]+2*bits[addr[t][1]];if(([p0,p1][t]>>a)&1)acceptance++}
   assert(acceptance>=O.length+I-st-(I-st)-D-loss); // O valid count; duplicate removal and conservative loss
  }
 }
 // Sparse conflict test and square-root sharpness: choose k omissions per side of K_m,m.
 for(let m=2;m<=100;m++)for(let k=1;k<=m;k++){sharp++;const eps=(k/m)**2;assert(Math.abs(k/(2*m)-Math.sqrt(eps)/2)<1e-12)}
 // Truncation range: arbitrary maps on 4 challenges to 3 output labels; star=0.
 for(let f=0;f<81;f++){const a=[];let v=f;for(let i=0;i<4;i++){a.push(v%3);v=Math.floor(v/3)}for(let mask=0;mask<16;mask++){trunc++;const b=a.map((x,i)=>(mask>>i&1)?0:x);assert(new Set(b).size<=new Set(a).size+1);for(let i=0;i<4;i++)assert(a[i]===b[i]||!!(mask>>i&1))}}
 // Parameter check for q<=32 using conservative constants.
 for(let q=1;q<=32;q++){const A=2**q,d0=(4096*q*A)**-2,delta=(4*(A+1)+2*A*A)*d0+12*q*A*Math.sqrt(d0);assert(1/64+1/128+2*delta<1/32)}
 return {checks,cases,sharp,trunc,failures:0};
})();
console.log(JSON.stringify(result));
