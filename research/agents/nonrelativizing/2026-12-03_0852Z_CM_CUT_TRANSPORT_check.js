"use strict";
function checker(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const pop=x=>{let p=0;while(x){x&=x-1;p++}return p};
 const parity=x=>pop(x)%2;
 const rank=xs=>{let b=[];for(let x of xs){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}}return b.filter(Boolean).length};
 const syn=(rows,x)=>rows.reduce((s,r,i)=>s|(parity(r&x)<<i),0);
 const circ=(a,b,n)=>Math.min(Math.abs(a-b),n-Math.abs(a-b));
 const arc=(a,t,n)=>{let m=0;for(let i=0;i<t;i++)m|=1<<((a+i)%n);return m};
 let stats={cutMultiplicities:0,transcripts:0,hybrids:0,tailBounds:0,weightedIdentities:0,rankChecks:0};
 for(let n=2;n<=24;n++)for(let t=1;t<=Math.floor(n/2);t++){
  let masks=Array.from({length:n},(_,a)=>arc(a,t,n));
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){let v=masks.filter(m=>((m>>a)&1)!==((m>>b)&1)).length;assert(v===2*Math.min(t,circ(a,b,n)),"cut count");stats.cutMultiplicities++}
 }
 const matrices=[[4,[0b0101,0b1010]],[6,[0b111000,0b001111,0b100101]],[8,[255,170,204,240]],[8,[0b10011011,0b01101101,0b11001010]]];
 const bin=(x,l)=>x.toString(2).padStart(l,"0");
 function trace(n,rows,x,mode){
  let ev=[],ok=true,aw=Math.ceil(Math.log2(n)),rw=Math.ceil(Math.log2(rows.length+1));
  if(mode===0){let seen=0,s=0;while(seen!==(1<<n)-1){let avail=Array.from({length:n},(_,i)=>i).filter(i=>!(seen>>i&1));let a=s%2?avail.at(-1):avail[0];ev.push({a,z:bin(seen,n)+bin(s,rows.length)+bin(a,aw)});seen|=1<<a;if(x>>a&1)s^=syn(rows,1<<a)}ok=s===0}
  else{for(let j=0;j<rows.length;j++){let p=0;for(let a=0;a<n;a++){ev.push({a,z:bin(j,rw)+bin(a,aw)+String(p)});p^=((rows[j]>>a)&1)*((x>>a)&1)}if(p){ok=false;break}}}
  return {ev,ok};
 }
 function transcript(tr,A){let str="";for(let j=1;j<tr.ev.length;j++){let a=tr.ev[j-1].a,b=tr.ev[j].a,z=tr.ev[j].z;if(((A>>a)&1)!==((A>>b)&1))str+="1"+"1".repeat(z.length)+"0"+z}return str+"0"+Number(tr.ok)}
 for(const [n,rows] of matrices){let full=(1<<n)-1,cols=Array.from({length:n},(_,i)=>syn(rows,1<<i)),code=Array.from({length:1<<n},(_,x)=>x).filter(x=>syn(rows,x)===0);
 for(let mode=0;mode<2;mode++){let traces=Array.from({length:1<<n},(_,x)=>trace(n,rows,x,mode));for(let x=0;x<=full;x++)assert(traces[x].ok===(syn(rows,x)===0),"decider");
 for(let t=1;t<=Math.floor(n/2);t++){let masks=Array.from({length:n},(_,a)=>arc(a,t,n)),costs=new Map(code.map(x=>[x,0]));
 for(const A of masks){let r=rank(cols.filter((_,i)=>A>>i&1))+rank(cols.filter((_,i)=>!(A>>i&1)))-rank(cols);assert(new Set(code.map(x=>syn(rows,x&A))).size===2**r,"rank");stats.rankChecks++;
 let groups=new Map();for(let x=0;x<=full;x++){let st=transcript(traces[x],A);if(!groups.has(st))groups.set(st,[]);groups.get(st).push(x);stats.transcripts++}
 let keys=[...groups.keys()].sort();for(let j=1;j<keys.length;j++)assert(!keys[j].startsWith(keys[j-1]),"prefix free");
 for(let [st,xs] of groups){if(!traces[xs[0]].ok)continue;assert(xs.length*2**r<=code.length,"mass");for(let x of xs){costs.set(x,costs.get(x)+st.length);for(let y of xs){let h=(x&A)|(y&(full^A));assert(transcript(traces[h],A)===st,"rectangle");stats.hybrids++}}}
 for(let b=0;b<=r+1;b++){let count=code.filter(x=>transcript(traces[x],A).length<r-b).length;assert(count*2**b<=code.length,"tail");stats.tailBounds++}
 }
 for(let x of code){let ev=traces[x].ev,W=0;for(let j=1;j<ev.length;j++)W+=(ev[j].z.length+1)*Math.min(t,circ(ev[j-1].a,ev[j].a,n));assert(costs.get(x)===2*n+4*W,"weighted identity");stats.weightedIdentities++}
 }
 }
 }
 return stats;
}
console.log(JSON.stringify(checker(), null, 2));
