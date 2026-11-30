// Node.js, no dependencies. Oracle calls simulated against exhaustive projected sets, not a SAT solver.
function run(){
 const assert=(a,b)=>{if(!a)throw Error(b)};
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 function strict(F,n){let p=Array(n).fill(0),q=p.slice(),keys=new Set();for(const c of F){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join(",");assert(!keys.has(k),"duplicate");keys.add(k);for(const l of c)(l>0?p:q)[Math.abs(l)-1]++}assert(p.every((v,i)=>v===2&&q[i]===2)&&F.length*3===n*4,"balance")}
 const energy=(F,x)=>F.reduce((s,c)=>s+Number(!c.some(l=>((x>>>(Math.abs(l)-1))&1)===Number(l>0))),0);
 function ring(g){let F=[];for(let i=0;i<g;i++){for(let a=0;a<3;a++){let j=3*((i+1)%g);F.push([3*i+a+1,-(j+(a+1)%3+1),-(j+(a+2)%3+1)])}F.push([3*i+1,3*i+2,3*i+3])}return F}
 function ringCount(g){let states=[1,2,3,4,5,6];const valid=(a,b)=>[0,1,2].every(i=>!(a&(1<<i))||!!(b&(7^(1<<i))));let M=states.map(a=>states.map(b=>BigInt(valid(a,b))));let P=states.map((a,i)=>states.map((b,j)=>BigInt(i===j)));for(let t=0;t<g;t++)P=P.map(row=>M[0].map((_,j)=>row.reduce((v,x,k)=>v+x*M[k][j],0n)));return 1n+P.reduce((v,r,i)=>v+r[i],0n)}
 function graph(F,n){let adj=Array(n).fill(0);for(let c of F){let ids=c.map(l=>Math.abs(l)-1);for(let i of ids)for(let j of ids)if(i!==j)adj[i]|=1<<j;}return adj}
 const bitIndex=x=>31-Math.clz32(x);
 function neigh(s,adj){let t=s,v=0;while(t){let b=t&-t;t^=b;v|=adj[bitIndex(b)]}return v}
 function comps(s,adj){let out=[];while(s){let c=s&-s;while(true){let d=c|(neigh(c,adj)&s);if(d===c)break;c=d;}out.push(c);s^=c;}return out}
 function smallSupports(adj,allowed,L){let all=new Set(),front=[];for(let i=0;i<adj.length;i++)if(allowed&(1<<i)){all.add(1<<i);front.push(1<<i)}for(let j=1;j<L;j++){let next=[];for(let s of front){let b=neigh(s,adj)&allowed&~s;while(b){let v=b&-b;b^=v;let t=s|v;if(!all.has(t)){all.add(t);next.push(t)}}}front=next}return all}
 let stats={referenceWords:0,anchors:0,fullComponentChecks:0,smallSupportChecks:0,packChecks:0,graphChecks:0,collisionQueries:0,pairQueries:0,collisionSaturation:0,oracleCompleted:0,dfsNodes:0,discrepancies:0};
 function count(P,adj,K){let q=0;function go(start,blocked){if(++q>=K)return;for(let i=start;i<P.length;i++)if(!(P[i]&blocked)){go(i+1,blocked|P[i]|neigh(P[i],adj));if(q>=K)return}}go(0,0);stats.dfsNodes+=q;return q}
 function oracle(P,n,adj,K){stats.collisionQueries++;if(!P.length)return 1;let work=[{P,mask:0,bits:0}],done=[];while(work.length){if(work.length+done.length>=K-1){stats.collisionSaturation++;return K}let a=work.pop();stats.collisionQueries++;if(a.P.length===1){done.push(a);continue}let lo=0,hi=n;while(hi-lo>1){let mid=(lo+hi)>>1,mask=((1<<mid)-1)^((1<<lo)-1);stats.collisionQueries++;let val=a.P[0]&mask;if(a.P.some(x=>(x&mask)!==val))hi=mid;else lo=mid}let bit=1<<lo,zero=a.P.filter(x=>!(x&bit)),one=a.P.filter(x=>x&bit);assert(zero.length&&one.length,"collision split");work.push({P:zero,mask:a.mask|bit,bits:a.bits},{P:one,mask:a.mask|bit,bits:a.bits|bit})}
 let edges=Array.from({length:done.length},()=>new Set());for(let i=0;i<done.length;i++)for(let j=0;j<i;j++){stats.pairQueries++;let a=done[i].P[0],b=done[j].P[0];if(a&(b|neigh(b,adj))){edges[i].add(j);edges[j].add(i)}}let q=0;function go(i,chosen){if(++q>=K)return;for(let j=i;j<done.length;j++)if(chosen.every(t=>!edges[j].has(t))){go(j+1,chosen.concat(j));if(q>=K)return}}go(0,[]);stats.oracleCompleted++;return q}
 const packet=(p,a,b,c)=>[[p[0],-a,b],[p[1],-b,c],[p[2],a,-c],[a,b,c],[-a,-b,-c]];
 let U=[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]].flatMap((p,i)=>packet(p,4+3*i,5+3*i,6+3*i));let V=U.map(c=>c.slice());V[0][0]=-1;V[10][0]=1;
 let seed=71;const rnd=k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%k};function random(n){let F=[],keys=new Set();for(let s of [1,-1])for(let j=0;j<2;j++){let ok=false;for(let t=0;t<2000&&!ok;t++){let p=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){let z=rnd(i+1);[p[i],p[z]]=[p[z],p[i]]}let rows=[];for(let i=0;i<n;i+=3)rows.push(p.slice(i,i+3).map(x=>s*x).sort((a,b)=>a-b));if(rows.some(c=>keys.has(c.join(","))))continue;for(let c of rows){F.push(c);keys.add(c.join(","))}ok=true}assert(ok,"generator retry")}return F}
 let inputs=[{id:"BKS-NO",F:U,n:15},{id:"BKS-YES",F:V,n:15}];for(let n of [6,9,12])for(let i=0;i<4;i++)inputs.push({id:`mono-${n}-${i}`,F:random(n),n});for(let g of [2,3,4,5])inputs.push({id:`ring-${g}`,F:ring(g),n:3*g});
 let rows=[];
 for(let {id,F,n} of inputs){strict(F,n);let adj=graph(F,n),max=(1<<n)-1;let E=Array.from({length:max+1},(_,x)=>energy(F,x));stats.referenceWords+=E.length;let out=[];
 for(let r=0;r<=2;r++){let pins=(1<<r)-1,allowed=max^pins;for(let b=0;b<=pins;b++){let min=Infinity,sol=[];for(let x=0;x<=max;x++)if((x&pins)===b){if(E[x]<min){min=E[x];sol=[]}if(E[x]===min)sol.push(x)}for(let a of [...new Set([sol[0],sol[sol.length-1]])]){stats.anchors++;let P=[];for(let x of sol){let d=a^x;if(d&&comps(d,adj).length===1)P.push(d)}let PS=new Set(P);for(let x of sol){let cs=comps(a^x,adj);for(let c of cs){assert(PS.has(c),"min component");stats.fullComponentChecks++}assert(2**cs.length<=sol.length,"component multiplicity")}
 let local=[...smallSupports(adj,allowed,3)];stats.smallSupportChecks+=local.length;let L=local.filter(d=>E[a^d]===min);assert(L.length===P.filter(x=>pop(x)<=3).length,"short acquisition");let localRef=sol.filter(x=>comps(x^a,adj).every(c=>pop(c)<=3)).length;assert(count(L,adj,10000)===localRef,"local exact count");let blocked=0,q=0;for(let s of L)if(!(s&blocked)){blocked|=s|neigh(s,adj);q++}assert(L.every(s=>!!(s&blocked))&&2**q<=sol.length&&pop(blocked)<=27*q,"pack");stats.packChecks++;
 for(let K of [2,8,32,128]){assert(count(P,adj,K)===Math.min(K,sol.length),"global independent count");stats.graphChecks++;assert(oracle(P,n,adj,K)===Math.min(K,sol.length),"projected oracle")}
 if(r===0&&b===0&&a===sol[0])out.push({min,Z:sol.length,M:P.length,shortM:L.length,shortZ:localRef});
 }}}
 if(id.startsWith("ring")){let g=n/3;assert(BigInt(out[0].Z)===ringCount(g),"ring trace");let a=max,min=E[a],P=[];for(let x=0;x<=max;x++)if(x!==a&&E[x]===min){let d=x^a;assert(pop(d)>=g&&comps(d,adj).length===1,"ring global motion");P.push(d)}}
 rows.push({id,n,...out[0]})}
 let growing=[];for(let g of [8,16,32,64,128]){let F=ring(g),n=3*g;strict(F,n);let dim=`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");growing.push({g,n,N:dim.length*8,Z:ringCount(g).toString(),minNonzeroFlipLower:g})}
 return {stats,rows,growing};
}
console.log(JSON.stringify(run(),null,2));
