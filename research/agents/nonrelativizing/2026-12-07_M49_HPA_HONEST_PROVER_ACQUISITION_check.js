function check(){
 let checks=0;const ok=(x)=>{checks++;if(!x)throw Error("check "+checks)};
 const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
 const par=x=>pop(x)&1;
 const mask=(lo,hi)=>((1<<hi)-1)^((1<<lo)-1);
 function debate(m,x0,x1,y,q=1){
   let lo=0,hi=m,c=[0,1],seen=[0,0];
   while(hi-lo>q){
     const mid=Math.floor((lo+hi)/2),left=mask(lo,mid);
     seen[0]|=left;seen[1]|=left;
     const l=[par(x0&left),par(x1&left)];
     if(l[0]!==l[1]){hi=mid;c=l}
     else {lo=mid;c=[c[0]^l[0],c[1]^l[1]]}
   }
   const V=mask(lo,hi),v=par(y&V);ok(c[0]!==c[1]);
   return {winner:c[0]===v?0:1,seen,V};
 }
 let cases=0;
 for(let m=1;m<=8;m++)for(let q=1;q<=m;q++)for(let x=0;x<(1<<m);x++){
   // Optimal one-shot protocol: final block q, preceding blocks <=q.
   const blocks=[];for(let i=0;i<m-q;i+=q)blocks.push(mask(i,Math.min(i+q,m-q)));blocks.push(mask(m-q,m));
   const B=blocks.length-1,b=par(x),h=blocks.slice(0,-1).reduce((v,M,i)=>v|(par(x&M)<<i),0);
   ok(B===Math.ceil(m/q)-1);
   for(let adv=0;adv<(1<<B);adv++){
     const c=[0,0];c[b]=h;c[1-b]=adv;
     const f=[c[0]|(par(c[0])<<B),c[1]|((1^par(c[1]))<<B)];
     let j=0;while(!((f[0]^f[1])&(1<<j)))j++;
     ok(j<blocks.length&&pop(blocks[j])<=q);
     ok((((f[0]>>j)&1)===par(x&blocks[j])?0:1)===b);cases++;
   }
   const base=debate(m,x,x,x,q);ok(base.winner===b);
   const other=1-b,U=((1<<m)-1)^base.V;
   ok((base.seen[other]&U)===U);
   let sum=0;
   for(let i=0;i<m;i++){
     let y=x^(1<<i),s=[x,x];s[other]=y;
     const r=debate(m,s[0],s[1],y,q);
     ok(r.winner===other);sum+=pop(r.seen[other]);
   }
   ok(2*sum>=(m-q)*(m-q+1));
 }
 let caches=0,pairs=0;
 for(let m=1;m<=3;m++){
   const M=1<<m;
   for(let C=0;C<(1<<M);C++){
     caches++;
     let hist=Array(m+1).fill(0),by=[Array(m+1).fill(0),Array(m+1).fill(0)];
     for(let x=0;x<M;x++)for(let a=0;a<M;a++){
       let best=m;const label=(C>>x)&1;
       for(let S=0;S<M;S++){
         const k=pop(S);if(k>=best)continue;
         let sound=true;
         for(let y=0;y<M;y++)if(((C>>y)&1)===label&&((x^y)&S)===0&&par(a&(x^y))){sound=false;break}
         if(sound)best=k;
       }
       hist[best]++;by[label][best]++;pairs++;
     }
     let v=0,cnt=0,bc=[0,0];
     for(let k=0;k<=m;k++){
       for(let S=0;S<M;S++)if(pop(S)===k)v+=1<<k;
       cnt+=hist[k];bc[0]+=by[0][k];bc[1]+=by[1][k];
       ok(cnt<=2*M*v);ok(bc[0]<=M*v);ok(bc[1]<=M*v);
     }
   }
 }
 return {checks,cases,caches,pairs};
}
console.log(check());
