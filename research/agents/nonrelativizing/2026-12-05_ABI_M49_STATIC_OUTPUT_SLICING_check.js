'use strict';
function main(){
 const A=(c,m)=>{if(!c)throw Error(m)};
 let seed=123456789;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const parity=x=>{let b=0;for(;x;x>>>=1)b^=x&1;return b};
 let counts={invertibility:0,orthogonality:0,dualCoordinates:0,rootFormula:0,adaptiveProtocols:0,adaptiveNontrivial:0,offsets:0,games:0,tailConstants:0};
 const polys=[0,0,7,11,19,37,67,131,283];
 for(let d=2;d<=8;d++){
  let D=1<<d,f=polys[d],mask=D-1,step=x=>((x<<1)^((x&(D>>1))?f:0))&mask;
  const mul=(u,v)=>{let p=0;while(v){if(v&1)p^=u;v>>=1;u=step(u)}return p};
  const coord=x=>{let y=0;for(let i=0;i<d;i++){y|=(x&1)<<i;x=step(x)}return y};
  const dual=new Array(D);for(let x=0;x<D;x++){let v=coord(x);A(dual[v]===undefined,"dual map");dual[v]=x}
  for(let h=1;h<D;h++){let seen=new Set();for(let u=0;u<D;u++)seen.add(mul(h,u));A(seen.size===D,"field permutation");counts.invertibility++}
  for(let h=1;h<D;h++)for(let a=1;a<D;a++){let z=mul(h,a);let sum=0;for(let v=0;v<D;v++)sum+=parity(z&v)?-1:1;A(sum===0,"Hadamard off-diagonal");counts.orthogonality++}
  const P=new Uint16Array(D*D);
  for(let u=0;u<D;u++)for(let v=0;v<D;v++){
   let y=0,x=u;for(let j=0;j<d;j++){y|=parity(x&v)<<j;x=step(x)}
   P[u*D+v]=y;A(y===coord(mul(u,dual[v])),"product coordinates");counts.dualCoordinates++;
   let p0=parity(u&v),p1=parity((u&((D>>1)-1))&(v>>1))^((u>>(d-1))&parity((f&mask)&v));
   A((y&3)===(p0|(p1<<1)),"cheap root");counts.rootFormula++;
  }
  // Random adaptive bit-query trees. Leaf-dependent distinct labels and guesses.
  for(let t=0;t<=Math.min(3,d-1);t++)for(let trial=0;trial<15;trial++){
   let k=1+rnd(d), nodes=1<<t;
   let query=Array.from({length:nodes-1},()=>rnd(2*d));
   let labels=[],guess=[];for(let l=0;l<nodes;l++){let a=Array.from({length:d},(_,i)=>i);for(let j=d-1;j>0;j--){let q=rnd(j+1);[a[j],a[q]]=[a[q],a[j]]}labels.push(a.slice(0,k));guess.push(trial===0?0:rnd(1<<k))}
   let good=0;for(let u=0;u<D;u++)for(let v=0;v<D;v++){let node=0;for(let j=0;j<t;j++){let q=query[node],b=q<d?(u>>q)&1:(v>>(q-d))&1;node=2*node+1+b}let l=node-(nodes-1),z=P[u*D+v],r=0;for(let j=0;j<k;j++)r|=((z>>labels[l][j])&1)<<j;if(r===guess[l])good++}
   let bound=2**(-k)+(1-2**(-k))*2**((t-d)/2);A(good/(D*D)<=bound+1e-12,"adaptive labels discrepancy");counts.adaptiveProtocols++;if(bound<1)counts.adaptiveNontrivial++;
  }
  if(d<=5)for(let y=0;y<D;y++){
   let g=(y&3)===3;
   for(let a=0;a<D;a++)for(let i=0;i<d;i++){
    let wins=true;for(let j=0;j<d;j++)for(let c=0;c<2;c++){let R=g?((a>>j&1)===(y>>j&1)):(c!==(y>>i&1));wins&&=R;counts.games++}
    A(wins===(g&&a===y),"positive winner");
    if(!g)for(let j=0;j<d;j++)for(let c=0;c<2;c++){A((!(c!==(y>>i&1)))===(c===(y>>i&1)),"negative response");counts.games++}
   }
  }
 }
 for(let trial=0;trial<2000;trial++){
  let T=1+rnd(100),tau=1+rnd(30),out=Array.from({length:T},()=>rnd(4)),sum=0;
  for(let r=0;r<tau;r++){let pos=0;if(r){let end=Math.min(r,T);for(let i=0;i<end;i++)sum+=out[i];pos=end}while(pos<T){let end=Math.min(pos+tau,T);for(let i=pos;i<end;i++)sum+=out[i];pos=end}}
  A(sum===tau*out.reduce((a,b)=>a+b,0),"offset multiplicity");counts.offsets++;
 }
 for(let d=1;d<=2048;d++){let sum=0;for(let h=1;h<=d;h++)sum+=Math.min(1,(8/7)*2**(-h)+2**(1-d/8-h/4));A(sum<=16,"tail constant");A(1+d*2**(-3*d/8)<=3,"prefix constant");counts.tailConstants++}
 return counts;
}
console.log(JSON.stringify(main(),null,2));
