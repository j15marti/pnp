function wirecheck(){
 function sort(a){
  const n=a.length;for(let k=2;k<=n;k*=2)for(let j=k/2;j>0;j/=2)for(let i=0;i<n;i++){let l=i^j;if(l>i){let asc=(i&k)===0;if((asc&&a[i][0]>a[l][0])||(!asc&&a[i][0]<a[l][0]))[a[i],a[l]]=[a[l],a[i]];}}return a;
 }
 let circuits=0,evals=0,bad=0;
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<3;c++)for(let d=0;d<3;d++)for(let g of [0,6,8,14])for(let h of [0,6,8,14]){
  circuits++;
  for(let x=0;x<4;x++){
   let inputs=[x&1,(x>>1)&1];const op=(t,l,r)=>(t>>(2*l+r))&1;
   let real=[...inputs];real.push(op(g,real[a],real[b]));real.push(op(h,real[c],real[d]));
   let good=0;
   for(let v=0;v<64;v++){
    let q=Array.from({length:6},(_,i)=>(v>>i)&1);
    let ordered=sort([[0,inputs[0]],[1,inputs[1]],[a,q[0]],[b,q[1]],[2,q[2]],[c,q[3]],[d,q[4]],[3,q[5]]]);
    let ok=q[2]===op(g,q[0],q[1])&&q[5]===op(h,q[3],q[4])&&ordered.every((r,i)=>i===0||r[0]!==ordered[i-1][0]||r[1]===ordered[i-1][1]);
    evals++;if(ok){good++;if(q[2]!==real[2]||q[5]!==real[3])bad++;}
   }
   if(good!==1)bad++;
  }
 }
 return {circuits,evals,bad};
}
const result=wirecheck();console.log(JSON.stringify(result));if(result.bad)process.exitCode=1;
