function check(){
 let count={moments:0,fibers:0,events:0,splices:0,schedules:0};
 const assert=(p,msg)=>{if(!p)throw Error(msg)};
 const parity=x=>{let p=0;for(;x;x&=x-1)p^=1;return p};
 const rank=a=>{let v=[...a],d=0;for(let b=7;b>=0;b--){let j=v.findIndex((x,i)=>i>=d&&(x&(1<<b)));if(j<0)continue;[v[d],v[j]]=[v[j],v[d]];for(let i=d+1;i<v.length;i++)if(v[i]&(1<<b))v[i]^=v[d];d++;}return d};
 for(let T=3;T<=6;T++)for(let n=0;n<3**T;n++){
  let x=n,a=[];for(let j=0;j<T;j++){a.push(x%3);x=Math.floor(x/3)}
  for(let q=1;q<=3;q++)for(let o=0;o<q;o++){
   let blocks=[],b=0;for(let j=0;j<T;j++){if(j&&j%q===o)b++;blocks.push(b)}
   let masks=[0,0,0];for(let j=0;j<T;j++)masks[a[j]]|=1<<blocks[j];
   let B=b+1, good=masks.map((m,i)=>m?i:-1).filter(i=>i>=0), sum=0,sum2=0, one=[0,0,0], both=Array.from({length:3},()=>[0,0,0]);
   for(let z=0;z<2**B;z++){let pure=good.filter(i=>(z&masks[i])===masks[i]);sum+=pure.length;sum2+=pure.length**2;for(let i of pure){one[i]++;for(let j of pure)both[i][j]++;}}
   for(let i of good){let d=masks[i].toString(2).replace(/0/g,"").length;assert(one[i]===2**(B-d),"marginal");count.moments++;for(let j of good)if(!(masks[i]&masks[j])){assert(both[i][j]*2**B===one[i]*one[j],"independent");count.moments++}}
   let mu=sum/2**B,variance=sum2/2**B-mu*mu;
   assert(variance<=good.length*(1+T*q)+1e-9,"variance");count.moments++;
  }
 }
 let A=[1,2,3,4,5,6,7],N=A.length,r=3, syn=(y,mask)=>A.reduce((v,a,i)=>v^(((y&mask)>>i&1)?a:0),0),all=127;
 let ker=Array.from({length:128},(_,i)=>i).filter(y=>syn(y,all)===0);
 let entropy=arr=>{let h=0,n=arr.reduce((a,b)=>a+b,0);for(let c of arr)if(c)h-=c/n*Math.log2(c/n);return h};
 let f=v=>v===0||v===1||v===2;
 for(let code=0;code<3**N;code++){
  let x=code,P=0,Q=0,M=0;for(let i=0;i<N;i++){let z=x%3;x=Math.floor(x/3);if(z===0)P|=1<<i;else if(z===1)Q|=1<<i;else M|=1<<i;}
  let ap=A.filter((_,i)=>P>>i&1),aq=A.filter((_,i)=>Q>>i&1),d=rank(ap)+rank(aq)-rank([...ap,...aq]);
  let groups=new Map();for(let y of ker){let m=y&M,u=syn(y,P);if(!groups.has(m))groups.set(m,new Map());let z=groups.get(m);z.set(u,(z.get(u)||0)+1)}
  for(let z of groups.values()){assert(z.size===2**d,"fiber rank");assert(new Set(z.values()).size===1,"uniform");count.fibers+=2;}
  for(let mask of [1,3,5,0x5555,0xaaaa,0x1234,0x7fff,0xffff]){
   let es=ker.filter((_,i)=>mask>>i&1);let eg=new Map();for(let y of es){let m=y&M,u=syn(y,P);if(!eg.has(m))eg.set(m,new Map());let z=eg.get(m);z.set(u,(z.get(u)||0)+1)}
   let h=0;for(let z of eg.values()){let a=[...z.values()];h+=a.reduce((v,w)=>v+w,0)/es.length*entropy(a)}
   assert(h+1e-9>=d+Math.log2(es.length/ker.length),"selection entropy");count.events++;
  }
  for(let y of ker)for(let z of ker)if((y&M)===(z&M)){
   let u=syn(y,P),v=syn(z,P);if(u!==v&&(u&3)===(v&3)){let sp=(y&P)|(z&Q)|(y&M);assert(!f(syn(sp,all)),"tag splice");count.splices++}
  }
 }
 // A fixed deterministic exact algorithm with two possible adaptive schedules and rereads.
 function run(y){let selector=y&1,order=selector?[0,2,1,3,4,5,6,1,0]:[0,1,2,3,4,5,6,2,0],acc=0,states=[];for(let j=0;j<order.length;j++){let i=order[j];if(j<7&&(y>>i&1))acc^=A[i];states.push([j,selector,acc].join(":"))}return {order,states,accept:f(acc)}}
 for(let code=0;code<3**N;code+=7){
  let x=code,P=0,Q=0,M=0;for(let i=0;i<N;i++){let z=x%3;x=Math.floor(x/3);if(z===0)P|=1<<i;else if(z===1)Q|=1<<i;else M|=1<<i;}
  let sig=(y)=>{let a=run(y),s=a.order,side=s.map(i=>(Q>>i&1)?1:0);let cross=[];for(let j=0;j<s.length-1;j++)if(side[j]!==side[j+1])cross.push(a.states[j]);return JSON.stringify([y&M,s,cross,a.accept])};
  for(let y of ker)for(let z of ker)if(sig(y)===sig(z)){let sp=(y&P)|(z&Q)|(y&M);assert(sig(sp)===sig(y),"schedule checked splice");count.schedules++}
 }
 console.log(count);return count;
}
check();
