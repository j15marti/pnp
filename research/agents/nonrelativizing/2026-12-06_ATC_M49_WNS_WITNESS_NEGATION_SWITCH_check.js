const result = (function check(){
 let checks=0;const assert=(v,m)=>{checks++;if(!v)throw Error(m)};
 const pop=x=>{let s=0;for(;x;x&=x-1)s++;return s};
 function inverseRank(j,r){
   let z=0;
   for(let i=r-1;i>=0;i--){
     let notInput=false;
     for(let p=0;p<2**(r-i-1);p++){
       const threshold=(2*p+1)*2**i, mask=2**(r-i-1)-1-p;
       if(j>=threshold && (z&mask)===mask)notInput=true;
     }
     z=2*z+Number(!notInput);
   }
   return z;
 }
 for(let r=1;r<=10;r++)for(let j=0;j<2**r;j++)
   assert(inverseRank(j,r)===2**r-1-j,"inverter");
 function valid(y,v,tt){
   let a=0;
   for(let i=0;i<v;i++){
     let pos=(y>>(2*i))&1,neg=(y>>(2*i+1))&1;
     if(pos+neg!==1)return false;
     a|=pos<<i;
   }
   return !!((tt>>a)&1);
 }
 function degrees(n,f){
   let d=new Int16Array(2**n),out=Array.from({length:2**n},(_,x)=>Number(f(x)));
   for(let x=1;x<2**n;x++){
     for(let t=x;t;t&=t-1){let p=x^(t&-t);d[x]=Math.max(d[x],d[p]+Number(out[p]>out[x]));}
   }
   return d[2**n-1];
 }
 let critical=0,gated=0;
 for(let v=1;v<=3;v++){
   let r=Math.ceil(Math.log2(2*v+2)), n=2**r-1, j=2*Math.ceil(v/2);
   assert(j>=v&&j<=n-v&&j<n,"layer feasible");
   for(let tt=0;tt<2**(2**v);tt++){
     const f=x=>pop(x)%2===0&&(pop(x)!==j||valid(x&((1<<(2*v))-1),v,tt));
     assert(degrees(n,f)===2**(r-1)-Number(tt===0),"critical decrease");
     critical++;
   }
   for(let w=0;w<=n;w++){
     const rank=Math.ceil(w/2)-Number(w>j), z=inverseRank(rank,r-1);
     assert(z===2**(r-1)-1-rank,"critical rank");
     let output=false;
     for(let t=0;t<2**(r-1);t++){
       let first=-1;for(let u=0;u<=n;u++)if(Math.ceil(u/2)-Number(u>j)===t&&u%2===0&&u!==j){first=u;break}
       const mask=2**(r-1)-1-t;
       if(first>=0&&w>=first&&rank>=t&&(z&mask)===mask)output=true;
     }
     assert(output===(w%2===0&&w!==j),"critical template");
   }
 }
 for(let v=1;v<=2;v++)for(let tt=0;tt<2**(2**v);tt++){
   for(let r=2;r<=5;r++){
     let L=2**r-1;
     for(let y=0;y<2**(2*v);y++)for(let w=0;w<=2*L;w++){
       let bad=false,nonempty=true;
       for(let i=0;i<v;i++){let a=(y>>(2*i))&3;bad||=a===3;nonempty&&=a!==0}
       let A=false;
       for(let a=0;a<2**v;a++)if((tt>>a)&1){
         let ok=true;for(let i=0;i<v;i++)ok&&=!!(y&(1<<(2*i+(((a>>i)&1)?0:1))));A||=ok;
       }
       let rank=bad?L:Math.floor(w/2),z=inverseRank(rank,r),out=false;
       for(let j=0;j<L;j++){
         const mask=L-j;
         out||=A&&nonempty&&w>=2*j+1&&rank>=j&&(z&mask)===mask;
       }
       assert(out===(valid(y,v,tt)&&w%2===1),"gated construction");
       gated++;
     }
   }
   let n=2*v+6;
   assert(degrees(n,x=>valid(x&((1<<(2*v))-1),v,tt)&&pop(x>>(2*v))%2===1)===(tt===0?0:3),"gated degree");
 }
 let errorCases=0;
 for(let r=2;r<=3;r++){
   let L=2**r-1, n=2*L+1;
   for(let y=0;y<2**n;y++){
     let drops=0,e=0;
     for(let j=0;j<n;j++){
       let b=(y>>j)&1;e+=Number(b!==j%2);
       if(j>0)drops+=Number(((y>>(j-1))&1)>b);
     }
     assert(e>=L-drops,"robust drop error");
     if(drops<=2**(r-1)-1)assert(e>=2**(r-1),"robust threshold");
     errorCases++;
   }
 }
 // Two independent six-bit guard blocks; uniform even layer, uniform within layer.
 let qCases=0;const n=6,k=2,R=4;
 const choose=(n,k)=>{if(k<0||k>n)return 0;let a=1;for(let j=1;j<=k;j++)a=a*(n-j+1)/j;return a};
 for(let seed=0;seed<8;seed++)for(let q=0;q<=5;q++){
   const paths=new Map;
   for(let x=0;x<2**(n*k);x++){
     let weights=[pop(x&63),pop(x>>6)];if(weights.some(w=>w%2))continue;
     let K=weights[0]/2+R*weights[1]/2,prob=1/(R**k*choose(n,weights[0])*choose(n,weights[1]));
     let mask=0,code=0,counts=[0,0,0,0],str="";
     for(let i=0;i<q;i++){
       let pos=(seed*7+code*3+i*5)%12;while(mask&(1<<pos))pos=(pos+1)%12;
       mask|=1<<pos;let b=(x>>pos)&1;counts[2*Math.floor(pos/6)+b]++;
       str+=b;code=code*2+b;
     }
     if(!paths.has(str))paths.set(str,{counts:counts.join(","),m:Array(R**k).fill(0)});
     let p=paths.get(str);assert(p.counts===counts.join(","),"deterministic counts");p.m[K]+=prob;
   }
   let total=0,success=0,byCount=new Map;
   for(let p of paths.values()){
     total+=p.m.reduce((a,b)=>a+b,0);success+=Math.max(...p.m);
     if(byCount.has(p.counts)){let old=byCount.get(p.counts);for(let i=0;i<old.length;i++)assert(Math.abs(old[i]-p.m[i])<1e-10,"count likelihood");}
     else byCount.set(p.counts,p.m);
   }
   assert(Math.abs(total-1)<1e-10,"normalization");
   assert(success<=byCount.size/R**k+1e-10,"actual count bound");
   assert(success<=choose(q+2*k,2*k)/R**k+1e-10,"stars and bars");
   qCases++;
 }
 return {checks,critical,gated,errorCases,qCases};
})();
console.log(JSON.stringify(result));
