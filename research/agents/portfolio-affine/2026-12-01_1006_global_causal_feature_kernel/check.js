// Node.js: node check.js /path/to/pinned/benchmarks.json
function run(benchmark){
 const bit=i=>1n<<BigInt(i), has=(x,i)=>!!(x&bit(i)), pv=x=>x.toString(2).length-1;
 const assert=(a,m)=>{if(!a)throw Error(m)};
 function ins(B,x,tag=0n){while(x){let i=pv(x);if(!B.has(i)){B.set(i,[x,tag]);return [true,tag]}let [y,t]=B.get(i);x^=y;tag^=t}return [false,tag]}
 function reduce(B,x){let tag=0n;while(x){let i=pv(x);if(!B.has(i))break;let [y,t]=B.get(i);x^=y;tag^=t}return [x,tag]}
 function rank(rows){let b=new Map();for(let x of rows)ins(b,x);return b.size}
 function qval(P,x){let v=P.c;for(let i=0;i<P.n;i++)if(has(x,i))v^=P.l[i];for(let [i,j,a] of P.e)if(has(x,i)&&has(x,j))v^=a;return v}
 function polarColumns(P){let c=Array(P.n).fill(0n);for(let [i,j,a] of P.e){c[i]^=a<<BigInt(j*P.m);c[j]^=a<<BigInt(i*P.m)}return c}
 function xorDirs(d,x){let v=0n;for(let i=0;i<d.length;i++)if(has(x,i))v^=d[i];return v}
 function normal(P){
   let n=P.n,c=polarColumns(P),B=new Map(),dirs=Array.from({length:n},(_,i)=>bit(i)),non=[],rad=[];
   for(let i=n-1;i>=0;i--){let [yes,t]=ins(B,c[i],bit(i));if(yes)non.push(i);else{dirs[i]=t;rad.push(i)}}
   non.reverse();rad.reverse();
   // dependent radical columns are absorbed into later independent radical coordinates.
   let L=new Map(),lin=[],drop=[];
   for(let i of rad.slice().reverse()){let [yes,t]=ins(L,qval(P,dirs[i])^P.c,bit(i));if(yes)lin.push(i);else{dirs[i]=xorDirs(dirs,t);drop.push(i)}}
   lin.reverse();
   return {dirs,non,lin,drop,L};
 }
 function kernel(P,Q){
   let {dirs,non,lin,drop,L}=normal(P),t=non.length,H=1+t+t*(t-1)/2;
   let samples=[qval(P,0n)],singles=non.map(i=>qval(P,dirs[i]));
   for(let a of singles)samples.push(a^samples[0]);
   for(let i=0;i<t;i++)for(let j=i+1;j<t;j++)samples.push(qval(P,dirs[non[i]]^dirs[non[j]])^singles[i]^singles[j]^samples[0]);
   let R=Array(P.m).fill(0n),F=new Map(lin.map(i=>[i,0n]));
   // Complete residual reduction, not just stop at highest missing pivot.
   for(let a=0;a<H;a++){let v=samples[a],tag=0n;for(let p of [...L.keys()].sort((a,b)=>b-a))if(has(v,p)){let [x,b]=L.get(p);v^=x;tag^=b}
     for(let j=0;j<P.m;j++)if(has(v,j))R[j]|=bit(a);
     for(let j of lin)if(has(tag,j))F.set(j,F.get(j)|bit(a));
   }
   let obs=new Map(),rb=new Map();ins(obs,1n);for(let r of R)ins(rb,r);
   let keep=[],extra=[],falseA=false,nonindex=new Map(non.map((v,i)=>[v,i]));
   for(let i=0;i<P.n;i++){
     if(nonindex.has(i)){let j=nonindex.get(i);ins(obs,bit(j+1));keep.push(i)}
     else if(F.has(i)){let [yes]=ins(obs,F.get(i));if(yes)keep.push(i);else{extra.push(i);if(Q[i]==="A")falseA=true}}
   }
   function feature(w){let x=1n;for(let i=0;i<t;i++)if(has(w,i))x|=bit(i+1);let a=t+1;for(let i=0;i<t;i++)for(let j=i+1;j<t;j++,a++)if(has(w,i)&&has(w,j))x|=bit(a);return x}
   const parity=x=>{let c=0;while(x){x&=x-1n;c^=1}return c};
   function evalMatrix(x){if(falseA)return false;let w=0n;for(let j=0;j<keep.length;j++)if(nonindex.has(keep[j])&&has(x,j))w|=bit(nonindex.get(keep[j]));let f=feature(w);for(let [r] of rb.values())if(parity(r&f))return false;for(let j=0;j<keep.length;j++)if(F.has(keep[j])&&parity(F.get(keep[j])&f)!==+has(x,j))return false;return true}
   return {t,H,lin:lin.length,drop:drop.length,extra:extra.length,falseA,keep,owners:keep.map(i=>Q[i]),evalMatrix,residual:rb.size,dirs,non,linear:lin,F,R};
 }
 function truth(q,evalf,i=0,x=0n){if(i===q.length)return evalf(x);let a=truth(q,evalf,i+1,x);return q[i]==="E"?a||truth(q,evalf,i+1,x|bit(i)):a&&truth(q,evalf,i+1,x|bit(i))}
 function count(n,evalf){let c=0n;for(let x=0n;x<bit(n);x++)if(evalf(x))c++;return c}
 let seed=20261201;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 function sparse(n,m){return {n,m,c:0n,l:Array(n).fill(0n),e:[]}}
 function addprod(P,a,b,v){for(let i=0;i<P.n;i++)if(has(a,i)){if(has(b,i))P.l[i]^=v;for(let j=0;j<P.n;j++)if(j!==i&&has(b,j))P.e.push([Math.min(i,j),Math.max(i,j),v])}}
 let results={random:0,counts:0,rankchecks:0,pointChecks:0,strictBlock:0,extraDeleted:0,falseUniversal:0,prisms:[],growing:[]};
 for(let z=0;z<1800;z++){
   let n=2+rnd(8),m=1+rnd(5),P=sparse(n,m);P.c=BigInt(rnd(2**m));P.l=P.l.map(()=>BigInt(rnd(2**m)));
   let h=1+rnd(4),forms=Array.from({length:h},()=>BigInt(rnd(2**n)));
   for(let j=0;j<h;j++)for(let k=j+1;k<h;k++)if(rnd(2))addprod(P,forms[j],forms[k],BigInt(rnd(2**m)));
   let owners=Array.from({length:n},()=>rnd(2)?"E":"A"),K=kernel(P,owners),v=truth(owners,x=>qval(P,x)===0n);
   assert(v===truth(K.owners,K.evalMatrix),"truth "+z);results.random++;
   let E=kernel(P,Array(n).fill("E"));assert(count(n,x=>qval(P,x)===0n)===(count(E.keep.length,E.evalMatrix)<<BigInt(E.drop)),"count "+z);results.counts++;
   assert(K.t===rank(polarColumns(P)),"rank");assert(K.keep.length<=K.t+K.H-1,"size");results.rankchecks++;
   let bsum=0,cols=polarColumns(P);for(let i=0;i<n;){let j=i+1;while(j<n&&owners[j]===owners[i])j++;bsum+=rank(cols.slice(i,j));i=j}if(bsum>K.t)results.strictBlock++;
   results.extraDeleted+=K.extra;results.falseUniversal+=+K.falseA;
   for(let x=0n;x<bit(n);x++){let y=xorDirs(K.dirs,x);let expected=qval(P,y); // dropped radical directions are periods; compare after clearing all drops
     let xd=x;for(let i=0;i<n;i++)if(!K.non.includes(i)&&!K.linear.includes(i))xd&=~bit(i);
     assert(expected===qval(P,xorDirs(K.dirs,xd)),"period");results.pointChecks++}
 }
 // Growing public product and many distinct equation coordinates; all pure outputs repeat four feature functions.
 for(let m of [4,16,64,256,1024]){
   let P=sparse(m+2,m),Q=Array(m+2).fill("E");Q[0]="A";
   for(let i=0;i<m;i++){let v=bit(i);P.l[i+2]^=v;if(i%4===0)P.e.push([0,1,v]);if(i%4===1)P.l[0]^=v;if(i%4===2)P.l[1]^=v;if(i%4===3)P.c^=v}
   let K=kernel(P,Q);assert(truth(K.owners,K.evalMatrix),"growing true");
   // Universal choice at a redundant private coordinate forces a false equality.
   let Qbad=Q.slice();Qbad[m+1]="A";let J=kernel(P,Qbad);assert(!truth(J.owners,J.evalMatrix),"growing false");
   results.growing.push({n:m+2,t:K.t,linear:K.lin,retained:K.keep.length,removed:K.extra,universalRejection:J.falseA});
 }
 // Native monotone cyclic-prism incidence controls from CARN-1; parity=1, pair product=0.
 for(let sizes of [[4],[6],[6,6],[6,4]]){let cs=[],off=0,offs=[];for(let n of sizes){offs.push(off);for(let j=0;j<n;j++)cs.push([off+(j+n-1)%n,off+j,off+(j+1)%n]);off+=n}for(let i=0;i<sizes.length-1;i++){let a=offs[i],b=offs[i+1],x=cs[a+1],y=cs[b+sizes[i+1]-1];x[x.indexOf(a)]=b;y[y.indexOf(b)]=a}
   let P=sparse(off,2*cs.length);for(let i=0;i<cs.length;i++){let [a,b,c]=cs[i];P.c^=bit(2*i);for(let j of [a,b,c])P.l[j]^=bit(2*i);P.e.push([a,b,bit(2*i+1)])}
   let K=kernel(P,Array(off).fill("E")),c=count(off,x=>cs.every(a=>a.filter(i=>has(x,i)).length===1)),d=count(K.keep.length,K.evalMatrix)<<BigInt(K.drop);assert(c===d,"prism");results.prisms.push({n:off,count:String(c),t:K.t,retained:K.keep.length});
 }
 let cs=benchmark.dimacs.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1)),visits=0;
 function dpll(cs){visits++;while(true){if(cs.some(c=>!c.length))return false;if(!cs.length)return true;let u=cs.find(c=>c.length===1);if(!u)break;cs=cs.filter(c=>!c.includes(u[0])).map(c=>c.filter(l=>l!==-u[0]))}let freq=new Map();for(let c of cs)for(let l of c)freq.set(Math.abs(l),(freq.get(Math.abs(l))||0)+1);let v=[...freq].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0];return dpll(cs.concat([[v]]))||dpll(cs.concat([[-v]]))}
 assert(!dpll(cs),"RANDOM40");let hash=2166136261;for(let c of benchmark.dimacs)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;assert(hash.toString(16)===benchmark.checksum_fnv1a32&&8*benchmark.dimacs.length===benchmark.encoded_bits_ascii,"corpus");
 // Faithful quadratic gate adapter: u=falsity(l1)*falsity(l2), u*falsity(l3)=0.
 let P=sparse(40+cs.length,2*cs.length);function lit(l){return [Math.abs(l)-1,l>0?1:0]}for(let i=0;i<cs.length;i++){let [a,b,c]=cs[i].map(lit),u=40+i,v=bit(2*i),w=bit(2*i+1);P.l[u]^=v;P.e.push([a[0],b[0],v],[u,c[0],w]);if(a[1])P.l[b[0]]^=v;if(b[1])P.l[a[0]]^=v;if(a[1]&&b[1])P.c^=v;if(c[1])P.l[u]^=w}
 let t=rank(polarColumns(P));results.random40={bits:8*benchmark.dimacs.length,hash:hash.toString(16),visits,n:P.n,globalRank:t,fullEnumeration:false};
 return results;
}
const corpus=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(run(corpus.instances.find(x=>x.id==='RANDOM-3CNF-40')),null,2));
