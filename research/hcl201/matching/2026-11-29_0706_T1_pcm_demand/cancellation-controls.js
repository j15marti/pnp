const {normalize,sha256}=require('./demand.js');
function cancel(rows){let total=0;let out=rows.map(r=>{let c=new Map();for(let [x,s] of r.lits){if(!c.has(x))c.set(x,[0,0]);c.get(x)[s]++}let d=2,lits=[];for(let [x,[a,b]] of c){let k=Math.min(a,b);d-=k;total+=k;for(let j=0;j<a-k;j++)lits.push([x,0]);for(let j=0;j<b-k;j++)lits.push([x,1])}return {d,lits,owners:r.owners}});let occ=new Map();for(let r of out)for(let [x] of r.lits)occ.set(x,(occ.get(x)||0)+1);return {rows:out,total,high:[...occ].filter(([x,n])=>n>2).length}}

function affine(rows){let basis=new Map(),xor=0,contrad=false;for(let r of rows){let z=0n,b=2%2;for(let [x,s] of r.lits){z^=1n<<BigInt(x);b^=s}while(z){let p=z.toString(2).length-1;if(!basis.has(p)){basis.set(p,[z,b]);break}let [w,c]=basis.get(p);z^=w;b^=c;xor++}if(!z&&b)contrad=true}let arr=[...basis].sort((a,b)=>a[0]-b[0]);for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++)if((arr[j][1][0]>>BigInt(arr[i][0]))&1n){arr[j][1][0]^=arr[i][1][0];arr[j][1][1]^=arr[i][1][1];xor++}return {rank:arr.length,contrad,units:arr.filter(x=>(x[1][0]&(x[1][0]-1n))===0n).map(([p,[z,b]])=>[p,b]),xor}}

function build(m,odd){
 const types=[],used=[],edges=[],groups=new Map(),V=t=>{types.push(t);used.push(0);return types.length-1},P=v=>4*v+used[v]++,E=(a,b,s=0)=>edges.push([a,b,s]);
 function wire(a,b,s){let v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]))}
 function row(lits){for(let j=0;j<2;j++){let v=V("B");for(let [x,s] of lits){if(!groups.has(x))groups.set(x,[]);groups.get(x).push([P(v),s])}}}
 for(let i=0;i<m;i++){row([[i,0],[i,1],[m+i,0],[2*m+i,0]]);row([[i,0],[i,1],[2*m+i,0],[m+(i+1)%m,Number(odd&&i===m-1)]])}
 for(let O of groups.values()){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}let a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(let v of a)while(used[v]<4){let [p,s]=O[k++];wire(P(v),p,s)}}
 let seen=new Set(),ports=new Set();for(let [a,b] of edges){let u=a>>2,v=b>>2,k=Math.min(u,v)+":"+Math.max(u,v);if(u===v||seen.has(k)||ports.has(a)||ports.has(b))throw Error("simple");seen.add(k);ports.add(a);ports.add(b)}if(used.some(x=>x!==4)||ports.size!==4*types.length)throw Error("degree");
 return {format:"STRICT-EB4-v1",types,edges}
}

function cycleControl(m,odd){
 let G=build(m,odd),a=normalize(G),r=cancel(a.rows),raw=new Map();for(let s of a.rows)for(let [v] of s.lits)raw.set(v,(raw.get(v)||0)+1);let high=[...raw].filter(([v,n])=>n>2).length,adj=new Map(),visits=0;
 for(let row of r.rows){if(row.lits.length!==2||row.d!==1)throw Error("row");let [[u,s],[v,t]]=row.lits,b=1^s^t;for(let [x,y] of [[u,v],[v,u]]){if(!adj.has(x))adj.set(x,[]);adj.get(x).push([y,b,row.owners[0]])}}
 let x=new Map(),contr=null;for(let i of adj.keys())if(!x.has(i)){x.set(i,0);let q=[i];for(let j=0;j<q.length;j++)for(let [v,b,owner] of adj.get(q[j])){visits++;let t=x.get(q[j])^b;if(!x.has(v)){x.set(v,t);q.push(v)}else if(x.get(v)!==t)contr={owner,u:q[j],v,b}}}
 let physical=0;if(!contr){let y=Array.from(a.comp,(v,i)=>(x.get(v)||0)^a.sg[i]);for(let v=0;v<G.types.length;v++){physical++;let q=y.slice(4*v,4*v+4);if(G.types[v]==="E"? !q.every(z=>z===q[0]):q.reduce((a,b)=>a+b,0)!==2)throw Error("lift")}for(let [u,v,s] of G.edges){physical++;if((y[u]^y[v])!==s)throw Error("edge")}}if(Boolean(contr)!==odd)throw Error("label");
 return {m,odd,N:8*(JSON.stringify(G).length+1),h:sha256(JSON.stringify(G)+"\n"),high,canceledPairs:r.total,highAfter:r.high,normalizationScans:a.scans,parityVisits:visits,physicalChecks:physical,contr,witness:contr?null:[...x]}
}

function feedback(instance){
 let cls=instance.dimacs.trim().split("\n").slice(1).map(s=>s.split(" ").map(Number).slice(0,-1)),n=instance.nvars;
 let tables=cls.map(cl=>({allTrue:cl.filter(l=>l>0).length,allFalse:cl.filter(l=>l<0).length,positive:cl.filter(l=>l>0),negative:cl.filter(l=>l<0)})),arms=[];
 for(let start of [0,1])for(let mode of ["plain","table","mod3"]){let x=Array(n+1).fill(start),ops=0,moves=[];
 function score(v){let bad=0,res=0;for(let cl of cls){let k=0,sum=0;for(let l of cl){ops++;let b=x[Math.abs(l)]^(Math.abs(l)===v?1:0),s=(b===Number(l>0))?(l>0?1:-1):0;k+=s*s;sum+=s}if(!k)bad++;else if((sum%3+3)%3===0)res++}return [bad,res]}
 let cur=score(0);for(let iter=0;iter<=cls.length;iter++){let cand=[];for(let v=1;v<=n;v++){let t=score(v);if(t[0]<cur[0])cand.push([v,t])}if(!cand.length)break;cand.sort((a,b)=>a[1][0]-b[1][0]||(mode==="mod3"?a[1][1]-b[1][1]:0)||a[0]-b[0]);let [v,t]=cand[0];x[v]^=1;cur=t;moves.push(v)}arms.push({start,mode,bad:cur[0],res:cur[1],moves,ops})}
 return {tableRows:tables.length,tableHash:sha256(JSON.stringify(tables)),arms}
}
module.exports={cancel,affine,build,cycleControl,feedback};
