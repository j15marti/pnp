"use strict";
function check(){
 let checks=0,cases=0,majorityCases=0,adaptiveCases=0;
 const assert=(b)=>{checks++;if(!b)throw Error("failed "+checks)};
 const wt=x=>{let s=0;for(;x;x&=x-1)s++;return s};
 const parity=x=>wt(x)&1;
 const configs=[[2,1],[2,2],[3,1]];
 for(const [n,d] of configs){
  const v=n+d,N=1<<v,mon=Array.from({length:N},(_,i)=>i).filter(i=>wt(i)<=d);
  const payload=(x,S)=>{let y=0,k=0;for(let j=0;j<v&&k<n;j++)if(!(S>>j&1)){y|=(x>>j&1)<<k;k++}return y};
  const support=(x,S)=>{let k=0;for(let j=0;j<v;j++)if(!(S>>j&1)){if(k>=n&&(x>>j&1))return false;k++}return true};
  for(let a=1;a<1<<mon.length;a++){
   let S=0;for(let j=0;j<mon.length;j++)if((a>>j&1)&&wt(mon[j])>wt(S))S=mon[j];
   if(!S)continue;
   const h=Array.from({length:N},(_,x)=>{let z=0;for(let j=0;j<mon.length;j++)if((a>>j&1)&&((x&mon[j])===mon[j]))z^=1;return z});
   const i=S&-S;
   for(let F=0;F<1<<(1<<n);F++){
    let base=0,alt=0,total=0,ba=0,fa=0,bs=0,fs=0;
    const edge=new Map();
    for(let x=0;x<N;x++)if(support(x,S)&&!(x&i)&&h[x]!==h[x^i]&&!edge.has(payload(x,S)))edge.set(payload(x,S),x);
    assert(edge.size==1<<n);
    for(let x=0;x<N;x++){
     const b=parity(x),flip=support(x,S)?(F>>payload(x,S))&1:0,f=b^flip;
     total+=f;if(!h[x]){base+=b;alt+=f}
     const x0=x&~i,y=payload(x,S);
     const b2=(x&i?1:0)^h[x0],f2=b2^((edge.get(y)===x0)?(F>>y)&1:0);
     bs+=b2;fs+=f2;if(!h[x]){ba+=b2;fa+=f2}
    }
    assert(total===N/2);assert(((alt-base)&1)===parity(F));
    assert(bs===N/2&&fs===N/2);assert(fa-ba===wt(F));cases++;adaptiveCases++;
   }
  }
 }
 for(const [v,d] of [[5,1],[7,2],[9,3]]){
  const N=1<<v,n=v-d,h=x=>wt(x)>v/2?1:0;
  const seen=new Set();
  for(let x=0;x<N;x++){const w=h(x)|((x>>1 ^ ((x&1)?((1<<(v-1))-1):0))<<1);seen.add(w);}
  assert(seen.size===N);
  for(let S=1;S<N;S++)if(wt(S)<=d){
   let b=0,f=0,total=0;
   for(let x=0;x<N;x++){const p=parity(x),q=p^((x&~S)===0?1:0);total+=q;if(!h(x)){b+=p;f+=q}}
   assert(b===f);assert(total===N/2);majorityCases++;
  }
 }
 return {checks,cases,adaptiveCases,majorityCases};
}
console.log(JSON.stringify(check()));
