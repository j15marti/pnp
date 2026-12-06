function check(){
 const assert=(x)=>{if(!x)throw Error("assertion");count++}; let count=0;
 // State at a coin request depends only on prior consumed bits.
 function route(bits,b,kind){
  let state=0,g=0,r=0,offset=0;const good=[],raw=[],log=[];
  for(let i=0;i<bits.length;i++){
   let hi=kind===0?(state%3===1):kind===1?(i%4===2||state%5===3):((i+state)%5<2);
   let use=offset>0||!hi;
   log.push({state,g,r,offset,hi,use});
   if(use){good.push(bits[i]);g++;offset=(offset+1)%b}else{raw.push(bits[i]);r++}
   state=(state*3+bits[i]+1)%17;
  }
  return {good,raw,log,state};
 }
 function fromStreams(good,raw,T,b,kind){
  let state=0,g=0,r=0,offset=0, bits=[];
  for(let i=0;i<T;i++){
   let hi=kind===0?(state%3===1):kind===1?(i%4===2||state%5===3):((i+state)%5<2);
   let use=offset>0||!hi;
   let x=use?good[g++]:raw[r++];
   if(use)offset=(offset+1)%b;
   bits.push(x);state=(state*3+x+1)%17;
  }
  return bits;
 }
 const bits=(x,t)=>Array.from({length:t},(_,i)=>(x>>i)&1);
 for(let T=1;T<=6;T++)for(let b=1;b<=4;b++)for(let kind=0;kind<3;kind++){
  const dist=new Array(1<<T).fill(0);
  for(let g=0;g<(1<<T);g++)for(let r=0;r<(1<<T);r++){
   let out=fromStreams(bits(g,T),bits(r,T),T,b,kind);
   let v=out.reduce((a,x,i)=>a+(x<<i),0);dist[v]++;
  }
  for(let v=0;v<dist.length;v++){
   assert(dist[v]===(1<<T));
   const out=bits(v,T), q=route(out,b,kind);
   assert(q.good.length+q.raw.length===T);
   assert(fromStreams(q.good,q.raw,T,b,kind).join("")===out.join(""));
   for(let i=0;i<T;i++){
    const s=q.log[i];assert(s.g+s.r===i);assert(s.offset===s.g%b);
    assert(s.use===(s.offset>0||!s.hi));
    let state=s.state,g=s.g,r=s.r,offset=s.offset;
    for(let j=i;j<T;j++){
     let hi=kind===0?(state%3===1):kind===1?(j%4===2||state%5===3):((j+state)%5<2);
     const use=offset>0||!hi;let x=use?q.good[g++]:q.raw[r++];
     if(use)offset=(offset+1)%b;
     assert(x===out[j]);state=(state*3+x+1)%17;
    }
    assert(state===q.state);
   }
  }
 }
 let uniform=count; 
 // Model full native boundaries, irregular emissions, deterministic gaps, high occupancy,
 // and checkpoint metadata. Selected state is replayed, not all snapshots copied.
 let rng=734981;function rand(k){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng%k}
 function step(s,b,coin){
  let t=s.t, v=s.v, g=s.g,r=s.r,o=s.o,rank=s.rank;
  let occ=1+(v%11);let usecoin=(t%4!==1)&&(v%7!==4);let emit=(t%5===0)||(v%9===0);
  if(usecoin){const good=o>0||occ<=5;const x=coin(good,good?g:r);
   if(good){g++;o=(o+1)%b}else r++;v=(v*3+x+1)%97
  }else v=(v+2)%97;
  const bit=emit?(v&1):null;if(emit)rank++;
  return {next:{t:t+1,v,g,r,o,rank},occ,bit};
 }
 for(let j=0;j<240;j++){
  let T=25+rand(160),b=1+rand(12),h=1+rand(25);
  let gs=Array.from({length:T},()=>rand(2)),rs=Array.from({length:T},()=>rand(2));
  let coin=(g,i)=>(g?gs:rs)[i];let s={t:0,v:rand(97),g:0,r:0,o:0,rank:0},states=[],oc=[],output=[];
  for(let t=0;t<T;t++){states.push({...s});let q=step(s,b,coin);oc.push(q.occ);if(q.bit!==null)output.push(q.bit);s=q.next}
  let cp=[0];let sum=0,C=oc.reduce((a,b)=>a+b,0);
  for(let t=0;t+h<=T;t+=h){let m=t;for(let i=t+1;i<t+h;i++)if(oc[i]<oc[m])m=i;cp.push(m);sum+=oc[m]}
  assert(h*sum<=C);
  for(let i=0;i<output.length;i++){
   let at=cp.filter(t=>states[t].rank<=i).at(-1);let st={...states[at]},got=null,steps=0;
   while(st.t<T&&got===null){let old=st.rank,q=step(st,b,coin);st=q.next;steps++;
    if(q.bit!==null&&old===i)got=q.bit
   }
   assert(got===output[i]);assert(steps<=2*h+1);
  }
 }
 let replay=count-uniform;
 // A high plateau can meet every fixed residue class but require only b raw bits.
 for(let b=2;b<=128;b++){
  const high=i=>i>=b&&i<2*b;
  let offset=0,K=0;
  for(let i=0;i<4*b;i++){if(offset>0||!high(i))offset=(offset+1)%b;else K++}
  assert(K===b);
  for(let phase=0;phase<b;phase++)assert(high(b+phase)&&(b+phase)%b===phase);
  // plateau long enough to defeat raw cap as well.
  const R=5*b;offset=0;K=0;
  for(let i=0;i<R+4*b;i++){let hi=i>=b&&i<b+R+1;if(offset>0||!hi)offset=(offset+1)%b;else K++}
  assert(K===R+1);
 }
 return {uniform,replay,plateau:count-uniform-replay,total:count};
}
console.log(JSON.stringify(check()));
