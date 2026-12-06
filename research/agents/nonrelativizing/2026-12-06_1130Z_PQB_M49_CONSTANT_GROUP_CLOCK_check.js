function checkClock(){
 const id=[0,1,2,3,4],a=[1,2,3,4,0],b=[1,0,3,2,4];
 const mul=(x,y)=>x.map((_,i)=>x[y[i]]),inv=x=>x.map((_,i)=>x.indexOf(i)),eq=(x,y)=>x.every((v,i)=>v===y[i]);
 const all=[];function rec(x){if(x.length===5){let q=0;for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)q+=x[i]>x[j];if(q%2===0)all.push(x);return}for(let i=0;i<5;i++)if(!x.includes(i))rec([...x,i])}rec([]);
 let map=new Map(all.map((x,i)=>[x.join(","),i])),e=map.get(id.join(",")),checks=0, instances=0;
 const ind=x=>map.get(x.join(","));
 for(let T=1;T<=9;T++)for(let sample=0;sample<5;sample++){
 let w=Array.from({length:T},(_,i)=>all[(i*i+17*sample+7*i)%60]);
 let B=8*T,L=10*T+1,h=5*T+2,N=60*L;
 const ix=(c,t,y)=>c*N+t*60+y;
 let P=Array.from({length:2*N+2},(_,i)=>i),R=P.slice();
 for(let t=0;t<L;t++)for(let y=0;y<60;y++){
  let g=t>=B&&t<B+T?w[t-B]:t>=B+T&&t<B+2*T?inv(w[B+2*T-1-t]):id;
  let dest=ind(mul(all[y],g));let j=ix(0,(t+1)%L,dest);
  P[ix(0,t,y)]=j;P[ix(1,t,y)]=j+N;R[ix(0,t,y)]=ix(1,t,y);R[ix(1,t,y)]=j;
 }
 const sent=ix(1,L-1,e),d0=ix(1,0,e);P[sent]=2*N;P[2*N]=2*N+1;P[2*N+1]=d0;
 let bad=0;for(let i=0;i<P.length;i++)bad+=R[R[i]]!==P[i];if(bad!==3)throw Error("residual");checks++;
 let cycle=[],z=d0;do{cycle.push(z);z=P[z]}while(z!==d0&&cycle.length<=P.length);if(cycle.length!==L+2)throw Error("length");checks++;
 let root=new Map(cycle.map((v,i)=>[v,cycle[(i+h)%cycle.length]])),prod=id;
 for(let t=0;t<=T;t++){if(t)prod=mul(prod,w[t-1]);if(root.get(ix(1,B+t-h,e))!==ix(1,B+t,ind(prod)))throw Error("query");checks++;}
 instances++;
 }
 return {instances,checks};
}
console.log(JSON.stringify(checkClock()));
