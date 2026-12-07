"use strict";
function checker(){
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 const parity=x=>{let p=0;for(;x;x&=x-1)p^=1;return p};
 const pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
 const rank=(T,m)=>{let rows=Array.from({length:m},(_,i)=>(T>>>(i*m))&((1<<m)-1));let r=0;for(let j=0;j<m;j++){let a=rows.findIndex((x,i)=>i>=r&&((x>>j)&1));if(a<0)continue;[rows[r],rows[a]]=[rows[a],rows[r]];for(let i=r+1;i<m;i++)if((rows[i]>>j)&1)rows[i]^=rows[r];r++}return r};
 const bil=(T,x,y,m)=>{let v=0;for(let i=0;i<m;i++)if((x>>i)&1)v^=parity(((T>>>(i*m))&((1<<m)-1))&y);return v};
 let counts={gram:0,arbitraryPredictorLists:0,oneAND:0,hybridSharpness:0,decoderIdentity:0,rankCode:0};
 let tables=Array.from({length:16},(_,T)=>{let s=0;for(let x=0;x<4;x++)for(let y=0;y<4;y++)s|=bil(T,x,y,2)<<(4*x+y);return s});
 for(let A=0;A<16;A++)for(let B=0;B<16;B++){assert(16-2*pop(tables[A]^tables[B])===16/(1<<rank(A^B,2)),"Gram");counts.gram++}
 // GF(4) multiplication maps form a four-word rank-distance-2 code.
 const mul=(a,b,m,poly)=>{let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&(1<<m))a^=poly}return v};
 function code(m,d,poly){
  let arr=[];let count=1<<(m*(m-d+1)),mask=(1<<m)-1;
  for(let j=0;j<count;j++){
   let T=0;for(let col=0;col<m;col++){let x=1<<col,v=0;
    for(let i=0;i<=m-d;i++){v^=mul((j>>>(i*m))&mask,x,m,poly);x=mul(x,x,m,poly)}
    for(let row=0;row<m;row++)if((v>>row)&1)T|=1<<(row*m+col)
   }arr.push(T)
  }return arr
 }
 for(let [m,d,poly] of [[2,2,7],[3,2,11],[3,3,11],[4,3,19]]){
  let C=code(m,d,poly);for(let i=0;i<C.length;i++)for(let j=0;j<i;j++){assert(rank(C[i]^C[j],m)>=d,"rank code");counts.rankCode++}
 }
 let C=code(2,2,7);
 // rho=3/4, a=1/4: |list| <= (1-a)/(rho^2-a)=12/5, hence <=2.
 for(let F=0;F<65536;F++){let count=C.filter(T=>16-2*pop(F^tables[T])>=12).length;assert(count<=2,"list bound");counts.arbitraryPredictorLists++}
 let affine=Array.from({length:32},(_,a)=>{let t=0;for(let x=0;x<16;x++)t|=(parity(x&(a&15))^(a>>4))<<x;return t});
 for(let A of affine)for(let B of affine)for(let C0 of affine){let F=(A&B)^C0;for(let T=0;T<16;T++){let cor=16-2*pop(F^tables[T]);assert(cor<=16*Math.min(1,2**(1-rank(T,2))),"one AND correlation");counts.oneAND++}}
 for(let m=1;m<=4;m++)for(let k=0;k<=m;k++)for(let g=0;g<=k;g++)for(let r=0;r<=k-g;r++)for(let l=0;l<=k-g-r;l++){
  let good=0,total=1<<(2*m+1);
  for(let x=0;x<(1<<m);x++)for(let y=0;y<(1<<m);y++)for(let z=0;z<2;z++){
   let truth=1^z^parity(x&y&((1<<k)-1));
   // g terms in bijective recoding, next l fixed by cell index, next r retained in terminal.
   let z2=z^parity(x&y&((1<<g)-1));
   let fixed=parity(x&y&(((1<<l)-1)<<g));
   let terminal=parity(x&y&(((1<<r)-1)<<(g+l)));
   let pred=1^z2^fixed^terminal;
   if(pred===truth)good++
  }
  assert(2*good-total===total/(1<<(k-g-r-l)),"sharp hybrid correlation");counts.hybridSharpness++
 }
 for(let T=0;T<16;T++)for(let x=0;x<4;x++)for(let y=0;y<4;y++)for(let u=0;u<4;u++)for(let v=0;v<4;v++){
  assert((bil(T,u,v,2)^bil(T,u^x,v,2)^bil(T,u,v^y,2)^bil(T,u^x,v^y,2))===bil(T,x,y,2),"four point identity");counts.decoderIdentity++
 }
 return counts;
}
console.log(JSON.stringify(checker(),null,2));
