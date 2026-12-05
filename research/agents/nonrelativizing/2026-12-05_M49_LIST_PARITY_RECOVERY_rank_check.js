'use strict';
function checkRank(){
 const pop=x=>{let r=0;while(x){x&=x-1;r++}return r};
 function rank(rows){let a=rows.slice(),r=0;for(let bit=0;bit<16;bit++){const j=a.findIndex((v,i)=>i>=r&&(v>>bit&1));if(j<0)continue;[a[r],a[j]]=[a[j],a[r]];for(let i=0;i<a.length;i++)if(i!==r&&(a[i]>>bit&1))a[i]^=a[r];r++;}return r}
 let cases=0,rankControls=0,treeChecks=0;
 for(let n=1;n<=4;n++)for(let a=0;a<1<<n;a++)for(let b=0;b<1<<n;b++)for(let mask=0;mask<1<<n;mask++)for(let s=0;s<4;s++){
   const rows=[a&mask,b&mask],r=rank(rows);let count=0;for(let x=0;x<1<<n;x++)if((x&~mask)===0&&((pop(x&rows[0])%2)|((pop(x&rows[1])%2)<<1))===s)count++;
   if(count!==0&&count!==2**(pop(mask)-r))throw Error("fiber");cases++;
 }
 for(let r=1;r<=12;r++){const rows=[1];for(let j=1;j<r;j++)rows.push(1|(1<<j));if(rank(rows)!==r||rank(rows.map(x=>x&1))!==1)throw Error("padding");rankControls++}
 // Adaptive local deficit martingale: branch pattern constraints depend on earlier pattern.
 for(let n=4;n<=10;n++)for(let salt=0;salt<64;salt++){
   let weight=0,success=0,tail=Array(n+1).fill(0);
   for(let y=0;y<2**n;y++){
     let used=0,known=0,charge=0,ok=true;
     while(used<n){
       const ell=Math.min(n-used,1+((salt^known^used)%3)), mask=(1<<ell)-1;
       const rows=[1+((salt+known)%mask),1+((salt*3+known*5+used)%mask)];
       const r=rank(rows),x=(y>>used)&mask;
       const target=((salt+used)&3);
       if(((pop(x&rows[0])%2)|((pop(x&rows[1])%2)<<1))!==target){ok=false;break;}
       charge+=r;known|=x<<used;used+=ell;
     }
     if(ok){weight+=2**charge;success++;for(let j=0;j<=charge;j++)tail[j]++}
   }
   if(weight>2**n)throw Error("weighted");for(let j=0;j<=n;j++)if(tail[j]*2**j>2**n)throw Error("tail");treeChecks++;
 }
 return {linearFiberChecks:cases,rankPaddingControls:rankControls,adaptiveTreeChecks:treeChecks,failures:0};
}
console.log(JSON.stringify(checkRank(),null,2));
