'use strict';
function check(){
 let seed=123456789;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const assert=(v,m)=>{if(!v)throw Error(m)};
 const bit=(a,i)=>(a>>i)&1;
 const cost=(edges,a)=>edges.reduce((z,[u,v,w,p])=>z+w*((bit(a,u)^bit(a,v))!==p),0);
 const capCut=(n,edges,d,S)=>edges.reduce((z,[u,v,w,p])=>z+(bit(S,u)!==bit(S,v)?w*(p?-1:1):0),0)-d.reduce((z,w,i)=>z+w*bit(S,i),0);
 function flow(n,edges,d){let src=n,N=n+1,C=Array.from({length:N},()=>Array(N).fill(0)),D=d.reduce((a,b)=>a+b,0);
 for(let [u,v,w,p] of edges){assert(!p,"positive flow only");C[u][v]+=w;C[v][u]+=w}
 for(let i=1;i<n;i++)C[src][i]+=d[i];
 let val=0;while(true){let pred=Array(N).fill(-1),Q=[src];pred[src]=src;for(let k=0;k<Q.length;k++)for(let v=0;v<N;v++)if(pred[v]<0&&C[Q[k]][v]>0){pred[v]=Q[k];Q.push(v)}if(pred[0]<0)break;
 let a=Infinity;for(let v=0;v!==src;v=pred[v])a=Math.min(a,C[pred[v]][v]);for(let v=0;v!==src;v=pred[v]){C[pred[v]][v]-=a;C[v][pred[v]]+=a}val+=a}
 return val===D}
 let fixtures=0,cuts=0,contexts=0,admitted=0,hard=0,energyChecks=0,odd=0,routeChecks=0,nativeChecks=0;
 for(let trial=0;trial<220;trial++){let n=2+rnd(5),E=[],d=[0];for(let i=1;i<n;i++)d.push(rnd(3));for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(3))E.push([i,j,1+rnd(4),0]);
 let ok=true;for(let S=0;S<(1<<n);S+=2){cuts++;if(capCut(n,E,d,S)<0)ok=false}assert(flow(n,E,d)===ok,"root flow cut equivalence");
 let robust=true;for(let b=0;b<(1<<(n-1));b++){let base=0;for(let i=1;i<n;i++)base+=d[i]*bit(b,i-1);let best=Infinity;for(let S=0;S<(1<<n);S+=2){let v=cost(E,S);for(let i=1;i<n;i++)v+=d[i]*(bit(S,i)^bit(b,i-1));best=Math.min(best,v)}contexts++;if(best<base)robust=false}
 assert(robust===ok,"independent boundary iff");fixtures++;admitted+=ok;
 }
 // odd spindle: positive K2,3, negative leaf triangle plus hub pair
 let O=[];for(let i=0;i<2;i++)for(let j=2;j<5;j++)O.push([i,j,1,0]);O.push([0,1,1,1],[2,3,1,1],[2,4,1,1],[3,4,1,1]);
 for(let S=0;S<32;S++){assert(capCut(5,O,[0,0,0,0,0],S)>=0,"odd spindle cuts");odd++}
 // MaxCut threshold reduction: exact parity costs modulo constant.
 for(let mask=0;mask<64;mask++){let n=4,E=[],id=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(bit(mask,id++))E.push([i,j]);let M=E.length+1,Cmax=0;for(let a=0;a<16;a++)Cmax=Math.max(Cmax,E.reduce((s,[i,j])=>s+(bit(a,i)^bit(a,j)),0));
 for(let K=0;K<=E.length;K++){let G=E.map(([i,j])=>[i+1,j+1,2,1]);let z=n+1;for(let i=1;i<=n;i++)G.push([0,i,M,0],[i,z,M,0]);let w=2*K-M*n;if(w)G.push([0,z,Math.abs(w),w<0?1:0]);let base=cost(G,0),best=base;
 for(let a=0;a<16;a++)for(let b=0;b<2;b++){let s=(a<<1)|(b<<z);let mc=E.reduce((v,[i,j])=>v+(bit(a,i)^bit(a,j)),0);let ones=0;for(let i=0;i<n;i++)ones+=bit(a,i);let e=2*(K*b-mc+M*ones*(1-b));let v=cost(G,s);assert(v-base===e,"QUBO parity expansion");best=Math.min(best,v);energyChecks++}assert((best===base)===(Cmax<=K),"template hardness");hard++}}
 // scaling routed triangles, private boundary demands, explicit capacities.
 for(let m of [1,2,4,8,32,128]){let cap=new Map(),used=new Map();let key=(a,b)=>a<b?a+":"+b:b+":"+a;function add(a,b,w){cap.set(key(a,b),w)}function route(P,w){for(let i=1;i<P.length;i++){let k=key(P[i-1],P[i]);used.set(k,(used.get(k)||0)+w)}}
 for(let i=0;i<m;i++){let r=3*i+1,a=r+1,b=r+2;add(0,r,2);add(r,a,3);add(r,b,3);route([a,r,b],1);route([a,r,0],1)}
 for(let [k,v] of used){assert(v<=cap.get(k),"route capacity");routeChecks++}
 // independent local energy check for all local configurations and external bit, with root fixed 0
 for(let x=0;x<8;x++)for(let ext=0;ext<2;ext++){let r=bit(x,0),a=bit(x,1),b=bit(x,2);let E=2*r+3*(r^a)+3*(r^b)+(1-(a^b))+(a^ext);assert(E>=1+ext,"triangle boundary energy");routeChecks++}
 }
 // Replay native compiler for unit labels derived from one signed triangle and one external edge. Enumerate rail assignments and build full witness.
 function native(E,nbits){let arcs=[],k=0;for(let [u,v,w,p] of E)for(let j=0;j<w;j++){for(let flip=0;flip<2;flip++){let posU=flip===0,posV=p?!posU:posU;for(let [i,pos] of [[u,posU],[v,posV]])arcs.push([pos?i:nbits,pos?nbits+1:i,k]);k++}}
 for(let a=0;a<(1<<nbits);a++){let bits=Array.from({length:nbits},(_,i)=>bit(a,i)).concat([1,0]);let open=Array(k).fill(0);for(let [u,v,g] of arcs)if(bits[u]&&!bits[v])open[g]=1;
 let P=[1];for(let i=0;i<k+2;i++)P.push(P[i]+1+(i>=1&&i<=k?open[i-1]:0));let vals=P.slice(),clauses=[];function v(x){vals.push(x);return vals.length-1}function U(a,b,c){clauses.push([1,a,b,c])}function D(a,b,c){clauses.push([-1,a,b,c])}
 for(let i=0;i<k+2;i++){let z=v(P[i+1]);U(i+1,i,z);U(z,i,i+1)}
 let rails=[];for(let b of bits){let R=v(b?P[k+2]:P[0]),W=v(b?P[0]:P[k+2]);rails.push(R);U(1,R,W);D(k+1,R,W)}D(k+1,rails[nbits],0);U(1,rails[nbits+1],k+2);
 for(let [u0,v0,g] of arcs){let a0=g+1,b0=g+2;let r=bits[u0]&&!bits[v0]?P[a0]+1:bits[v0]||bits[u0]?P[0]:P[k+2]; // 00 high; 01 low valid; 11 low
 let id=v(r);U(b0,id,rails[u0]);D(a0,id,rails[v0])}
 for(let [sg,a1,b1,c1] of clauses){assert(new Set([a1,b1,c1]).size===3,"proper");assert(sg*(vals[a1]-vals[b1])>0||sg*(vals[a1]-vals[c1])>0,"native");nativeChecks++}
 assert(P[k+2]===k+3+E.reduce((s,e)=>s+e[2],0)+cost(E,a),"native height");
 }}
 native([[0,1,2,0],[1,2,3,0],[1,3,3,0],[2,3,1,1],[2,4,1,0]],5);
 return {fixtures,cuts,contexts,admitted,hard,energyChecks,odd,routeChecks,nativeChecks}
}
console.log(JSON.stringify(check()));
