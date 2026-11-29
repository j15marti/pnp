function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n"),h=lines.shift().split(" ").map((s,i)=>i>=2?Number(s):s);
 if(h[0]!=="p"||h[1]!=="cnf"||h[2]!==instance.nvars||h[3]!==lines.length)throw Error("header");
 const n=instance.nvars,F=[],parents=[];let next=n;
 const add=(a,id)=>{F.push(a);parents.push(id)};
 lines.forEach((line,i)=>{const a=line.split(/\s+/).map(Number);if(a.pop()!==0||a.some(l=>!Number.isInteger(l)||!l||Math.abs(l)>n))throw Error("bad clause");const id=i+1;if(a.length===0){let v=++next;add([v,v,v],id);add([-v,-v,-v],id)}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);add(a,id)}else{let prev=++next;add([a[0],a[1],prev],id);for(let j=2;j<a.length-2;j++){let t=++next;add([-prev,a[j],t],id);prev=t}add([-prev,a[a.length-2],a[a.length-1]],id)}});
 const types=[],used=[],edges=[],groups=new Map(),reps={},owners=[];
 const V=(t,owner)=>{types.push(t);used.push(0);owners.push(owner);return types.length-1};
 const P=v=>{if(used[v]>=4)throw Error("port overflow");return 4*v+used[v]++};
 const E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E",["wire",a,b]));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B",["clause",parents[i],i,j,k]);for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const [id,O] of groups){if(O.length%2||O.length<2)throw Error("occurrence parity");reps[id]=O[0];if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E",["carrier",id]));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 const seen=new Set(),ports=new Set();for(const [a,b,s] of edges){let u=Math.floor(a/4),v=Math.floor(b/4),key=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(key)||ports.has(a)||ports.has(b)||![0,1].includes(s))throw Error("not simple signed 4-regular");seen.add(key);ports.add(a);ports.add(b)}
 if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 const network={format:"STRICT-EB4-v1",types,edges};
 return {network,source_map:{original_n:n,ternary_clauses:F,original_clause_ids:parents,representative_ports:reps,vertex_provenance:owners}};
}

