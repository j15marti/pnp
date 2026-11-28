function incremental(z){
 const n=z.V.length,bit=(w,i)=>(w>>i)&1,range=n=>Array.from({length:n},(_,i)=>i),at=new Map(z.V.map((v,i)=>[v,i])),cap=5000000,clock={score:0,scan:0,graph:0,verify:0,rank:0},all=()=>Object.values(clock).reduce((s,v)=>s+v,0);
 let total=0;function tick(k){if(total>=cap)throw Error("cap");clock[k]++;total++}
 const F=z.regional.map(f=>{let B=f.B.filter(v=>v!==z.gauge),v=B.map(x=>at.get(x)),C=range(2**B.length).map(w=>f.C[f.B.reduce((s,x,i)=>s|((x===z.gauge?0:bit(w,B.indexOf(x)))<<i),0)]);return{v,C,a:C.flatMap((c,w)=>c===0?[w]:[])}}),degree=range(n).map(i=>F.filter(f=>f.v.includes(i)).length);
 let scores=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let overlap=F.filter(f=>f.v.includes(i)&&f.v.includes(j)),m=[0,0,0,0];for(let f of overlap){let q=[Infinity,Infinity,Infinity,Infinity];for(let w=0;w<f.C.length;w++){tick("score");let s=bit(w,f.v.indexOf(i))+2*bit(w,f.v.indexOf(j));q[s]=Math.min(q[s],f.C[w])}for(let s=0;s<4;s++)m[s]+=q[s]}for(let w=0;w<4;w++)scores.push({i,j,w,e:m[w],overlap:overlap.length,degree:degree[i]+degree[j],gram:Math.abs(z.gram[i][j])})}
 function closure(fs,pins,rev=false){let d=Array(n).fill(3);for(let [v,b]of pins)d[v]&=1<<b;while(true){let ch=false;for(let f of rev?fs.slice().reverse():fs){let m=f.v.map(()=>0),c=0;for(let w of f.a){tick(rev?"verify":"scan");if(f.v.every((v,i)=>d[v]&(1<<bit(w,i)))){c++;for(let i=0;i<f.v.length;i++)m[i]|=1<<bit(w,i)}}if(!c)return true;for(let i=0;i<f.v.length;i++){let v=f.v[i],s=d[v]&m[i];if(!s)return true;if(s!==d[v]){ch=true;d[v]=s}}}if(!ch)return false}}
 function arm(name,order){
 const start=total,old={...clock},fs=F.slice(),R=range(2*n).map(i=>1n<<BigInt(i)),learn=[];let probes=0,status="UNKNOWN",terminal=null,rank=null,why=null;
 function add(a,b){let q=R[b];for(let i=0;i<2*n;i++){tick("graph");if(R[i]&(1n<<BigInt(a)))R[i]|=q}}
 function snapshot(M,fs){let B=new Map(),E=[];function ins(x,b,e){while(x){tick("rank");let k=x&-x;if(!B.has(k)){B.set(k,[x,b]);E.push(e);return}let q=B.get(k);x^=q[0];b^=q[1]}if(b)throw Error("rank inconsistent")}
 const reach=(a,b)=>!!(M[a]&(1n<<BigInt(b)));for(let i=0;i<n;i++){for(let b=0;b<2;b++)if(reach(2*i+(b^1),2*i+b)){if(!closure(fs,[[i,b^1]],true))throw Error("unit");ins(1n<<BigInt(i),b,[z.V[i],null,b])}for(let j=i+1;j<n;j++)for(let b=0;b<2;b++){tick("rank");if(reach(2*i,2*j+b)&&reach(2*j+b,2*i)){for(let k of [0,1])if(!closure(fs,[[i,k],[j,k^b^1]],true))throw Error("alias");ins((1n<<BigInt(i))|(1n<<BigInt(j)),b,[z.V[i],z.V[j],b])}}}return{rank:B.size,projectedDimension:n-B.size,eq:E}}
 try{for(let s of order){if(probes>=220||total-start>=850000){why="arm cap";break}probes++;let pins=[[s.i,bit(s.w,0)],[s.j,bit(s.w,1)]];if(!closure(fs,pins))continue;if(!closure(fs,pins,true))throw Error("bad probe");let prev=R.slice(),f={v:[s.i,s.j],a:range(4).filter(w=>w!==s.w)};learn.push({pins:pins.map(([v,b])=>[z.V[v],b]),v:f.v,a:f.a,e:s.e});fs.push(f);let a=2*s.i+bit(s.w,0),b=2*s.j+bit(s.w,1);add(a,b^1);add(b,a^1);let v=-1;for(let i=0;i<n;i++){tick("graph");if((R[2*i]&(1n<<BigInt(2*i+1)))&&(R[2*i+1]&(1n<<BigInt(2*i)))){v=i;break}}if(v>=0){if(!closure(fs,[[v,0]],true)||!closure(fs,[[v,1]],true))throw Error("terminal check");rank=snapshot(prev,fs.slice(0,-1));status="UNSAT";terminal={originalCarrier:z.V[v],bothPinsRefuted:true};break}}
 if(!rank)rank=snapshot(R,fs);
 }catch(e){why=String(e);status="UNKNOWN"}
 return{name,probes,admissions:learn.length,learn,status,terminal,rank,why,events:total-start,counters:Object.fromEntries(Object.entries(clock).map(([k,v])=>[k,v-old[k]]))}
 }
 const tail=(a,b)=>a.i-b.i||a.j-b.j||a.w-b.w;
 let source=arm("source",scores),degreeArm=arm("degree",scores.slice().sort((a,b)=>b.degree-a.degree||tail(a,b))),spectral=arm("gram",scores.slice().sort((a,b)=>(b.degree+b.gram)-(a.degree+a.gram)||b.overlap-a.overlap||tail(a,b))),energy=arm("energy",scores.slice().sort((a,b)=>Number(b.e>0)-Number(a.e>0)||(b.degree+b.gram)-(a.degree+a.gram)||b.overlap-a.overlap||tail(a,b)));
 return{source,degreeArm,spectral,energy,clock,total,cap}
}
if(typeof module!=="undefined")module.exports={incremental};
