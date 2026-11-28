
function spectralJoin(R){
 let T=R.cache.results,V=sort(T.flatMap(t=>t.B)),ix=new Map(V.map((v,i)=>[v,i])),n=V.length,A=Array.from({length:n},()=>new Map()),deg=Array(n).fill(0),setup=0;
 for(let t of T)for(let v of t.B)for(let u of t.B)if(v!==u){let i=ix.get(v),j=ix.get(u);A[i].set(j,(A[i].get(j)||0)+1);deg[i]++;setup++}
 let max=Math.max(1,...deg),z=V.map((_,i)=>BigInt(2*i-n+1)),ops=0;
 for(let k=0;k<12;k++)z=z.map((v,i)=>{let a=BigInt(2*max-deg[i])*v;for(let [j,w] of A[i]){a+=BigInt(w)*z[j];ops++}return a});
 let order=V.slice().sort((a,b)=>{let x=z[ix.get(a)],y=z[ix.get(b)];return x<y?-1:x>y?1:a-b}),hybrid=V.slice().sort((a,b)=>deg[ix.get(b)]-deg[ix.get(a)]||order.indexOf(a)-order.indexOf(b));
 function search(O){let W={nodes:0,words:0,checks:0,pins:0},cap=5000000,start=Date.now();
 function closure(p,count){let a=new Map(p);for(;;){let change=false;for(let t of T){let w=t.W.filter(w=>{count.words++;for(let j=0;j<t.B.length;j++){count.checks++;if(a.has(t.B[j])&&a.get(t.B[j])!==(w>>j&1))return false}return true});if(!w.length)return {bad:true,a};for(let j=0;j<t.B.length;j++){let v=t.B[j];if(!a.has(v)&&w.every(x=>(x>>j&1)===(w[0]>>j&1))){a.set(v,w[0]>>j&1);count.pins++;change=true}}}if(!change)return {bad:false,a}}}
 function go(p){if(++W.nodes>100000||W.words>cap)return {s:"UNKNOWN"};let q=closure(p,W);if(q.bad)return {s:"NO",tree:0};let v=O.find(x=>!q.a.has(x));if(v===undefined)return {s:"YES",a:[...q.a]};let l=go([...q.a,[v,0]]);if(l.s!=="NO")return l;let r=go([...q.a,[v,1]]);return r.s==="NO"?{s:"NO",tree:[v,l.tree,r.tree]}:r}
 let d=go([]),verify={nodes:0,words:0,checks:0,pins:0};function ck(t,p){verify.nodes++;let q=closure(p,verify);if(t===0){if(!q.bad)throw Error("bad leaf");return}if(q.bad||q.a.has(t[0]))throw Error("bad branch");ck(t[1],[...q.a,[t[0],0]]);ck(t[2],[...q.a,[t[0],1]])}if(d.s==="NO")ck(d.tree,[]);return {status:d.s,tree:d.tree,W,verify,ms:Date.now()-start}}
 return {n,setup,ops,integerBits:Math.max(...z.map(v=>v.toString(2).length)),order,hybrid,arms:[["natural",V],["spectral",order],["hybrid",hybrid]].map(([name,o])=>({name,...search(o)}))}
}

// Load after pinned base check.js; call spectralJoin(parsed root certificate).
