console.log(JSON.stringify((function chainCheck() {
 let count=0, allzero=0, fake=0, minRatio=1, maxViolation=0;
 function check(q){if(!q)throw Error("assertion failed")}
 for(let m=3;m<=7;m++){
   let M=2**m,L=2*M,R=M*L, start=3*R/4, C=R-start;
   let gates=Array.from({length:L},(_,j)=>[0,j===M?1:((j*17+3)>>2)&1]);
   for(let i=L;i<start;i++)gates.push([1,(i-L)%M]);
   for(let i=start;i<R;i++)gates.push(i===start?[0,0]:[1,i-1]);
   function value(g,z){return g[0]===0?g[1]:z[g[1]]}
   function output(z){return [...gates.map((g,i)=>1^z[i]^value(g,z)),z[R],z[R]&z[M]]}
   let z=[];for(let g of gates)z.push(value(g,z));z.push(1);
   check(output(z).every(x=>x===1));
   let zeros=Array(R+1).fill(0), zeroBad=output(zeros).filter(x=>!x).length;
   check(zeroBad<=L+2); maxViolation=Math.max(maxViolation,zeroBad/(R+2));allzero++;
   // Exhaust all first-half chain faults, comparing full output on smaller cases.
   for(let j=start;j<start+C/2;j++){
     let distance=R-j;check(distance*10>=R+1);minRatio=Math.min(minRatio,distance/(R+1));
     if(m<=5||j===start||j===start+C/2-1||j%251===0){
       let w=z.slice();for(let k=j;k<R;k++)w[k]^=1;
       let out=output(w), bad=[];for(let k=0;k<out.length;k++)if(out[k]!==1)bad.push(k);
       check(bad.length===1&&bad[0]===j);
       check(w.reduce((n,b,k)=>n+(b^z[k]),0)===distance);fake++;
     }
     count++;
   }
 }
 return {all_zero_controls:allzero,tail_distance_controls:count,full_fault_output_controls:fake,min_distance_fraction:minRatio,max_zero_violation_fraction:maxViolation};
})(), null, 2));
