function sha(s){
 const h=[],k=[];for(let n=2;k.length<64;n++){let ok=true;for(let d=2;d*d<=n;d++)if(n%d===0){ok=false;break;}if(ok){if(h.length<8)h.push((Math.sqrt(n)%1*4294967296)>>>0);k.push((Math.cbrt(n)%1*4294967296)>>>0);}}
 const len=s.length, w=new Uint32Array(64), rr=(x,n)=>(x>>>n)|(x<<(32-n)), total=Math.ceil((len+9)/64)*64;
 for(let off=0;off<total;off+=64){for(let j=0;j<16;j++){let x=0;for(let b=0;b<4;b++){let i=off+j*4+b,v=i<len?s.charCodeAt(i):i===len?128:i>=total-4?((len*8)>>>((total-1-i)*8))&255:0;x=(x<<8)|v;}w[j]=x;}for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[j-7]+(rr(b,17)^rr(b,19)^(b>>>10)))>>>0;}let [a,b,c,d,e,f,g,i]=h;for(let j=0;j<64;j++){let t=(i+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+k[j]+w[j])>>>0,u=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;i=g;g=f;f=e;e=(d+t)>>>0;d=c;c=b;b=a;a=(t+u)>>>0;}[a,b,c,d,e,f,g,i].forEach((v,j)=>h[j]=(h[j]+v)>>>0);}
 return h.map(x=>x.toString(16).padStart(8,'0')).join('');
}

function normalize(G){
 const n=G.types.length*4,P=Int32Array.from({length:n},(_,i)=>i),S=new Uint8Array(n);let steps=0;
 function find(x){let r=x,s=0;while(P[r]!==r){s^=S[r];r=P[r];steps++;}return [r,s];}
 function join(a,b,s){let [x,u]=find(a),[y,v]=find(b);if(x===y){if((u^v)!==s)throw Error("signed contradiction");}else{P[Math.max(x,y)]=Math.min(x,y);S[Math.max(x,y)]=u^v^s;}}
 G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0);});G.edges.forEach(([a,b,s])=>join(a,b,s));
 const roots=Array.from({length:n},(_,i)=>find(i));let R=[],seen=new Set(),occ=new Map(),raw=[];
 G.types.forEach((t,i)=>{if(t!=="B")return;let p=roots.slice(4*i,4*i+4),v=[...new Set(p.map(x=>x[0]))].sort((a,b)=>a-b),w=[];for(let x=0;x<2**v.length;x++){let sum=p.reduce((a,[r,s])=>a+(((x>>v.indexOf(r))&1)^s),0);if(sum===2)w.push(x);}let key=v.join(",")+":"+w.join(",");raw.push({v,w,owner:i});if(!seen.has(key)){seen.add(key);R.push({v,w,owner:i});v.forEach(x=>occ.set(x,(occ.get(x)||0)+1));}});
 const carrier=occ.size,pre=R.length;
 // Eliminate private coordinates jointly within each factor. Their chosen local word reconstructs all removed variables.
 R=R.map(F=>{let v=F.v.filter(x=>occ.get(x)>1),w=[...new Set(F.w.map(z=>v.reduce((a,x,j)=>a|(((z>>F.v.indexOf(x))&1)<<j),0)))].sort((a,b)=>a-b);return {v,w,owner:F.owner};});
 return {R,raw,roots,carrier,pre,after:new Set(R.flatMap(f=>f.v)).size,steps};
}

function lift(R){
 let edges=[],emap=new Map();const E=(a,b)=>{let k=a+","+b;if(!emap.has(k)){emap.set(k,edges.length);edges.push([a,b]);}return emap.get(k);};
 const F=R.map(f=>{let ps=[];for(let i=0;i<f.v.length;i++)for(let j=i+1;j<f.v.length;j++)ps.push([i,j]);if(ps.length>3)throw Error("width>3 not supported in pilot");let ids=ps.map(([i,j])=>E(f.v[i],f.v[j]));let words=[...new Set(f.w.map(w=>ps.reduce((a,[i,j],k)=>a|((((w>>i)^(w>>j))&1)<<k),0)))].sort((a,b)=>a-b);for(let w of f.w)if(!f.w.includes(w^((1<<f.v.length)-1)))throw Error("not complement invariant");return {ids,words,owner:f.owner};});
 // fundamental cycle constraints via incidence elimination
 const B=new Map(), cycles=[];let xorOps=0;
 edges.forEach(([a,b],i)=>{let s=(1n<<BigInt(a))^(1n<<BigInt(b)),q=1n<<BigInt(i);while(s){let low=s&-s;if(!B.has(low)){B.set(low,[s,q]);break;}let [u,v]=B.get(low);s^=u;q^=v;xorOps++;}if(!s){let ids=[];for(let j=0;j<edges.length;j++)if((q>>BigInt(j))&1n)ids.push(j);cycles.push(ids);}});
 return {edges,F,cycles,xorOps};
}

