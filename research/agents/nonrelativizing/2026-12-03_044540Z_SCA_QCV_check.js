function check(){
let paths=0,segments=0,mutations=0,polarity=0,arithmetic=0;
for(let f=0;f<256;f++){
 const F=Array.from({length:4},(_,i)=>(f>>(2*i))&3);
 for(let m=0;m<16;m++){
  const weights=Array.from({length:4},(_,i)=>1+((m>>i)&1));
  for(let x=0;x<4;x++)for(let H=0;H<=8;H++){
   const a=[x]; for(let i=0;i<H;i++)a.push(F[a[i]]);
   const C=a.reduce((s,v)=>s+weights[v],0), b=Math.ceil(Math.sqrt(C));
   const cp=[[0,x]]; let sum=0;
   for(let lo=1;lo+b-1<=H;lo+=b){
    let j=lo;for(let t=lo+1;t<lo+b;t++)if(weights[a[t]]<weights[a[j]])j=t;
    cp.push([j,a[j]]);sum+=weights[a[j]];
   }
   if(sum*b>C)throw Error("checkpoint mass");
   const step=(s,k)=>{for(let i=0;i<k;i++)s=F[s];return s};
   const valid=(p,v)=>{
    for(let i=1;i<p.length;i++){let [t,s]=p[i-1],[u,z]=p[i];if(u<=t||u-t>2*b||step(s,u-t)!==z)return false}
    const [t,s]=p[p.length-1];return H-t<=2*b&&step(s,H-t)===v;
   };
   if(!valid(cp,a[H]))throw Error("valid path");
   if(valid(cp,a[H]^1))throw Error("wrong terminal");
   paths++;segments+=cp.length;
   for(let i=1;i<cp.length;i++)for(let v=0;v<4;v++)if(v!==cp[i][1]){
    let bad=cp.map(p=>p.slice());bad[i][1]=v;
    if(valid(bad,a[H]))throw Error("bad checkpoint");mutations++;
   }
  }
 }
}
for(let table=0;table<256;table++)for(let p=0;p<2;p++)for(let q=0;q<2;q++){
 const Q=(b,v)=>b?v.every(Boolean):v.some(Boolean);
 const at=(a,b,c)=>Boolean((table>>(4*a+2*b+c))&1);
 const nested=Q(p,[0,1].map(a=>Q(p,[0,1].map(b=>Q(q,[0,1].map(c=>at(a,b,c)))))));
 const merged=Q(p,[0,1,2,3].map(ab=>Q(q,[0,1].map(c=>at(ab>>1,ab&1,c)))));
 if(nested!==merged)throw Error("merge");polarity++;
}
for(let k=2;k<=12;k++)for(let r=1;r<k;r++)for(let q=2;q<=20;q++){
 const d=k-r+1,s=1,t=d*q-(d-1)*s-1;
 if(!(t+(d-1)*s<d*q))throw Error("strict boundary");arithmetic++;
}
return {paths,segments,mutations,polarity,arithmetic,discrepancies:0};
}
console.log(check());
