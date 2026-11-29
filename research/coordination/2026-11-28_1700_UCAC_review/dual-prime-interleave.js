/* Independent pilot. Reproduction: read pinned source files named in report. */
function engine(input,n,cap=1000000,mode="hybrid"){
 const start=Date.now(), F=input.map(c=>[...new Set(c)]).filter(c=>!c.some(l=>c.includes(-l))), key=c=>c.slice().sort((a,b)=>a-b).join(","),keys=new Set(F.map(key)),base=F.length,log=[],W={parse:input.reduce((s,c)=>s+c.length,0),discover:0,check:0,share:0},lanes=Array.from({length:8},()=>({steps:0,admitted:0,work:0})),bit=Array.from({length:n+1},(_,i)=>i?1n<<BigInt(i-1):0n),masks=F.map(enc);let witness=null;
 const total=()=>Object.values(W).reduce((a,b)=>a+b,0),tick=(k,d=1)=>{W[k]+=d;if(total()>cap)throw Error("CAP")};
 function enc(c){let t=0n,f=0n;for(let l of c)if(l>0)t|=bit[l];else f|=bit[-l];return[t,f]}
 function up(pins,rev=false){let T=0n,U=0n;for(let l of pins){tick("discover");if(l>0)T|=bit[l];else U|=bit[-l]}if(T&U)return null;for(;;){let old=T|U;for(let j=0;j<masks.length;j++){tick("discover");let [t,f]=masks[rev?masks.length-j-1:j];if((t&T)||(f&U))continue;let a=(t|f)&~(T|U);if(!a)return null;if(!(a&(a-1n))){if(t&a)T|=a;else U|=a}}if(old===(T|U))return[T,U]}}
 function replay(c){let a=new Int8Array(n+1);for(let l of c){tick("check");a[Math.abs(l)]=l>0?-1:1}let changed=true;while(changed){changed=false;for(let i=F.length-1;i>=0;i--){let k=0,last=0,sat=false;for(let l of F[i]){tick("check");let x=a[Math.abs(l)]*(l>0?1:-1);if(x===1){sat=true;break}if(!x){k++;last=l}}if(sat)continue;if(!k)return true;if(k===1){a[Math.abs(last)]=last>0?1:-1;changed=true}}}return false}
 function admit(c,lane){tick("share",c.length+1);c=[...new Set(c)].sort((a,b)=>a-b);if(c.some(l=>c.includes(-l))||keys.has(key(c))||!replay(c))return false;keys.add(key(c));F.push(c);masks.push(enc(c));log.push({lane:"ABCDEFGH"[lane],clause:c});lanes[lane].admitted++;return true}
 const freq=Array(n+1).fill(0);for(let c of F)for(let l of c)freq[Math.abs(l)]++;const order=Array.from({length:n},(_,i)=>i+1).sort((a,b)=>freq[b]-freq[a]||a-b),ls=order.flatMap(v=>[v,-v]),idx=Array(8).fill(0);let phase=Array(n+1).fill(0),best=null,moves=0;
 function energy(a){let score=0;for(let c of F.slice(0,base)){let sat=false;for(let l of c){tick("discover");if(a[Math.abs(l)]===Number(l>0))sat=true}if(!sat)score++}return score}
 let status="UNKNOWN",rootForced=0;try{let z=up([]);if(!z){if(admit([],0))status="UNSAT"}else{rootForced=order.filter(l=>Boolean((z[0]|z[1])&bit[l])).length;for(let i=1;i<=n;i++)if(z[0]&bit[i])phase[i]=1;}
 for(let round=0;status==="UNKNOWN"&&round<Math.max(16,4*n*n);round++){for(let lane=0;lane<8;lane++){if(mode==="baseline"&&lane!==1)continue;let before=total(),j=idx[lane]++,r=null,c=null,progress=false;lanes[lane].steps++;
 if(lane===0||lane===7){let l=ls[(lane===7?j*7+1:j)%ls.length];r=up([l],lane===7);if(!r)c=[-l];else{let other=ls.find(q=>Math.abs(q)!==Math.abs(l)&&((q>0?r[0]:r[1])&bit[Math.abs(q)])&&!keys.has(key([-l,q])));if(other!==undefined)c=[-l,other]}}
 if(lane===1){let a=ls[Math.floor(j/ls.length)%ls.length],b=ls[j%ls.length];if(Math.abs(a)!==Math.abs(b)&&!up([a,b]))c=[-a,-b]}
 if(lane===2){let row=F[j%F.length];if(row.length>1){let omit=Math.floor(j/F.length)%row.length;let q=row.filter((_,i)=>i!==omit);if(!up(q.map(l=>-l)))c=q}}
 if(lane===3){let a=ls[j%ls.length],v=order[(Math.floor(j/ls.length)+1)%n];if(Math.abs(a)!==v&&!up([a,v])&&!up([a,-v])){progress=admit([-a,-v],lane)||progress;progress=admit([-a,v],lane)||progress;c=[-a]}}
 if(lane===4){let a=F[j%F.length],b=F[(Math.floor(j/F.length)+j*7+1)%F.length],l=a.find(q=>b.includes(-q));tick("discover",a.length+b.length);if(l!==undefined)c=[...a.filter(q=>q!==l),...b.filter(q=>q!==-l)]}
 if(lane===5){if(best===null)best=energy(phase);let v=order[j%n],q=phase.slice();q[v]^=1;let e=energy(q);if(e<best){phase=q;best=e;moves++}if(best===0){witness=phase.slice(1);status="SAT";break}}
 if(lane===6){let row=F[j%F.length],q=row.map(l=>-l);if(q.length){q.push(ls[(j*13+3)%ls.length]);if(!q.some(l=>q.includes(-l))&&!up(q)){for(let k=q.length-1;k>=0;k--){let w=q.filter((_,i)=>i!==k);if(!up(w))q=w}c=q.map(l=>-l)}}}
 if(c)progress=admit(c,lane)||progress;lanes[lane].work+=total()-before;if(progress){let r=up([]);if(!r){if(admit([],lane))status="UNSAT";break}if((r[0]|r[1])===((1n<<BigInt(n))-1n)){witness=Array.from({length:n},(_,i)=>Number(Boolean(r[0]&bit[i+1])));status="SAT";break}}
 }} }catch(e){if(e.message!=="CAP")throw e}
 if(status==="SAT"&&!input.every(c=>c.some(l=>witness[Math.abs(l)-1]===Number(l>0))))throw Error("bad witness");
 return{status,n,base,rootForced,mode,W,cap,log,lanes,moves,best,witness,elapsed_ms:Date.now()-start,maxClause:Math.max(0,...log.map(x=>x.clause.length)),memoryProxy:{clauseLiterals:F.reduce((s,c)=>s+c.length,0),maskBits:2*n*masks.length}};
}
module.exports=engine;