function solver(L,mode,guard=null,cap=2000000){
 const F=L.F.map(f=>({...f,words:f.words.slice()})), pset=mode==="hybrid"?[2,3]:mode==="gf2"?[2]:[3],n=L.edges.length;let work=0,rounds=[],fixed=new Map(guard===null?[]:[guard]);
 const mod=(x,p)=>(x%p+p)%p;const add=(r,s,k,p)=>{for(const [j,v] of s){let u=mod((r.get(j)||0)+k*v,p);if(u)r.set(j,u);else r.delete(j);work++;}if(work>cap)throw Error("CAP");};
 function ge(p,rows){const B=new Map();for(let row of rows){let r=new Map(row);while(r.size){let j=Math.min(...r.keys());if(j===n)return {bad:true,B};if(B.has(j)){add(r,B.get(j),-r.get(j),p);}else{let v=r.get(j);if(v!==1)for(let [k,a] of r)r.set(k,mod(a*v,p));B.set(j,r);break;}}}return {bad:false,B};}
 function combos(k,p){let out=[];for(let i=1;i<p**k;i++){let a=[],z=i;for(let j=0;j<k;j++){a.push(z%p);z=Math.floor(z/p);}if(a.find(x=>x)!==1)continue;out.push(a);}return out;}
 const C=new Map();const getC=(k,p)=>{let key=k+":"+p;if(!C.has(key))C.set(key,combos(k,p));return C.get(key);};
 const val=(a,w,p)=>mod(a.reduce((s,c,j)=>s+c*((w>>j)&1),0),p);
 try{for(let iter=0;iter<30;iter++){let removed=0,ranks={};
   for(let p of pset){let rows=[];if(p===2)for(let ids of L.cycles)rows.push(ids.map(i=>[i,1]));for(let [i,v] of fixed)rows.push(v?[[i,1],[n,p-v]]:[[i,1]]);
    for(let f of F){if(!f.words.length)return {status:"UNSAT",rounds,work};for(let a of getC(f.ids.length,p)){let v=val(a,f.words[0],p);work+=f.words.length;if(f.words.every(w=>val(a,w,p)===v)){let r=a.flatMap((c,j)=>c?[[f.ids[j],c]]:[]);if(v)r.push([n,p-v]);rows.push(r);}}}
    let {bad,B}=ge(p,rows);ranks[p]=B.size;if(bad)return {status:"UNSAT",rounds:[...rounds,{ranks,contradiction:p}],work};
    for(let f of F){let old=f.words.length;
      for(let a of getC(f.ids.length,p)){let r=new Map(a.flatMap((c,j)=>c?[[f.ids[j],c]]:[]));while(r.size){let j=Math.min(...r.keys());if(j===n||!B.has(j))break;add(r,B.get(j),-r.get(j),p);}
       if(!r.size||(r.size===1&&r.has(n))){let v=mod(-(r.get(n)||0),p);work+=f.words.length;f.words=f.words.filter(w=>val(a,w,p)===v);}
      }removed+=old-f.words.length;if(!f.words.length)return {status:"UNSAT",rounds:[...rounds,{ranks,removed,owner:f.owner}],work};
    }
   }
   // exact common-coordinate domain intersection and guarded filtering
   let dom=new Uint8Array(n).fill(3);for(let [i,v] of fixed)dom[i]=1<<v;
   for(let f of F)f.ids.forEach((id,j)=>{let mask=0;for(let w of f.words)mask|=1<<((w>>j)&1);dom[id]&=mask;work+=f.words.length;});
   if(dom.includes(0))return {status:"UNSAT",rounds,work};
   for(let f of F){let old=f.words.length;f.words=f.words.filter(w=>f.ids.every((id,j)=>dom[id]&(1<<((w>>j)&1))));removed+=old-f.words.length;work+=old;if(!f.words.length)return {status:"UNSAT",rounds,work};}
   for(let i=0;i<n;i++)if(dom[i]!==3)fixed.set(i,dom[i]===1?0:1);
   rounds.push({ranks,removed,fixed:fixed.size,words:F.reduce((a,f)=>a+f.words.length,0)});if(work>cap)throw Error("CAP");
   if(!removed)return {status:"UNKNOWN",rounds,work,domains:[...fixed]};
 }}catch(e){if(e.message!=="CAP")throw e;return {status:"UNKNOWN_CAP",rounds,work};}
 return {status:"UNKNOWN_CAP",rounds,work};
}
module.exports={sha,normalize,lift,solver};