function sha(s){const K=[],H=[];for(let n=2;K.length<64;n++){let prime=true;for(let d=2;d*d<=n;d++)if(n%d===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(n)%1*2**32)|0);K.push((Math.cbrt(n)%1*2**32)|0)}}const b=Array.from(s,c=>c.charCodeAt(0));let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(len/2**(8*i))&255);const R=(x,n)=>(x>>>n)|(x<<(32-n));for(let o=0;o<b.length;o+=64){let w=[];for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];for(let i=16;i<64;i++){let x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(R(x,7)^R(x,18)^(x>>>3))+w[i-7]+(R(y,17)^R(y,19)^(y>>>10)))|0}let [a,c,d,e,f,g,h,j]=H;for(let i=0;i<64;i++){let t=(j+(R(f,6)^R(f,11)^R(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0,u=((R(a,2)^R(a,13)^R(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,j]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,j].forEach((v,i)=>H[i]=(H[i]+v)|0)}return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("")}
function experiment(net, cap=4096){
 const P=net.types.length*4,par=Array.from({length:P},(_,i)=>i),sg=new Uint8Array(P);let xorOps=0,findOps=0,trans=0, peak=0,occupancyChecks=0;
 function find(i){let s=0;while(par[i]!==i){s^=sg[i];i=par[i];findOps++}return [i,s]}
 function join(a,b,s){let [u,p]=find(a),[v,q]=find(b);if(u===v)return (p^q)===s;par[Math.max(u,v)]=Math.min(u,v);sg[Math.max(u,v)]=p^q^s;return true}
 for(const [a,b,s] of net.edges)if(!join(a,b,s))return {status:"NO",reason:"edge conflict"};
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="E")for(let j=1;j<4;j++)if(!join(4*i,4*i+j,0))return {status:"NO",reason:"E conflict"};
 const ids=new Map(),rows=[],seen=new Map();
 for(let i=0;i<net.types.length;i++)if(net.types[i]==="B"){let a=Array.from({length:4},(_,j)=>find(4*i+j));for(const [r] of a)if(!ids.has(r))ids.set(r,ids.size);a=a.map(([r,s])=>[ids.get(r),s]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]);let k=JSON.stringify(a);if(!seen.has(k)){seen.set(k,rows.length);rows.push({a,owners:[i]})}else rows[seen.get(k)].owners.push(i)}
 const m=rows.length,n=ids.size,Y=2*m,bit=i=>1n<<BigInt(i),hi=x=>x.toString(2).length-1;
 function red(x,B){for(let i=hi(x);i>0;i=hi(x)){if(!B[i])break;x^=B[i];xorOps++}return x}
 function add(x,B){x=red(x,B);if(x===1n)return false;if(x){B[hi(x)]=x}return true}
 function fullred(x,B){for(let i=hi(x);i>0;i--)if(B[i]&&(x&bit(i))){x^=B[i];xorOps++}return x}
 const basis=[],local=[];
 for(let i=0;i<m;i++){let a=rows[i].a.map(([r,s])=>bit(Y+1+r)^BigInt(s));if(!add(a.reduce((p,q)=>p^q,0n),basis))return {status:"NO",reason:"owner parity"};for(let j=0;j<2;j++)if(!add(a[0]^a[j+1]^bit(1+2*i+j),basis))return {status:"NO",reason:"character image"};local.push([1,2,3])}
 const H=[];for(let i=1;i<=Y;i++)if(basis[i])H[i]=basis[i];
 let rounds=0,affineAdmissions=0,change=true;
 while(change){change=false;rounds++;for(let i=0;i<m;i++){let a=fullred(bit(1+2*i),H),b=fullred(bit(2+2*i),H),c=a^b;let old=local[i],s=old.filter(w=>{occupancyChecks++;return [a,b,c].every((r,j)=>r>1n||Number(r)===(j===0?(w&1):j===1?((w>>1)&1):((w&1)^((w>>1)&1))))});if(!s.length)return {status:"NO",reason:"affine occupancy",m,n,rounds,xorOps,occupancyChecks};if(s.length!==old.length){local[i]=s;change=true;for(let k=1;k<=3;k++){let val=w=>((k&1)?(w&1):0)^((k&2)?((w>>1)&1):0);if(s.every(w=>val(w)===val(s[0]))){let r=(k&1?bit(1+2*i):0n)^(k&2?bit(2+2*i):0n)^BigInt(val(s[0]));let z=red(r,H);if(z===1n)return {status:"NO",reason:"closure contradiction"};if(z){add(z,H);affineAdmissions++}}}}}}
 const hrows=H.filter(Boolean),rank=hrows.length,cols=Array(Y).fill(0n);let target=0n;
 for(let j=0;j<rank;j++){let row=hrows[j],z=bit(j+1);if(row&1n)target^=z;for(let k=0;k<Y;k++)if(row&bit(k+1))cols[k]^=z}
 const blocks=local.map((s,i)=>({i,s:s.map(w=>({v:(w&1?cols[2*i]:0n)^(w&2?cols[2*i+1]:0n),w}))}));
 // Every absorbed block has exact affine image, retaining preimage choices for witness reconstruction.
 const A=[],absorbed=[];let pending=blocks,changed=true;
 while(changed){changed=false;let next=[];for(const o of pending){const v=[...new Set(o.s.map(x=>fullred(x.v,A)))];if(v.length===3){next.push(o);continue}if(v.length>2)throw Error("unexpected support");target^=v[0];if(v.length===2)add(v[0]^v[1],A);absorbed.push(o.i);changed=true}pending=next}
 target=fullred(target,A);
 let groups=pending.map(o=>({i:o.i,v:[...new Set(o.s.map(x=>fullred(x.v,A)))]}));
 // Use centered supports: span of differences, not linear span of raw support.
 for(const g of groups){const a=g.v[0];target^=a;g.v=g.v.map(v=>v^a)}
 function trellis(order){let suffix=Array(order.length+1);suffix[order.length]=[];let ranks=Array(order.length+1).fill(0);for(let i=order.length-1;i>=0;i--){let B=suffix[i+1].slice();for(const v of order[i].v)add(v,B);suffix[i]=B;ranks[i]=B.filter(Boolean).length}
 const pre=[];let width=0;for(let i=0;i<order.length;i++){for(const v of order[i].v)add(v,pre);width=Math.max(width,pre.filter(Boolean).length+ranks[i+1]-ranks[0])}
 if(fullred(target,suffix[0]))return {status:"NO",reason:"affine target",width,steps:0,peak:0,transitions:0};
 let S=new Set([0n]),max=1,t=0;for(let i=0;i<order.length;i++){let T=new Set();for(const z of S)for(const v of order[i].v){t++;trans++;let u=z^v;if(!fullred(target^u,suffix[i+1])){T.add(u);if(T.size>cap)return {status:"UNKNOWN",reason:"cap",steps:i+1,peak:T.size,width,transitions:t}}}max=Math.max(max,T.size);peak=Math.max(peak,max);S=T;if(!S.size)return {status:"NO",reason:"empty exact layer",steps:i+1,peak:max,width,transitions:t}}
 return {status:S.has(target)?"FEASIBLE_SYNDROME":"NO",steps:order.length,peak:max,width,transitions:t}}
 let orderOps=0, orderScans=0;
 function greedy(input){
   let rem=input.slice(),out=[],pre=[],even=0n;
   for(const g of input)even|=bit(2*g.i);
   while(rem.length){
     const B=[],prov=[];let seen1=0n,seen2=0n,seen3=0n;
     for(const g of rem)for(let j=1;j<g.v.length;j++){let x=g.v[j],d=bit(2*g.i+j-1);
       while(x&&B[hi(x)]){let k=hi(x);x^=B[k];d^=prov[k];orderOps++}
       if(x){B[hi(x)]=x;prov[hi(x)]=d}
       else{let lo=d&even,up=(d>>1n)&even;seen1|=lo&~up;seen2|=up&~lo;seen3|=lo&up}
     }
     let best=-1,score=Infinity,tie=Infinity;
     for(let i=0;i<rem.length;i++){
       let g=rem[i],mask=bit(2*g.i),count=Number(Boolean(seen1&mask))+Number(Boolean(seen2&mask))+Number(Boolean(seen3&mask)),drop=2-Math.min(2,count);
       let a=fullred(g.v[1],pre),b=fullred(g.v[2],pre),delta=Number(Boolean(a))+Number(Boolean(b&&b!==a));
       let val=delta-drop;orderScans++;
       if(val<score||(val===score&&delta<tie)){best=i;score=val;tie=delta}
     }
     let g=rem.splice(best,1)[0];for(const v of g.v)add(v,pre);out.push(g);
   }
   return out;
 }
 let greedyOrder=greedy(groups);return {m,n,rank,rounds,affineAdmissions,absorbed:absorbed.length,order:greedyOrder.map(x=>x.i),orderOps,orderScans,findOps,xorOps,occupancyChecks,factored:factor(greedyOrder,target,cap)};
 let adaptive=trellis(greedyOrder),first=trellis(groups),reverse=trellis(groups.slice().reverse());
 return {status:adaptive.status==="NO"||first.status==="NO"||reverse.status==="NO"?"NO":adaptive.status==="FEASIBLE_SYNDROME"||first.status==="FEASIBLE_SYNDROME"||reverse.status==="FEASIBLE_SYNDROME"?"FEASIBLE_SYNDROME":"UNKNOWN",m,n,rank,rounds,affineAdmissions,absorbed:absorbed.length,remaining:groups.length,periodRank:A.filter(Boolean).length,first,reverse,adaptive,greedyOrder:greedyOrder.map(x=>x.i),orderOps,orderScans,findOps,xorOps,occupancyChecks,trans,peak}
}
function symbolic(order,target,cap=256) {
 const hi=x=>x.toString(2).length-1;let ops=0,merges=0,attempts=0,peak=1,peakDim=0;
 function reduce(x,B){let z=0n;while(x){let p=hi(x);ops++;if(B[p])x^=B[p];else{let b=1n<<BigInt(p);z^=b;x^=b}}return z}
 function insert(x,B){x=reduce(x,B);if(x)B[hi(x)]=x;return x}
 function canonical(V){let B=[];for(let x of V)insert(x,B);for(let p=0;p<B.length;p++)if(B[p])for(let q=p+1;q<B.length;q++)if(B[q]&&(B[q]&(1n<<BigInt(p)))) {B[q]^=B[p];ops++}return B}
 const key=B=>B.filter(Boolean).map(x=>x.toString(16)).join(',');
 const suffix=[...Array(order.length+1)];suffix[order.length]=[];
 for(let i=order.length-1;i>=0;i--){let B=suffix[i+1].slice();for(let x of order[i].v)insert(x,B);suffix[i]=B}
 let S=[{a:0n,B:[]}],layers=[];
 if(reduce(target,suffix[0]))return {status:'NO',layers,ops};
 for(let i=0;i<order.length;i++){
  let F=suffix[i+1],geometry=new Map(),tables=new Map(),cache=new Map();
  const q=x=>{if(!cache.has(x))cache.set(x,reduce(x,F));return cache.get(x)};
  function geom(B){let k=key(B);if(geometry.has(k))return geometry.get(k);let Q=[],P=[],K=[];
   for(let v of B.filter(Boolean)){let x=q(v),p=v;while(x&&Q[hi(x)]){let j=hi(x);x^=Q[j];p^=P[j];ops++}if(x){Q[hi(x)]=x;P[hi(x)]=p}else K.push(p)}
   let g={Q,P,K:canonical(K)};geometry.set(k,g);return g}
  function put(a,B){a=reduce(a,B);let k=key(B),T=tables.get(k);
    if(!T){T=new Set();tables.set(k,T)}if(T.has(a))return;
    if(T.size){let b=T.values().next().value;T.delete(b);merges++;put(a,canonical([...B.filter(Boolean),a^b]));}
    else T.add(a)
  }
  for(let {a,B} of S){let g=geom(B);for(let v of order[i].v){attempts++;let z=a^v,x=q(z^target),p=0n;
    while(x&&g.Q[hi(x)]){let j=hi(x);x^=g.Q[j];p^=g.P[j];ops++}
    if(!x)put(z^p,g.K)
  }}
  S=[];let mass=0n;for(let [k,T] of tables)if(T.size){let B=[];for(let x of k?k.split(','):[]){let v=BigInt('0x'+x);B[hi(v)]=v}for(let a of T){S.push({a,B});let d=B.filter(Boolean).length;peakDim=Math.max(peakDim,d);mass+=1n<<BigInt(d)}}
  peak=Math.max(peak,S.length);layers.push({cosets:S.length,coverMass:mass.toString(),dim:peakDim});
  if(!S.length)return {status:'NO',steps:i+1,peak,peakDim,attempts,merges,ops,layers};
  if(S.length>cap)return {status:'UNKNOWN',steps:i+1,peak,peakDim,attempts,merges,ops,layers};
 }
 return {status:S.some(({a,B})=>!reduce(a^target,B))?'FEASIBLE_SYNDROME':'NO',steps:order.length,peak,peakDim,attempts,merges,ops,layers}
}

function factor(order,target,cap=256){
 const hi=x=>x.toString(2).length-1,B=[],P=[],cols=[],owner=[],par=order.map((_,i)=>i);let ops=0,unions=0;
 const find=i=>{while(par[i]!==i){i=par[i];ops++}return i};
 const join=(i,j)=>{i=find(i);j=find(j);if(i!==j){par[Math.max(i,j)]=Math.min(i,j);unions++}};
 function indices(p){let a=[];while(p){let j=hi(p);a.push(j);p^=1n<<BigInt(j);ops++}return a}
 for(let i=0;i<order.length;i++)for(let v of order[i].v.slice(1)){if(!v)continue;let j=cols.length;cols.push(v);owner.push(i);let x=v,p=1n<<BigInt(j);
 while(x&&B[hi(x)]){let k=hi(x);x^=B[k];p^=P[k];ops++}
 if(x){B[hi(x)]=x;P[hi(x)]=p}else for(let k of indices(p))join(i,owner[k])
 }
 let x=target,p=0n;while(x&&B[hi(x)]){let k=hi(x);x^=B[k];p^=P[k];ops++}if(x)return {status:'NO',reason:'target outside total span',ops,unions};
 let C=new Map();for(let i=0;i<order.length;i++){let r=find(i);if(!C.has(r))C.set(r,{order:[],target:0n});C.get(r).order.push(order[i])}
 for(let j of indices(p))C.get(find(owner[j])).target^=cols[j];
 let sizes=[...C.values()].map(c=>c.order.length).sort((a,b)=>b-a),results=[],status='FEASIBLE_SYNDROME';
 for(let c of C.values()){let z=symbolic(c.order,c.target,cap);results.push({size:c.order.length,status:z.status,steps:z.steps,peak:z.peak,ops:z.ops,attempts:z.attempts});if(z.status==='NO'){status='NO';break}if(z.status==='UNKNOWN')status='UNKNOWN'}
 return {status,sizes,ops,unions,results}
}
module.exports={compile,sha,experiment,symbolic,factor};
