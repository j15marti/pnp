function refine(y,z){
 const H=y.H, h=H.length, pos=new Map(H.map((x,i)=>[x,i])), forms=z.certificate.rows.map(f=>({v:f.v.map(x=>pos.get(x)),a:f.a.slice(),owners:f.owners})); 
 let ops=0, cap=2000000;const tick=(k=1)=>{ops+=k;if(ops>cap)throw Error("CAP")};
 const parity=x=>{let s=0;while(x){x&=x-1;s^=1}return s};
 const dot=(a,b)=>{let x=a&b,s=0;while(x){x&=x-1n;s^=1}return s};
 const full=(1n<<BigInt(h))-1n;
 function insert(B,v,r){while(v){tick();let i=v.toString(2).length-1;if(B.has(i)){let q=B.get(i);v^=q[0];r^=q[1]}else{B.set(i,[v,r]);return 1}}return r?-1:0}
 function projection(B,v){const e=Array(h),a=Array(h);for(let j=0;j<h;j++){let q=B.get(j);if(!q){e[j]=1n<<BigInt(j);a[j]=0;continue}let u=q[0]^(1n<<BigInt(j)),s=q[1],w=0n;while(u){tick();let k=u.toString(2).length-1;u^=1n<<BigInt(k);w^=e[k];s^=a[k]}e[j]=w;a[j]=s}let anchor=v.reduce((w,j,i)=>w|(a[j]<<i),0), span=new Set([0]);for(let j=0;j<h;j++){let w=v.reduce((w,k,i)=>w|(Number((e[k]>>BigInt(j))&1n)<<i),0);if(!span.has(w))for(let x of [...span]){tick();span.add(x^w)}}return new Set([...span].map(x=>x^anchor))}
 function globalMask(v,m){return v.reduce((s,j,i)=>s|(((m>>i)&1)?1n<<BigInt(j):0n),0n)}
 // Exact Walsh support vs direct translation check, from full local feasible tables.
 let P=new Map(), periods=[],walshChecks=0, directChecks=0;
 for(const f of forms){let size=2**f.v.length, a=new Set(f.a),w=Array.from({length:size},(_,i)=>Number(a.has(i)));
 for(let d=1;d<size;d*=2)for(let i=0;i<size;i+=2*d)for(let j=0;j<d;j++){let x=w[i+j],v=w[i+j+d];w[i+j]=x+v;w[i+j+d]=x-v;walshChecks++}
 let freq=w.flatMap((v,i)=>v&&i?[i]:[]), per=[];
 for(let s=0;s<size;s++){let direct=f.a.every(x=>{directChecks++;return a.has(x^s)}),spectral=freq.every(x=>{tick();return !parity(x&s)});if(direct!==spectral)throw Error("Walsh disagreement");if(direct)per.push(s)}
 for(let m of freq)if(insert(P,globalMask(f.v,m),0)<0)throw Error("period equation");
 periods.push({owners:f.owners,localWidth:f.v.length,periodCount:per.length,frequencies:freq});
 }
 // All global period vectors are nullspace(P); fixing free coordinates to 0 selects one orbit representative.
 let gauges=Array.from({length:h},(_,i)=>i).filter(i=>!P.has(i)); 
 function closure(pins){let B=new Map(),F=forms.map(f=>({...f,a:f.a.slice()})), trace=[],rounds=0;
 for(const i of pins)if(insert(B,1n<<BigInt(i),0)<0)throw Error("gauge");
 for(;;){rounds++;let delta=0,removed=0;for(const f of F){let R=projection(B,f.v),old=f.a;f.a=old.filter(w=>{tick();return R.has(w)});removed+=old.length-f.a.length;if(!f.a.length)return {status:"UNSAT",rounds,rank:B.size,removed,trace,terminal:f.owners};
 let first=f.a[0];for(let m=1;m<2**f.v.length;m++){let r=parity(first&m);if(f.a.every(w=>{tick();return parity(w&m)===r})){let g=globalMask(f.v,m),z=insert(B,g,r);if(z<0)return{status:"UNSAT",rounds,rank:B.size,trace,terminal:f.owners,contradiction:[g.toString(),r]};if(z){delta++;trace.push({owners:f.owners,mask:g.toString(),rhs:r})}}}}
 if(!delta&&!removed)return{status:"UNKNOWN",rounds,rank:B.size,dimension:h-B.size,remainingRows:F.reduce((s,f)=>s+f.a.length,0),trace};
 }}
 let root=closure([]),single=closure(h?[0]:[]),hybrid=closure(gauges);
 return {h,periodRank:h-P.size,gaugeCarrierIds:gauges.map(i=>H[i]),periods,walshChecks,directChecks,ops,cap,root,single,hybrid};
}
module.exports=refine;
