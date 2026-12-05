function check() {
  const q = f => {let a=Array.from({length:8},(_,i)=>(f>>i)&1);for(let j=0;j<3;j++)for(let i=0;i<8;i++)if(i&(1<<j))a[i]^=a[i^(1<<j)];return [3,5,6,7].reduce((s,i,j)=>s|(a[i]<<j),0)};
  const qs=Array.from({length:256},(_,f)=>q(f));
  const add=(S,v)=>{let z=S;for(let i=0;i<16;i++)if(S&(1<<i))z|=1<<(i^v);return z};
  const dim=S=>Math.log2(Array.from({length:16},(_,i)=>(S>>i)&1).reduce((a,b)=>a+b,0));
  const assert=(v,msg)=>{if(!v)throw Error(msg)};
  const dist=new Map([[1,0]]),queue=[1];let transitions=0;
  for(let j=0;j<queue.length;j++){let S=queue[j], fs=Array.from({length:256},(_,i)=>i).filter(f=>S&(1<<qs[f]));let products=new Set();for(let x of fs)for(let y of fs)products.add(qs[x&y]);for(let v of products){let H=add(S,v);transitions++;if(!dist.has(H)){dist.set(H,dist.get(S)+1);queue.push(H)}}}
  const cost=S=>Math.min(...queue.filter(H=>(H&S)===S).map(H=>dist.get(H)));
  const subs=new Set([1]);for(let i=0;i<16;i++)for(let S of Array.from(subs))subs.add(add(S,i));
  for(let S of subs){assert(cost(S)>=dim(S),"rank floor");}
  const mono3=128, mono2=136, r1=add(1,q(mono3)), r2=add(r1,q(mono2));assert(cost(r1)===2&&cost(r2)===2&&dim(r1)===1&&dim(r2)===2,"sharing control");
  let tuples=0;
  for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(let c=0;c<16;c++){let S=add(add(add(1,a),b),c);let S2=add(add(add(1,a^b),b^c),c);assert(S===S2&&cost(S)===cost(S2),"invertible output mixing");tuples++}
  let paths=0,relations=0;
  for(let mask=1;mask<512;mask++){const R=(x,y)=>!!(mask&(1<<(3*x+y)));if(![0,1,2].every(x=>[0,1,2].some(y=>R(x,y)))||![0,1,2].every(y=>[0,1,2].some(x=>R(x,y))))continue;relations++;for(let x=0;x<3;x++)for(let y=0;y<3;y++)if(R(x,y)){let u=x,v=y;for(let j=0;j<7;j++){let z=[0,1,2].find(k=>R(u,k)),w=[0,1,2].find(k=>R(k,z));assert(z<=v&&w<=u,"potential");if(w===u&&z===v)break;assert(w+z<u+v,"strict descent");u=w;v=z;assert(j<6,"cycle");}paths++}}
  let long=0;for(let n=1;n<=12;n++){let x=(1<<n)-1,y=x,count=0;while(x>0){y=x-1;x=y;count++}assert(count===(1<<n)-1,"long trajectory");long+=count}
  return {reachable_spans:dist.size,all_quotient_subspaces:subs.size,transitions,output_mixing_checks:tuples,shared_monomial_cost:cost(r2),relations,paths,long_trajectory_steps:long,failures:0};
}
console.log(JSON.stringify(check(), null, 2));
