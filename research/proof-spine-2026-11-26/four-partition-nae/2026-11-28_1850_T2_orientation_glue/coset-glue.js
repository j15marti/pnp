function cosetHierarchy(F,{cap=250000,rowCap=8192,saturate=true,greedy=false}={}){
const bit=i=>1n<<BigInt(i);let work=0,peak=0,maxMask=0,maxPeriod=0,merges=0,depth=0,checks=0,totalReps=0,totalRaw=0;const inc=(n=1)=>{work+=n;if(work>cap)throw Error("cap")},pc=x=>{let a=0;while(x){a++;x&=x-1n}return a}, pivot=x=>x&-x;
function basis(vectors){let B=new Map(),kernel=[];for(let i=0;i<vectors.length;i++){let v=vectors[i],t=bit(i);while(v){inc();let p=pivot(v),z=B.get(p);if(!z){B.set(p,[v,t]);break}v^=z[0];t^=z[1]}if(!v)kernel.push(t)}return {B,kernel}}
function reduce(v,B){let t=0n,r=0n;while(v){inc();let p=pivot(v),z=B.get(p);if(z){v^=z[0];t^=z[1]}else{r|=p;v^=p}}return [r,t]}
function apply(vectors,t){let v=0n;for(let i=0;i<vectors.length;i++){inc();if(t&bit(i))v^=vectors[i]}return v}
function periods(rows){if(!saturate||rows.length===0)return [];let set=new Set(rows),out=[],B=new Map();for(const x of rows){let v=x^rows[0];if(!reduce(v,B)[0])continue;let ok=true;for(const y of rows){inc();if(!set.has(y^v)){ok=false;break}}if(ok){out.push(v);B=basis(out).B}}return out}
function pack(mask,raw,K,decode,d){let KB=basis(K).B;let rows=[...new Set(raw.map(x=>reduce(x,KB)[0]))];if(rows.length>rowCap)throw Error("rows");let H=[...K,...periods(rows)],HB=basis(H).B,reps=[...new Set(rows.map(x=>reduce(x,HB)[0]))];peak=Math.max(peak,reps.length);maxMask=Math.max(maxMask,pc(mask));maxPeriod=Math.max(maxPeriod,HB.size);depth=Math.max(depth,d);totalReps+=reps.length;totalRaw+=rows.length;return {mask,H:[...HB.values()].map(x=>x[0]),reps,decode,d}}
let order=F.map((f,i)=>({...f,i}));if(greedy){let pool=order,live=0n;order=[];while(pool.length){let best=0,s=-1;for(let j=0;j<pool.length;j++){inc();let k=pc(live&pool[j].mask);if(k>s){s=k;best=j}}let [a]=pool.splice(best,1);order.push(a);live|=a.mask}}
function rec(lo,hi){let outside=0n;for(let i=0;i<order.length;i++)if(i<lo||i>=hi){inc();outside|=order[i].mask}if(hi-lo===1){let a=order[lo],mask=a.mask&outside,tab=new Map();for(const x of a.rows){inc();tab.set(x&mask,x)}return pack(mask,[...tab.keys()],[],w=>{if(!tab.has(w))throw Error("leaf lift");return [[a.i,tab.get(w)]]},0)}
let mid=(lo+hi)>>1,A=rec(lo,mid),B=rec(mid,hi),over=A.mask&B.mask,mask=(A.mask|B.mask)&outside;
let left=A.H,right=B.H,cols=left.concat(right).map(x=>x&over),cb=basis(cols),leftMask=(1n<<BigInt(left.length))-1n;
function corrections(t){return [apply(left,t&leftMask),apply(right,t>>BigInt(left.length))]}
function combine(x,y){return (x|(y&~A.mask))&mask}
const kv=cb.kernel.map(t=>{let [x,y]=corrections(t);if((x^y)&over)throw Error("kernel");return combine(x,y)}),kb=basis(kv).B,table=new Map();
for(const a of A.reps)for(const b of B.reps){inc();checks++;let [r,t]=reduce((a^b)&over,cb.B);if(r)continue;let [x,y]=corrections(t);x^=a;y^=b;if((x^y)&over)throw Error("seam");let w=combine(x,y),q=reduce(w,kb)[0];if(!table.has(q))table.set(q,[w,x,y]);if(table.size>rowCap)throw Error("rows")}
merges++;
return pack(mask,[...table.keys()],kv,w=>{let q=reduce(w,kb)[0],z=table.get(q);if(!z)throw Error("missing pair");let [w0,x,y]=z,[r,t]=reduce(w^w0,kb);if(r)throw Error("bad lift");let coeff=apply(cb.kernel,t),[u,v]=corrections(coeff);x^=u;y^=v;if(((x^y)&over)||combine(x,y)!==w)throw Error("merge lift");return A.decode(x).concat(B.decode(y))},1+Math.max(A.d,B.d))
}
try{let R=order.length?rec(0,order.length):{reps:[0n],decode:()=>[]};if(!R.reps.length)return {decision:"NO",work,peak,maxMask,maxPeriod,merges,depth,checks,totalReps,totalRaw};let lift=R.decode(0n),seen=0n,val=0n;for(const [i,w] of lift){inc();let f=F[i];if(!f.rows.includes(w)||((val^w)&seen&f.mask))throw Error("original row mismatch");seen|=f.mask;val|=w}if(lift.length!==F.length)throw Error("missing leaves");return {decision:"YES",work,peak,maxMask,maxPeriod,merges,depth,checks,totalReps,totalRaw,witness:val.toString(16),rows:lift.map(([i,w])=>[i,w.toString(16)])}}catch(e){return {decision:"UNKNOWN",reason:String(e),work,peak,maxMask,maxPeriod,merges,depth,checks,totalReps,totalRaw}}
}
function family(n,no){let F=[],tag=7n;for(let side=0;side<2;side++)for(let i=0;i<n;i++){let x=1n<<BigInt(3+2*i),y=x<<1n,mask=tag|x|y,rows=[];for(let t=0;t<8;t++){let ok=side===0?t!==0&&t!==7:no?t===0||t===7:true;if(ok)for(let a=0;a<2;a++)rows.push(BigInt(t)|(a?x|y:0n))}F.push({mask,rows})}return F}
function brute(F){let d=F.reduce((a,f)=>a|f.mask,0n),w=0n;do{if(F.every(f=>f.rows.includes(w&f.mask)))return true;w=(w-d)&d}while(w);return false}
module.exports={cosetHierarchy,family,brute};
