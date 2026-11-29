function verify(net,order,cap=4096){
 const P=net.types.length*4,adj=Array.from({length:P},()=>[]),phase=new Int8Array(P).fill(-1),root=new Int32Array(P).fill(-1);
 let edgeVisits=0,xors=0,checks=0,trans=0,max=1;
 function link(a,b,s){adj[a].push([b,s]);adj[b].push([a,s])}
 for(const [a,b,s] of net.edges)link(a,b,s);
 for(let v=0;v<net.types.length;v++)if(net.types[v]==="E")for(let j=1;j<4;j++)link(4*v,4*v+j,0);
 for(let a=0;a<P;a++)if(phase[a]<0){phase[a]=0;root[a]=a;const q=[a];for(let i=0;i<q.length;i++){let v=q[i];for(const [w,s] of adj[v]){edgeVisits++;let x=phase[v]^s;if(phase[w]===-1){phase[w]=x;root[w]=a;q.push(w)}else if(phase[w]!==x)return {status:"NO",reason:"parity conflict"}}}}
 const ids=new Map(),seen=new Map(),rows=[];
 for(let v=0;v<net.types.length;v++)if(net.types[v]==="B"){
   let a=Array.from({length:4},(_,j)=>[root[4*v+j],phase[4*v+j]]);
   for(const [r] of a)if(!ids.has(r))ids.set(r,ids.size);
   a=a.map(([r,s])=>[ids.get(r),s]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let k=JSON.stringify(a);
   if(seen.has(k))rows[seen.get(k)].owners.push(v);else{seen.set(k,rows.length);rows.push({a,owners:[v]})}
 }
 if(order.length!==rows.length||new Set(order).size!==order.length||order.some(i=>i<0||i>=rows.length))throw Error("order is not exhaustive");
 const n=ids.size,m=rows.length,bit=i=>1n<<BigInt(i),lo=x=>(x&-x).toString(2).length-1,eq=[];
 for(let i=0;i<m;i++){let a=rows[i].a,par=0n,rhs=0;for(const [v,s] of a){par^=bit(v);rhs^=s}eq.push([par,rhs]);for(let j=1;j<=2;j++)eq.push([bit(a[0][0])^bit(a[j][0])^bit(n+2*i+j-1),a[0][1]^a[j][1]])}
 // Lowest-pivot elimination, with RHS separate; distinct from producer's augmented high-pivot chart.
 const B=[];for(let [x,b] of eq){while(x&&B[lo(x)]){let r=B[lo(x)];x^=r[0];b^=r[1];xors++}if(!x){if(b)return {status:"NO",reason:"inconsistent image"};continue}B[lo(x)]=[x,b]}
 const H=B.slice(n).filter(Boolean),cols=Array(2*m).fill(0n);let target=0n;
 for(let i=0;i<H.length;i++){let [x,b]=H[i];if(b)target^=bit(i);for(let j=0;j<2*m;j++)if(x&bit(n+j))cols[j]^=bit(i)}
 // No affine block absorption. Raw owner support is {01,10,11}. Build suffix bases using lowest pivot.
 const groups=order.map(i=>{let a=cols[2*i],b=cols[2*i+1];return [a,b,a^b]});
 const suffix=Array(m+1);suffix[m]=[];
 function rem(x,B){while(x&&B[lo(x)]){x^=B[lo(x)];xors++}return x}
 for(let i=m-1;i>=0;i--){let B=suffix[i+1].slice();for(const v of groups[i]){let x=rem(v,B);if(x)B[lo(x)]=x}suffix[i]=B}
 let S=new Map([[0n,0n]]);const layers=[];
 for(let i=0;i<m;i++){let T=new Map();for(const [z,w] of S)for(let j=0;j<groups[i].length;j++){let v=groups[i][j];trans++;let u=z^v;checks++;if(!rem(target^u,suffix[i+1])&&!T.has(u))T.set(u,w|(BigInt(j+1)<<BigInt(2*order[i])));if(T.size>cap)return {status:"UNKNOWN",steps:i+1,peak:T.size,trans,xors,edgeVisits,checks}}
 max=Math.max(max,T.size);layers.push(T.size);S=T;if(!S.size)return {status:"NO",reason:"empty independently reconstructed layer",steps:i+1,peak:max,trans,xors,edgeVisits,checks,layers,ownerOrder:order.map(i=>rows[i].owners),n,m,rank:H.length};
 }
 if(!S.has(target))return {status:"NO",steps:m,peak:max,trans,xors,edgeVisits,checks,layers};
 let assignment=S.get(target)<<BigInt(n);
 function parity(x){let a=0;while(x){a^=1;x&=x-1n}return a}
 for(let i=n-1;i>=0;i--)if(B[i]){let [a,b]=B[i];if(parity(a&assignment)!==b)assignment|=bit(i)}
 if(eq.some(([a,b])=>parity(a&assignment)!==b))throw Error("backsubstitution failed");
 const ports=Array.from({length:P},(_,i)=>phase[i]^(ids.has(root[i])?Number(Boolean(assignment&bit(ids.get(root[i])))):0));
 if(net.edges.some(([a,b,s])=>(ports[a]^ports[b])!==s))throw Error("edge witness failed");
 for(let i=0;i<net.types.length;i++){let a=ports.slice(4*i,4*i+4);if(net.types[i]==="E"?!a.every(x=>x===a[0]):a.reduce((x,y)=>x+y,0)!==2)throw Error("owner witness failed")}
 let hex="";for(let i=0;i<ports.length;i+=4)hex+=(ports[i]+2*ports[i+1]+4*ports[i+2]+8*ports[i+3]).toString(16);
 return {status:"SAT",steps:m,peak:max,trans,xors,edgeVisits,checks,layers,witnessHex:hex,portCount:P};
}
module.exports={verify};
