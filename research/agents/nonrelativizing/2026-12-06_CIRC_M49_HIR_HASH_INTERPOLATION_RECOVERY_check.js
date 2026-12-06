function run(){
const assert=(v,m)=>{if(!v)throw Error(m||"assert")};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
function hash(points,w,d){
 if(w<=d)return Array.from({length:w},(_,i)=>1<<i);
 const rows=[], keys=points.map(()=>0);
 for(let r=0;r<d;r++){
  const diffs=[];
  for(let i=0;i<points.length;i++)for(let j=0;j<i;j++)if(keys[i]===keys[j])diffs.push(points[i]^points[j]);
  let mask=0;
  for(let j=0;j<w;j++){
   const cost=a=>diffs.reduce((s,x)=>s+((x>>>(j+1))?1:2*(1-parity(x&a))),0);
   if(cost(mask|(1<<j))<cost(mask))mask|=1<<j;
  }
  let remain=0;for(const x of diffs)remain+=1-parity(x&mask);
  assert(2*remain<=diffs.length,"half collision bound");
  rows.push(mask);for(let i=0;i<points.length;i++)keys[i]|=parity(mask&points[i])<<r;
 }
 return rows;
}
const apply=(rows,x)=>rows.reduce((z,a,j)=>z|(parity(a&x)<<j),0);
function compile(n,items){
 const gates=[], start=n+2, inputs=Array.from({length:n},(_,i)=>i+2);
 const gate=(op,a,b)=>{if(a===b)return op==="xor"?0:a;let id=start+gates.length;gates.push([op,a,b]);return id};
 const xor=(a,b)=>a===0?b:b===0?a:gate("xor",a,b), and=(a,b)=>a===0||b===0?0:a===1?b:b===1?a:gate("and",a,b);
 const mux=(x,u,v)=>xor(u,and(x,xor(u,v)));
 const lin=(rows,wires)=>{
  const n=wires.length,b=Math.max(1,Math.floor(Math.log2(Math.max(2,n)))-Math.ceil(Math.log2(Math.max(2,Math.log2(Math.max(2,n))))));
  let out=[];
  for(let t=0;t<rows.length;t+=b){
   const chunk=rows.slice(t,t+b), g=Array(1<<chunk.length).fill(0);
   for(let i=0;i<n;i++){let p=0;for(let j=0;j<chunk.length;j++)p|=((chunk[j]>>>i)&1)<<j;if(p)g[p]=xor(g[p],wires[i]);}
   for(let j=0;j<chunk.length;j++){let a=0;for(let p=1;p<g.length;p++)if((p>>>j)&1)a=xor(a,g[p]);out.push(a)}
  }
  return out;
 };
 function lookup(wires,tab){
  const d=wires.length,a=Math.max(0,Math.floor(Math.log2(Math.max(1,d)))-1),l=1<<a, cache=new Map();
  function tree(w,vals){if(w.length===0)return vals[0];const mid=vals.length/2;return mux(w[w.length-1],tree(w.slice(0,-1),vals.slice(0,mid)),tree(w.slice(0,-1),vals.slice(mid)))}
  let high=[];for(let i=0;i<tab.length;i+=l){const block=tab.slice(i,i+l),key=block.join("");if(!cache.has(key))cache.set(key,tree(wires.slice(0,a),block));high.push(cache.get(key))}
  return tree(wires.slice(a),high);
 }
 if(items.length===0)return {gates,out:0,eval:x=>0,rounds:[]};
 if(items.length===1)return {gates,out:items[0][1],eval:x=>items[0][1],rounds:[]};
 const k=items.length, d0=Math.ceil(Math.log2(k*(k-1)/2+1));
 const first=hash(items.map(x=>x[0]),n,d0), w=first.length, wires=lin(first,inputs);
 let rem=items.map(([x,y])=>[apply(first,x),y]);
 assert(new Set(rem.map(x=>x[0])).size===k,"injective projection");
 const stages=[], rounds=[];
 while(rem.length){
  const r=rem.length,d=Math.ceil(Math.log2(4*r)),rows=hash(rem.map(x=>x[0]),w,d), local=lin(rows,wires);
  const counts=Array(1<<rows.length).fill(0),vals=Array(counts.length).fill(0),hit=Array(counts.length).fill(0);
  for(const [x,y]of rem){let z=apply(rows,x);counts[z]++;vals[z]=y}
  for(let z=0;z<counts.length;z++)if(counts[z]===1)hit[z]=1;
  stages.push([lookup(local,hit),lookup(local,vals)]);
  const next=rem.filter(([x])=>counts[apply(rows,x)]!==1);
  assert(next.length<=r/4,"isolation shrink");
  rounds.push([r,next.length]);rem=next;
 }
 let out=0;for(let i=stages.length-1;i>=0;i--)out=mux(stages[i][0],out,stages[i][1]);
 return {gates,out,rounds,eval(x){const v=[0,1,...inputs.map((_,i)=>(x>>>i)&1)];for(const [op,a,b]of gates)v.push(op==="xor"?v[a]^v[b]:v[a]&v[b]);return v[out]}};
}
let seed=38167;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};let cases=0,labels=0,rounds=0;const sizes=[];
for(const n of [3,5,8,12,16,20])for(const k of [1,2,3,7,16,31,64,127,256].filter(k=>k<=2**n))for(let j=0;j<8;j++){
 const chosen=new Set();while(chosen.size<k)chosen.add(rnd()>>>(32-n));
 const items=[...chosen].map(x=>[x,rnd()>>>31]);const c=compile(n,items);
 for(const [x,y]of items){assert(c.eval(x)===y,"compiled label");labels++}
 cases++;rounds+=c.rounds.length;if(j===0&&k>=64)sizes.push({n,k,gates:c.gates.length});
}
for(let n=2;n<=16;n++){const items=[[0,0],...Array.from({length:n},(_,i)=>[1<<i,1])];const c=compile(n,items);for(const [x,y]of items){assert(c.eval(x)===y);labels++}cases++}
return {cases,labels,rounds,sizes};
}
console.log(JSON.stringify(run(),null,2));
