/* PQB-ASL49 finite GF(4) controls. No SAT benchmarks. */
console.log(JSON.stringify((function check() {
 const add=(a,b)=>a^b;
 const mul=(a,b)=>{let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&4)a^=7;}return r;};
 const inv=a=>{if(!a)throw Error("zero inverse");for(let b=1;b<4;b++)if(mul(a,b)===1)return b;throw Error("inv");};
 const pc=x=>{let r=0;while(x){x&=x-1;r++;}return r;};
 const assert=(p)=>{if(!p)throw Error("assertion");};
 const point=(x,y)=>x*4+y;
 const move=(z,v,l)=>point(add(z>>2,mul(l,v>>2)),add(z&3,mul(l,v&3)));
 const lines=[];let partitions=0, subsets=0, absent=0, extrema=0, interp=0, admissions=0;
 for(let z=0;z<16;z++){
   let s=new Set();
   for(let v=1;v<16;v++){let mask=0;for(let l=1;l<4;l++)mask|=1<<move(z,v,l);s.add(mask);}
   let a=[...s];assert(a.length===5);let u=0;for(const m of a){assert(pc(m)===3&&!(u&m));u|=m;partitions++;}assert(u===(65535^(1<<z)));lines.push(a);
 }
 for(let z=0;z<16;z++){
   let max=0;
   for(let mask=0;mask<65536;mask++){
     if(mask&(1<<z))continue;
     let rich=lines[z].some(l=>(l&mask)===l);
     if(pc(mask)>10)assert(rich);
     if(!rich){max=Math.max(max,pc(mask));absent++;}
     subsets++;
   }
   assert(max===10);extrema++;
 }
 const H=(tab,z)=>{let r=0;for(let x=0;x<4;x++)if(tab>>x&1){let p=1;for(let j=0;j<2;j++){let t=j?z&3:z>>2;let b=j?x&1:x>>1;p=mul(p,b?t:1^t);}r^=p;}return r;};
 const lag=(ys)=>{let r=0;for(let i=1;i<=3;i++){let c=1;for(let j=1;j<=3;j++)if(i!==j)c=mul(c,mul(j,inv(i^j)));r^=mul(c,ys[i-1]);}return r;};
 for(let tab=0;tab<16;tab++)for(let z=0;z<16;z++)for(let v=1;v<16;v++){
   const ys=[1,2,3].map(l=>H(tab,move(z,v,l)));
   assert(lag(ys)===H(tab,z));interp++;
   for(let b=0;b<4;b++){const admit=lag(ys)===b;assert(admit===(H(tab,z)===b));admissions++;}
 }
 return {partitionChecks:partitions,subsetChecks:subsets,absentRichLineCases:absent,sharpThresholdChecks:extrema,interpolationChecks:interp,admissionChecks:admissions,failedAssertions:0};
})(),null,2));
