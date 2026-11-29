const base=require('./dual-context.js');
function selective(z,cap=6000000){
 const V=z.V,n=V.length,at=new Map(V.map((x,i)=>[x,i])),F=z.F.map(f=>({v:f.v.map(x=>at.get(x)),a:f.a.slice()})),M=new Map,ad=[],events={},trace=[],ledger={};let work=0,epoch=0,terminal=null,cur=0,seed=0;
 const count=(k,x=1)=>{work+=x;events[k]=(events[k]||0)+x;if(work>cap)throw Error("cap")};
 const bits=(w,j)=>(w>>>j)&1;
 function factors(){return F.concat([...M].map(([k,m])=>({v:k.split(",").map(Number),a:[0,1,2,3].filter(w=>(m>>>w)&1)})))}
 function scalar(fs,pins,rev=false){let d=new Uint8Array(n).fill(3);for(let [i,b] of pins)d[i]&=1<<b;let rounds=0;for(;;){rounds++;let changed=false;for(let ii=0;ii<fs.length;ii++){let f=fs[rev?fs.length-1-ii:ii],s=new Uint8Array(f.v.length),ok=0;for(let w of f.a){count(rev?"scalar_replay_rows":"scalar_rows");let yes=true;for(let j=0;j<f.v.length;j++){count("scalar_literal_checks");if(!(d[f.v[j]]&(1<<bits(w,j)))){yes=false;break}}if(yes){ok++;for(let j=0;j<f.v.length;j++){s[j]|=1<<bits(w,j);count("scalar_support")}}}if(!ok)return{bad:true,d,rounds};for(let j=0;j<f.v.length;j++){let i=f.v[j],v=d[i]&s[j];if(v!==d[i]){d[i]=v;changed=true}}}if(!changed)return{bad:false,d,rounds}}}
 function packed(fs,contexts){let q=contexts.length,U=q===32?0xffffffff:((2**q-1)>>>0),D=Array.from({length:n},()=>[U,U]);for(let c=0;c<q;c++)for(let [i,b] of contexts[c])D[i][1-b]=(D[i][1-b]&~(1<<c))>>>0;let live=U,rounds=0;for(;;){rounds++;let changed=false;for(let f of fs){let s=f.v.map(()=>[0,0]),ok=0;for(let w of f.a){let mask=live;for(let j=0;j<f.v.length;j++){mask&=D[f.v[j]][bits(w,j)];count("packed_and");if(!mask)break}if(mask){ok|=mask;for(let j=0;j<f.v.length;j++){s[j][bits(w,j)]|=mask;count("packed_or")}}}let u=(live&ok)>>>0;count("packed_live");if(u!==live){live=u;changed=true}if(!live)return{live,D,rounds};for(let j=0;j<f.v.length;j++)for(let b=0;b<2;b++){let i=f.v[j],old=D[i][b],v=(old&s[j][b]&live)>>>0;count("packed_update",2);if(v!==old){D[i][b]=v;changed=true}}}if(!changed)return{live,D,rounds}}}
 // A/E: exact affine and binary closure on current fused masks.
 function affine(fs){let base=new Map;for(let f of fs){if(!f.a.length)return{bad:true,rank:base.size};let a=f.a[0];for(let k=1;k<2**f.v.length;k++){let par=w=>{let t=w&k,b=0;while(t){t&=t-1;b^=1}return b},b=par(a);let yes=true;for(let w of f.a){count("affine_row");if(par(w)!==b){yes=false;break}}if(!yes)continue;let x=0n;for(let j=0;j<f.v.length;j++)if(bits(k,j))x|=1n<<BigInt(f.v[j]);while(x){count("affine_xor");let p=x&-x;if(!base.has(p)){base.set(p,[x,b]);break}let [r,s]=base.get(p);x^=r;b^=s}if(!x&&b)return{bad:true,rank:base.size}}}return{bad:false,rank:base.size}}
 function scc(){let a=Array.from({length:2*n},()=>[]);for(let [i,b,j,c] of ad){a[2*i+b].push(2*j+1-c);a[2*j+c].push(2*i+1-b)}let R=a.map((_,i)=>{let q=[i],s=new Set(q);for(let k=0;k<q.length;k++)for(let v of a[q[k]]){count("graph_arc");if(!s.has(v)){s.add(v);q.push(v)}}return s});return R.some((r,i)=>r.has(i^1)&&R[i^1].has(i))}
 // D: actual fixed-chart connected component count, scoped local enumeration if component <= 8.
 function components(fs){let p=Array.from({length:n},(_,i)=>i),find=x=>{while(p[x]!==x){count("component_hop");x=p[x]}return x};for(let f of fs)for(let x of f.v){count("component_join");p[find(x)]=find(f.v[0])}let s=new Map;for(let i=0;i<n;i++){let r=find(i);if(!s.has(r))s.set(r,[]);s.get(r).push(i)}return [...s.values()]}
 function smallTerminal(fs,cs){if(cs.some(c=>c.length>8))return null;let a=[];for(let c of cs){let q=fs.filter(f=>f.v.length&&c.includes(f.v[0])),hit=false;for(let w=0;w<2**c.length;w++){let yes=true;for(let f of q){count("component_exact");let t=f.v.reduce((r,v,j)=>r|(bits(w,c.indexOf(v))<<j),0);if(!f.a.includes(t)){yes=false;break}}if(yes){c.forEach((x,j)=>a.push([V[x],bits(w,j)]));hit=true;break}}if(!hit)return{status:"UNSAT",component:c.map(i=>V[i])}}return{status:"SAT",assignment:a}}
 let pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)pairs.push([i,b,j,c]);
 // Signed-incidence Gram is computed before probing by the normalizer; use integer scores only.
 pairs.sort((a,b)=>Math.abs(z.gram[b[0]][b[2]])-Math.abs(z.gram[a[0]][a[2]])||a[0]-b[0]||a[2]-b[2]||a[1]-b[1]||a[3]-b[3]);
 let result="UNKNOWN",scalarMatched=0,packedBatches=0,dead=0,rank=0,rootForced=0;
 try{while(cur<pairs.length&&epoch<80){epoch++;let fs=factors(); // A
 let root=scalar(fs,[]);rootForced=[...root.d].filter(d=>d!==3).length;if(root.bad){if(!scalar(fs,[],true).bad)throw Error("root replay");terminal={method:"root fused GAC"};result="UNSAT";break}
 // E and A
 let af=affine(fs);rank=af.rank;if(af.bad||scc()){terminal={method:af.bad?"affine":"SCC"};result="UNSAT";break}
 // D
 let cs=components(fs),small=smallTerminal(fs,cs);if(small){terminal=small;result=small.status;break}
 // C: choose next source-driven perturbation block, skipping already admitted words.
 let block=[];while(cur<pairs.length&&block.length<32){let p=pairs[cur++],k=p[0]+","+p[2];count("candidate");if(((M.get(k)??15)>>(p[1]+2*p[3]))&1)block.push(p)}
 if(!block.length)break;
 let contexts=block.map(([i,b,j,c])=>[[i,b],[j,c]]);
 // G: evaluate the entire hypothesis block by dual support bitplanes.
 let pack=packed(fs,contexts);packedBatches++;
 // B: check every surviving domain and failed context against independent scalar reverse order.
 let failed=[];for(let k=0;k<block.length;k++){let survive=(pack.live>>>k)&1;if(survive)continue;let check=scalar(fs,contexts[k],true);if(check.bad===!!survive)throw Error("bad bitplane");if(survive)for(let i=0;i<n;i++){count("domain_compare");let m=((pack.D[i][0]>>>k)&1)|(((pack.D[i][1]>>>k)&1)<<1);if(m!==check.d[i])throw Error("domain mismatch")}else failed.push(block[k]);scalarMatched++}
 dead+=failed.length;
 // F: failed GAC context certifies no zero-energy extension; H: admit and wake all lanes.
 for(let p of failed){let [i,b,j,c]=p,k=i+","+j,m=M.get(k)??15;M.set(k,m&~(1<<(b+2*c)));ad.push(p);count("admission");}
 trace.push({epoch,contexts:block.length,failed:failed.length,admissions:ad.length,rank,rootForced,components:cs.map(c=>c.length),rounds:pack.rounds,work});
 if(failed.length){cur=0;seed++}
 }}catch(e){if(String(e)!=="Error: cap")throw e;terminal={method:"cap"}}
 return{status:result,terminal,cap,work,events,epoch,packedBatches,scalarMatched,dead,rank,rootForced,restarts:seed,admissions:ad.map(([i,b,j,c])=>[[V[i],b],[V[j],c]]),trace};
}
function scalarBaseline(z,cap=6000000){
 const V=z.V,n=V.length,at=new Map(V.map((x,i)=>[x,i])),F=z.F.map(f=>({v:f.v.map(x=>at.get(x)),a:f.a.slice()})),M=new Map,ad=[],events={},trace=[],ledger={};let work=0,epoch=0,terminal=null,cur=0,seed=0;
 const count=(k,x=1)=>{work+=x;events[k]=(events[k]||0)+x;if(work>cap)throw Error("cap")};
 const bits=(w,j)=>(w>>>j)&1;
 function factors(){return F.concat([...M].map(([k,m])=>({v:k.split(",").map(Number),a:[0,1,2,3].filter(w=>(m>>>w)&1)})))}
 function scalar(fs,pins,rev=false){let d=new Uint8Array(n).fill(3);for(let [i,b] of pins)d[i]&=1<<b;let rounds=0;for(;;){rounds++;let changed=false;for(let ii=0;ii<fs.length;ii++){let f=fs[rev?fs.length-1-ii:ii],s=new Uint8Array(f.v.length),ok=0;for(let w of f.a){count(rev?"scalar_replay_rows":"scalar_rows");let yes=true;for(let j=0;j<f.v.length;j++){count("scalar_literal_checks");if(!(d[f.v[j]]&(1<<bits(w,j)))){yes=false;break}}if(yes){ok++;for(let j=0;j<f.v.length;j++){s[j]|=1<<bits(w,j);count("scalar_support")}}}if(!ok)return{bad:true,d,rounds};for(let j=0;j<f.v.length;j++){let i=f.v[j],v=d[i]&s[j];if(v!==d[i]){d[i]=v;changed=true}}}if(!changed)return{bad:false,d,rounds}}}
 function packed(fs,contexts){let q=contexts.length,U=q===32?0xffffffff:((2**q-1)>>>0),D=Array.from({length:n},()=>[U,U]);for(let c=0;c<q;c++)for(let [i,b] of contexts[c])D[i][1-b]=(D[i][1-b]&~(1<<c))>>>0;let live=U,rounds=0;for(;;){rounds++;let changed=false;for(let f of fs){let s=f.v.map(()=>[0,0]),ok=0;for(let w of f.a){let mask=live;for(let j=0;j<f.v.length;j++){mask&=D[f.v[j]][bits(w,j)];count("packed_and");if(!mask)break}if(mask){ok|=mask;for(let j=0;j<f.v.length;j++){s[j][bits(w,j)]|=mask;count("packed_or")}}}let u=(live&ok)>>>0;count("packed_live");if(u!==live){live=u;changed=true}if(!live)return{live,D,rounds};for(let j=0;j<f.v.length;j++)for(let b=0;b<2;b++){let i=f.v[j],old=D[i][b],v=(old&s[j][b]&live)>>>0;count("packed_update",2);if(v!==old){D[i][b]=v;changed=true}}}if(!changed)return{live,D,rounds}}}
 // A/E: exact affine and binary closure on current fused masks.
 function affine(fs){let base=new Map;for(let f of fs){if(!f.a.length)return{bad:true,rank:base.size};let a=f.a[0];for(let k=1;k<2**f.v.length;k++){let par=w=>{let t=w&k,b=0;while(t){t&=t-1;b^=1}return b},b=par(a);let yes=true;for(let w of f.a){count("affine_row");if(par(w)!==b){yes=false;break}}if(!yes)continue;let x=0n;for(let j=0;j<f.v.length;j++)if(bits(k,j))x|=1n<<BigInt(f.v[j]);while(x){count("affine_xor");let p=x&-x;if(!base.has(p)){base.set(p,[x,b]);break}let [r,s]=base.get(p);x^=r;b^=s}if(!x&&b)return{bad:true,rank:base.size}}}return{bad:false,rank:base.size}}
 function scc(){let a=Array.from({length:2*n},()=>[]);for(let [i,b,j,c] of ad){a[2*i+b].push(2*j+1-c);a[2*j+c].push(2*i+1-b)}let R=a.map((_,i)=>{let q=[i],s=new Set(q);for(let k=0;k<q.length;k++)for(let v of a[q[k]]){count("graph_arc");if(!s.has(v)){s.add(v);q.push(v)}}return s});return R.some((r,i)=>r.has(i^1)&&R[i^1].has(i))}
 // D: actual fixed-chart connected component count, scoped local enumeration if component <= 8.
 function components(fs){let p=Array.from({length:n},(_,i)=>i),find=x=>{while(p[x]!==x){count("component_hop");x=p[x]}return x};for(let f of fs)for(let x of f.v){count("component_join");p[find(x)]=find(f.v[0])}let s=new Map;for(let i=0;i<n;i++){let r=find(i);if(!s.has(r))s.set(r,[]);s.get(r).push(i)}return [...s.values()]}
 function smallTerminal(fs,cs){if(cs.some(c=>c.length>8))return null;let a=[];for(let c of cs){let q=fs.filter(f=>f.v.length&&c.includes(f.v[0])),hit=false;for(let w=0;w<2**c.length;w++){let yes=true;for(let f of q){count("component_exact");let t=f.v.reduce((r,v,j)=>r|(bits(w,c.indexOf(v))<<j),0);if(!f.a.includes(t)){yes=false;break}}if(yes){c.forEach((x,j)=>a.push([V[x],bits(w,j)]));hit=true;break}}if(!hit)return{status:"UNSAT",component:c.map(i=>V[i])}}return{status:"SAT",assignment:a}}
 let pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)pairs.push([i,b,j,c]);
 // Signed-incidence Gram is computed before probing by the normalizer; use integer scores only.
 pairs.sort((a,b)=>Math.abs(z.gram[b[0]][b[2]])-Math.abs(z.gram[a[0]][a[2]])||a[0]-b[0]||a[2]-b[2]||a[1]-b[1]||a[3]-b[3]);
 let result="UNKNOWN",scalarMatched=0,packedBatches=0,dead=0,rank=0,rootForced=0;
 try{while(cur<pairs.length&&epoch<80){epoch++;let fs=factors(); // A
 let root=scalar(fs,[]);rootForced=[...root.d].filter(d=>d!==3).length;if(root.bad){if(!scalar(fs,[],true).bad)throw Error("root replay");terminal={method:"root fused GAC"};result="UNSAT";break}
 // E and A
 let af=affine(fs);rank=af.rank;if(af.bad||scc()){terminal={method:af.bad?"affine":"SCC"};result="UNSAT";break}
 // D
 let cs=components(fs),small=smallTerminal(fs,cs);if(small){terminal=small;result=small.status;break}
 // C: choose next source-driven perturbation block, skipping already admitted words.
 let block=[];while(cur<pairs.length&&block.length<32){let p=pairs[cur++],k=p[0]+","+p[2];count("candidate");if(((M.get(k)??15)>>(p[1]+2*p[3]))&1)block.push(p)}
 if(!block.length)break;
 let contexts=block.map(([i,b,j,c])=>[[i,b],[j,c]]);
 // G: evaluate the entire hypothesis block by dual support bitplanes.
 let live=0;for(let k=0;k<contexts.length;k++){if(!scalar(fs,contexts[k]).bad)live|=1<<k;}let pack={live:live>>>0,rounds:null};packedBatches++;
 // B: check every surviving domain and failed context against independent scalar reverse order.
 let failed=[];for(let k=0;k<block.length;k++){let survive=(pack.live>>>k)&1;if(survive)continue;let check=scalar(fs,contexts[k],true);if(check.bad===!!survive)throw Error("bad bitplane");if(survive)for(let i=0;i<n;i++){count("domain_compare");let m=((pack.D[i][0]>>>k)&1)|(((pack.D[i][1]>>>k)&1)<<1);if(m!==check.d[i])throw Error("domain mismatch")}else failed.push(block[k]);scalarMatched++}
 dead+=failed.length;
 // F: failed GAC context certifies no zero-energy extension; H: admit and wake all lanes.
 for(let p of failed){let [i,b,j,c]=p,k=i+","+j,m=M.get(k)??15;M.set(k,m&~(1<<(b+2*c)));ad.push(p);count("admission");}
 trace.push({epoch,contexts:block.length,failed:failed.length,admissions:ad.length,rank,rootForced,components:cs.map(c=>c.length),rounds:pack.rounds,work});
 if(failed.length){cur=0;seed++}
 }}catch(e){if(String(e)!=="Error: cap")throw e;terminal={method:"cap"}}
 return{status:result,terminal,cap,work,events,epoch,packedBatches,scalarMatched,dead,rank,rootForced,restarts:seed,admissions:ad.map(([i,b,j,c])=>[[V[i],b],[V[j],c]]),trace};
}
module.exports={...base,selective,scalarBaseline};
