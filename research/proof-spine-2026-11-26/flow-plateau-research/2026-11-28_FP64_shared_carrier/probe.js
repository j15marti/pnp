function experiment(F,V,cap=1800000){
 const n=V.length,at=new Map(V.map((v,i)=>[v,i])),C=F.flatMap((f,i)=>f.cost.flatMap((c,w)=>c===0?[]:[{l:f.vs.map((v,j)=>((w>>j)&1?-1:1)*(at.get(v)+1)),owner:i}]));
 const count={prop:0,check:0,rank:0,feedback:0,spectral:0},tick=(k,a=1)=>{if(Object.values(count).reduce((s,x)=>s+x,0)+a>cap)throw Error("cap");count[k]+=a};
 // Early exact factor support propagation, independently checked with clause unit propagation.
 function propagate(pins,learn,mode="prop"){
   const A=new Int8Array(n+1);A.fill(-1);let queue=[],used=[];
   function set(l){let i=Math.abs(l),b=+(l>0);if(A[i]>=0)return A[i]===b;A[i]=b;queue.push(l);return true}
   for(let l of pins)if(!set(l))return {dead:true,A:[...A],used};
   let db=[...C,...learn];
   if(mode==="check"){ // reverse-scan independent verifier
     let change=true;while(change){change=false;for(let j=db.length-1;j>=0;j--){let cl=db[j].l,open=[];let sat=false;for(let l of cl){tick(mode);if(A[Math.abs(l)]<0)open.push(l);else if(A[Math.abs(l)]===+(l>0)){sat=true;break}}if(sat)continue;if(!open.length){used.push(j);return {dead:true,A:[...A],used}}if(open.length===1){if(!set(open[0]))return {dead:true,A:[...A],used};used.push(j);change=true}}}return {dead:false,A:[...A],used};
   }
   // indexed event-driven clause propagation, no search branches other than stated assumptions.
   let occ=Array.from({length:2*n+2},()=>[]),idx=l=>2*Math.abs(l)+ +(l<0);
   for(let j=0;j<db.length;j++){let cl=db[j].l;if(!cl.length)return {dead:true,A:[...A],used:[j]};for(let l of cl){tick(mode);occ[idx(l)].push(j)}if(cl.length===1&&!set(cl[0]))return {dead:true,A:[...A],used:[j]}}
   for(let q=0;q<queue.length;q++){for(let j of occ[idx(-queue[q])]){let open=0,last=0,sat=false;for(let l of db[j].l){tick(mode);let b=A[Math.abs(l)];if(b<0){open++;last=l}else if(b===+(l>0)){sat=true;break}}if(sat)continue;if(!open){used.push(j);return {dead:true,A:[...A],used}}if(open===1){if(!set(last))return {dead:true,A:[...A],used};used.push(j)}}}return {dead:false,A:[...A],used};
 }
 let early=propagate([],[]),earlyCheck=propagate([],[],"check");if(early.dead!==earlyCheck.dead||early.A.join()!==earlyCheck.A.join())throw Error("early mismatch");
 // Frozen form cut: variable coordinate spans with an exact affine quotient.
 let P=new Set(F.slice(0,Math.floor(F.length/2)).flatMap(f=>f.vs)),Q=new Set(F.slice(Math.floor(F.length/2)).flatMap(f=>f.vs)),shared=V.filter(v=>P.has(v)&&Q.has(v));
 let bit=v=>1n<<BigInt(at.get(v)),lp=[...P].map(bit),rp=[...Q].map(bit);
 function basis(vs){let M=new Map();for(let x of vs){while(x){tick("rank");let p=x&(-x);if(!M.has(p)){M.set(p,x);break}x^=M.get(p)}}return M}
 function cut(eq){let B=basis(eq);const red=x=>{for(let [p,v] of [...B].sort((a,b)=>a[0]<b[0]?-1:1)){tick("rank");if(x&p)x^=v}return x};let l=lp.map(red),r=rp.map(red);return basis(l).size+basis(r).size-basis([...l,...r]).size}
 // Exact graph diffusion proposal: integer incidence degrees, no spectral lower-bound claim.
 let adj=Array.from({length:n},()=>new Set());for(let f of F)for(let v of f.vs)for(let w of f.vs)if(v!==w){tick("spectral");adj[at.get(v)].add(at.get(w))}
 let score=V.map((_,i)=>((i*7919)%1009)-504);for(let t=0;t<6;t++)score=score.map((v,i)=>{tick("spectral",adj[i].size+1);return Math.trunc((v+[...adj[i]].reduce((s,j)=>s+score[j],0))/(adj[i].size+1))});
 // Source-only fixed-width pair probes; use propagation results from each one-pin probe to emit binary clauses.
 function arm(order,name,limit=500000){
   let begin=Object.values(count).reduce((s,x)=>s+x,0),learn=[],pairs=[],seen=new Set(),terminal=false,capped=false,eq=[],rejected=0,attempts=0;
   let width0=cut([]),width=width0;
   function add(cl){cl=cl.slice().sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);let k=cl.join(",");if(seen.has(k)||C.some(c=>c.l.join(",")===k))return false;
    let z=propagate(cl.map(l=>-l),learn,"check");if(!z.dead){rejected++;return false}seen.add(k);learn.push({l:cl,owner:-1});return true}
   try{
    for(let i of order){for(let b of [0,1]){
     if(Object.values(count).reduce((s,x)=>s+x,0)-begin>limit)throw Error("arm cap");
     let l=(i+1)*(b?1:-1),z=propagate([l],learn);attempts++;
     if(z.dead){add([-l]);}
     else for(let v of shared){let j=at.get(v);if(j===i||z.A[j+1]<0||early.A[j+1]>=0)continue;add([-l,(j+1)*(z.A[j+1]?1:-1)])}
     if(propagate([],learn).dead){if(!propagate([],learn,"check").dead)throw Error("bad terminal");terminal=true;break}
    }if(terminal)break}
   }catch(e){if(!/cap/.test(String(e)))throw e;capped=true}
   // All learned clauses were independently verified; exact parity pairs from complementary exclusions.
   let A=new Set(learn.map(c=>c.l.join(",")));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let a=i+1,b=j+1;if(A.has(`${-a},${b}`)&&A.has(`${a},${-b}`)){pairs.push([V[i],V[j],0]);eq.push(bit(V[i])^bit(V[j]))}if(A.has(`${a},${b}`)&&A.has(`${-a},${-b}`)){pairs.push([V[i],V[j],1]);eq.push(bit(V[i])^bit(V[j]))}}
   for(let c of learn)if(c.l.length===1)eq.push(bit(V[Math.abs(c.l[0])-1]));
   width=cut(eq);
   return {name,attempts,learn:learn.map(x=>x.l),pairs,rank:basis(eq).size,width0,width,terminal,capped,rejected,events:Object.values(count).reduce((s,x)=>s+x,0)-begin};
 }
 let source=V.map((_,i)=>i),target=[...source].sort((i,j)=>Number(shared.includes(V[j]))-Number(shared.includes(V[i]))||adj[j].size-adj[i].size||i-j),spectral=[...source].sort((i,j)=>Number(shared.includes(V[j]))-Number(shared.includes(V[i]))||Math.abs(score[j])-Math.abs(score[i])||i-j);
 let arms=[arm(source,"source"),arm(target,"shared-cut-degree"),arm(spectral,"shared-cut-diffusion")];
 return {n,factors:F.length,clauses:C.length,early:early.A.map((b,i)=>[i,b]).filter(([i,b])=>i&&b>=0),shared,cut:[...P],other:[...Q],V,arms,count,cap};
}
if(typeof module!=="undefined")module.exports={experiment};
