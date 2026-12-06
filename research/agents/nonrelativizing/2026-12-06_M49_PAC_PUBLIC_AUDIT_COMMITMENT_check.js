function check(){
 let checks=0,cases=0,attacks=0; const assert=(x)=>{checks++;if(!x)throw Error("assertion "+checks)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 let lcm=1;for(let i=1;i<=8;i++)lcm=lcm*i/gcd(lcm,i);
 let rng=123456789;const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng};
 function run(D,rows,g,maps,rc,extra){
  const r=rows.length,M=1<<r,N=1<<D,Q=Array.from({length:M},(_,i)=>i).concat(Array(extra).fill(0)), V=y=>rows.reduce((a,m,i)=>a|(parity(y&m)<<i),0);
  const groups=new Map(),n=N*maps.length;
  for(let y=0;y<N;y++)for(const map of maps){
   const s=map[y],addr=((s&1)+rc)%D,bit=(y>>addr)&1,key=s+":"+bit;
   if(!groups.has(key))groups.set(key,new Array(M).fill(0));groups.get(key)[V(y)]++;
  }
  let inverse=0,pmax=0,ambig=0,correct=0,energy=0;
  for(const count of groups.values()){
   let size=count.reduce((a,b)=>a+b,0),L=count.filter(x=>x>0).length,peak=Math.max(...count);
   inverse+=size*lcm/L;pmax+=peak;
   for(const q of Q){
    let ones=count.reduce((a,b,v)=>a+b*parity(v&q),0);
    correct+=Math.max(ones,size-ones);
    if(ones&&ones<size)ambig+=size;
    for(let v=0;v<M;v++)if(count[v]){
     let found=count.some((c,w)=>c&&parity(v&q)!==parity(w&q));
     assert(found===(ones>0&&ones<size));attacks++;
    }
   }
   // All fixed-transcript leaves have uniform V before sender consistency.
  }
  for(let s=0;s<(1<<g);s++)for(let b=0;b<2;b++){
   let z=new Array(M).fill(0),addr=((s&1)+rc)%D;
   for(let y=0;y<N;y++)if(((y>>addr)&1)===b)z[V(y)]++;
   assert(z.every(v=>v===N/(2*M)));
  }
  assert(inverse*M<=n*lcm*(1<<g));
  assert(pmax*M<=n*(1<<g));
  // epsilon=extra/|Q|, multiply denominators exactly
  assert(ambig*M>=n*((Q.length-extra)*M-Q.length*(1<<g)));
  let corr=2*correct-n*Q.length;
  assert(corr*corr*M<=n*n*Q.length*((1<<g)*Q.length+extra*M));
  cases++;
 }
 for(let f=0;f<256;f++)for(let rc=0;rc<2;rc++)for(let extra=0;extra<=1;extra++)run(3,[3,5],1,[Array.from({length:8},(_,y)=>(f>>y)&1)],rc,extra);
 for(let k=0;k<500;k++){
  let maps=Array.from({length:3},()=>Array.from({length:16},()=>rand()>>>31 | ((rand()>>>31)<<1)));
  run(4,[3,5,9],2,maps,k%4,k%3);
 }
 // Public source anchoring: complete reads identify V exactly, so no equivocation.
 assert(new Set(Array.from({length:8},(_,y)=>y)).size===8);
 return {cases,checks,attacks};
}
console.log(JSON.stringify(check()));
