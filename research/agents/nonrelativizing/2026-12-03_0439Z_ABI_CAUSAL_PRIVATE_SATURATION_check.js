function check(){
let rng=20261203; const rand=n=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng%n};
const dot=(a,b)=>{let x=a&b,p=0;while(x){p^=1;x&=x-1}return p};
const proj=(v,W)=>W.reduce((s,w,i)=>s|(dot(v,w)<<i),0);
const span=W=>{let s=[0];for(const w of W)s=s.concat(s.map(v=>v^w));return s};
function basis(vs){let W=[];for(const v of vs)if(!span(W).includes(v))W.push(v);return W}
function rank(rows){let piv={};for(let v of rows){while(v){let b=31-Math.clz32(v);if(piv[b])v^=piv[b];else{piv[b]=v;break}}}return Object.keys(piv).length}
let stats={games:0,boundaries:0,prefixes:0,fiber_checks:0,merge_checks:0,strict_shrinks:0,nonterminal_shrinks:0,discarded_cross:0};
function run(a,sizes,lin,mat,c,H,owners){
 let ends=[],n=0;for(const s of sizes){n+=s;ends.push(n)}const k=sizes.length-1;
 const start=i=>i?ends[i-1]:0;
 function q(p){let v=c;for(let j=0;j<n;j++)if((p>>j)&1){v^=lin[j];for(let t=j+1;t<n;t++)if((p>>t)&1)v^=mat[j][t]}return v}
 const W=Array(k+1);W[k]=Array.from({length:a},(_,i)=>1<<i);
 function cross(i,p,full=false){let out=[];for(let j=i+1;j<=k;j++)for(let t=start(j);t<ends[j];t++){
   let v=0;for(let b=0;b<ends[i];b++)if((p>>b)&1)v^=mat[b][t];out.push(full?v:proj(v,W[j-1]));
 }return out.join(",")}
 for(let i=k;i>=1;i--){
  let all=span(W[i]),b=start(i),s=sizes[i],kernel=[];
  const zero=cross(i,0);
  for(let z=0;z<1<<s;z++)if(cross(i,z<<b)===zero)kernel.push(z);
  let U=basis(kernel),R=new Map();
  for(const l of all){
   const rows=U.map(u=>U.reduce((row,v,j)=>row|(dot(l,q((u^v)<<b)^q(u<<b)^q(v<<b)^q(0))<<j),0));
   R.set(l,rank(rows));
  }
  W[i-1]=[];
  while(true){let inW=span(W[i-1]),l=all.find(v=>!inW.includes(v)&&R.get(v)<2*(W[i].length+W[i-1].length));if(l===undefined)break;W[i-1].push(l)}
  if(W[i-1].length<W[i].length){stats.strict_shrinks++;if(i<k)stats.nonterminal_shrinks++}
 }
 let V=Array.from({length:1<<n},(_,p)=>H[q(p)]);
 for(let i=k;i>=1;i--){
   const b=start(i),sz=sizes[i],prev=Array(1<<b),groups=new Map(),states=new Map(),allStates=new Map();
   for(let p=0;p<1<<b;p++){
    let fibers=new Map(),values=[];
    for(let z=0;z<1<<sz;z++){
      let pz=p|(z<<b),v=q(pz),L=cross(i,pz),s=proj(v,W[i-1]),t=proj(v,W[i]);
      let key=L+"|"+s;if(!fibers.has(key))fibers.set(key,new Set());fibers.get(key).add(t);
      let state=L+"|"+t,bit=V[pz];if(allStates.has(state)&&allStates.get(state)!==bit)throw Error("suffix state");allStates.set(state,bit);values.push(bit);
    }
    for(const set of fibers.values()){stats.fiber_checks++;if(set.size!==2**(W[i].length-W[i-1].length))throw Error("saturation")}
    const signature=[...fibers.keys()].sort().join(";"),state=cross(i-1,p)+"|"+proj(q(p),W[i-1]),val=owners[i-1]?Number(values.every(Boolean)):Number(values.some(Boolean));
    if(groups.has(state)){stats.merge_checks++;if(groups.get(state)!==signature||states.get(state)!==val)throw Error("projected transition")}
    groups.set(state,signature);states.set(state,val);prev[p]=val;stats.prefixes++;
   }
   V=prev;stats.boundaries++;
 }
 for(let i=0;i<k;i++){
   let full=new Set(),reduced=new Set();
   for(let p=0;p<1<<ends[i];p++){full.add(cross(i,p,true));reduced.add(cross(i,p))}
   if(full.size>reduced.size)stats.discarded_cross++;
 }
 stats.games++;
}
for(let t=0;t<700;t++){
 const a=1+rand(3),k=1+rand(3),sizes=Array.from({length:k+1},()=>1+rand(3)),n=sizes.reduce((x,y)=>x+y,0);
 const lin=Array.from({length:n},()=>rand(1<<a)),mat=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>j>i?rand(1<<a):0)),H=Array.from({length:1<<a},()=>rand(2)),owners=Array.from({length:k},()=>rand(2));
 run(a,sizes,lin,mat,rand(1<<a),H,owners);
}
for(let where=1;where<=2;where++)for(let t=0;t<80;t++){
 const sizes=where===1?[2,6,2]:[2,2,6],n=10,a=2,b=where===1?2:4;
 let lin=Array.from({length:n},()=>2*rand(2)),mat=Array.from({length:n},()=>Array(n).fill(0));
 for(let j=0;j<6;j+=2)mat[b+j][b+j+1]=1;
 // Cross in discarded output from public into noise block; never affects polar rank.
 mat[0][b]=1;mat[1][b+1]=1;
 // Only retained output has arbitrary cross to the other quantified block; keep noise private.
 const other=where===1?8:2;mat[0][other]=2;mat[1][other+1]=2;
 const H=Array.from({length:4},(_,i)=>(t>>(i%4))&1);
 run(a,sizes,lin,mat,rand(4),H,[t&1,(t>>1)&1]);
}
return stats;
}
console.log(JSON.stringify(check(),null,2));
