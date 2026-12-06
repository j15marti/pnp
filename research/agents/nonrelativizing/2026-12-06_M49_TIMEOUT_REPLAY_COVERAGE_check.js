function check(){
 let coverage=0, partitions=0, replay=0, cache=0;
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 for(let n=1;n<=6;n++)for(let code=0;code<4**n;code++){
  let seq=Array.from({length:n},(_,i)=>Math.floor(code/4**i)%4-1);
  for(let mask=0;mask<8;mask++)for(let h=1;h<=n+1;h++){
   let slow=seq.map(q=>q>=0&&(mask>>q&1)?q:-1);
   let count=0;
   for(let t=0;t<n;t++)count+=new Set(slow.slice(t,t+h).filter(q=>q>=0)).size;
   let union=0;
   for(let q=0;q<3;q++){let last=0;for(let j=1;j<=n;j++)if(slow[j-1]===q){union+=Math.min(h,j-last);last=j}}
   assert(count===union,"reuse union");
   let r=slow.filter(q=>q>=0).length;
   assert(count<=h*r,"weighted misses");coverage++;
   let part=0;for(let t=0;t<n;t+=h)part+=new Set(slow.slice(t,t+h).filter(q=>q>=0)).size;
   assert(part<=r,"disjoint misses");partitions++;
  }
 }
 // Host requests depend on previous answers; cold calls are distinct from actual cache hits.
 for(let seed=0;seed<64;seed++)for(let mask=0;mask<16;mask++)for(let ans=0;ans<16;ans++){
  const cold=(q)=>ans>>q&1;
  function run(start,stop,state,advice=null){
   let {v,keys}=state;keys={...keys};let used=0,received=[],out=[],queries=[],slowKeys=new Map();
   for(let j=start;j<stop;j++){
    let q=(v+j+seed+(j*j%3))%4,b;
    if(Object.hasOwn(keys,q))b=keys[q];
    else{
     queries.push(q);
     if(mask>>q&1){
      if(slowKeys.has(q))b=slowKeys.get(q);
      else{b=advice===null?cold(q):advice[used];used++;received.push(b);slowKeys.set(q,b);}
     }else b=cold(q);
     keys[q]=b;
    }
    out.push(b);v=(v*3+b+q)%17;
    if((v+j)%3===0)delete keys[(q+1)%4];
   }
   return {v,keys,used,received,out,queries};
  }
  let start=seed%5,init={v:seed%17,keys:{}};
  let before=run(0,start,init);
  let actual=run(start,12,before),again=run(start,12,before,actual.received);
  assert(JSON.stringify(actual)===JSON.stringify(again),"adaptive replay");
  assert(actual.used===new Set(actual.queries.filter(q=>mask>>q&1)).size,"distinct cold timeouts");replay++;cache++;
 }
 return {coverage,partitions,replay,cache,failures:0};
}
console.log(JSON.stringify(check()));
