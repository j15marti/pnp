// Finite controls for SEC-1/2/3. No asymptotic proof or benchmark.
const checker=function checker(){
 let partitions=0,epochs=0,bridgeTests=0,replayChecks=0,sideChecks=0;
 function assert(x){if(!x)throw Error("assertion failed")}
 function partition(s){let b=s.length,out=[];while(b>0){let a=b-1;while(a>=0&&s[a]>b-a)a--;let pub=a<0;if(pub)a=0;out.push([a,b,pub]);b=a}return out.reverse()}
 function testS(s){let parts=partition(s),cm=s.reduce((a,b)=>a+b,0),sum=0,pos=0;for(let [a,b,pub] of parts){let L=b-a;assert(a===pos&&L>0);assert(pub?a===0:s[a]<=L);for(let i=a+1;i<b;i++)assert(s[i]>b-i);assert(L*L<=2*s.slice(a,b).reduce((x,y)=>x+y,0));sum+=L*L;pos=b;epochs++}assert(pos===s.length&&sum<=2*cm);partitions++}
 function rec(s,n){if(!n){testS(s);return}for(let i=1;i<=5;i++)rec([...s,i],n-1)}
 for(let n=1;n<=7;n++)rec([],n);
 // Controller: read anchor-derived labels one at a time, then query cross masks
 // for all pairs of contiguous blocks. State is serialized and replayed.
 function run(d,b,colors,bridge=null,side=false){
  let s={phase:side?0:1,i:0,j:0,a:[],block:0,done:false,result:false},events=[];
  let num=Math.ceil(d/b);
  function interaction(st){
   if(st.done)return null;
   if(st.phase===0)return {kind:"side",i:st.i};
   if(st.phase===1)return {kind:"label",i:st.i};
   let u=st.block%num,v=Math.floor(st.block/num),mask=[];
   for(let i=u*b;i<Math.min(d,(u+1)*b);i++)for(let j=v*b;j<Math.min(d,(v+1)*b);j++)if(i!==j&&st.a[i]!==st.a[j])mask.push(Math.min(i,j)*d+Math.max(i,j));
   return {kind:"mask",mask:[...new Set(mask)].sort((a,b)=>a-b)};
  }
  function advance(st,q,ans){
   if(q.kind==="side"){if(ans){st.done=true;st.result=true}else if(++st.i===d){st.phase=1;st.i=0}}
   else if(q.kind==="label"){st.a.push(ans);if(++st.i===d)st.phase=2}
   else if(ans){st.done=true;st.result=true}else if(++st.block===num*num)st.done=true;
  }
  while(!s.done){let q=interaction(s),ans=q.kind==="side"?+(bridge!==null&&Math.floor(bridge/d)===q.i):q.kind==="label"?colors[q.i]:+q.mask.some(e=>colors[Math.floor(e/d)]===colors[e%d]||e===bridge);
   events.push({s:JSON.stringify(s),q,ans});advance(s,q,ans)
  }
  return {events,result:s.result,interaction,advance};
 }
 for(let d=2;d<=7;d++)for(let x=1;x<(1<<d)-1;x++){
  let colors=Array.from({length:d},(_,i)=>(x>>i)&1),cross=[];
  for(let i=0;i<d;i++)for(let j=i+1;j<d;j++)if(colors[i]!==colors[j])cross.push(i*d+j);
  for(let b=1;b<=d;b++){
   let base=run(d,b,colors);
   assert(!base.result);
   let union=new Set();
   // Fixed length chunks exercise replay from arbitrary states, independently of partition test.
   for(let a=0;a<base.events.length;a+=3){
    let st=JSON.parse(base.events[a].s);
    for(let z=a;z<Math.min(a+3,base.events.length);z++){
     let e=base.events[z],q=base.interaction(st);assert(JSON.stringify(q)===JSON.stringify(e.q));if(q.kind==="mask"&&!e.ans)for(let k of q.mask)union.add(k);
     base.advance(st,q,e.ans);if(z+1<base.events.length)assert(JSON.stringify(st)===base.events[z+1].s);
     replayChecks++
    }
   }
   assert(union.size===cross.length&&cross.every(e=>union.has(e)));
   for(let e of cross){let alt=run(d,b,colors,e);assert(alt.result);bridgeTests++;
    if(b===1){let side=run(d,b,colors,e,true);assert(side.result&&side.events.every(q=>q.q.kind==="side"));sideChecks++}
   }
  }
 }
 return {partitions,epochs,replayChecks,bridgeTests,sideChecks,status:"PASS"};
};
console.log(JSON.stringify(checker(),null,2));
