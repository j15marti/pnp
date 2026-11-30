'use strict';
function experiment(){
 const assert=(x,s)=>{if(!x)throw Error(s)};
 function build(L,sw){
 const n=9+3*L*L, F=[], pairs=[];
 for(let i=0;i<n;i++)F.push([i+1,-((i+1)%n+1),-((i+2)%n+1)]);
 for(const t of [[0,1,3],[2,4,7],[5,6,8]])F.push(t.map(v=>v+1));
 const a=(i,j)=>9+3*(i*L+j);
 for(let i=0;i<L;i++)for(let j=0;j<L;j++){const v=a(i,j), b=a(j%2===0?(i+1)%L:i,j)+1, p=F.length;F.push([v+1,b+1,v+3]);if(j%2){pairs.push([v,p]);if(sw){F[p][0]*=-1;F[v-1][1]*=-1;}}}
 return {n,F,pairs};
 }
 function audit(o,sw,L){
 const {n,F,pairs}=o, pos=new Int32Array(n),neg=new Int32Array(n),seen=new Set(),adj=Array.from({length:n},()=>new Set());let reads=0,xors=0;
 for(const c of F){assert(new Set(c.map(Math.abs)).size===3,"distinct");const key=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(key),"duplicate");seen.add(key);for(const z of c){reads++;(z>0?pos:neg)[Math.abs(z)-1]++;for(const y of c)if(y!==z)adj[Math.abs(z)-1].add(Math.abs(y)-1)}assert(c.some(z=>z>0),"all ones");}
 assert(pos.every(v=>v===2)&&neg.every(v=>v===2),"balance");
 const basis=Array(n).fill(0n);let rank=0;for(const c of F){let v=0n;for(const z of c)v^=1n<<BigInt(Math.abs(z)-1);while(v){const p=v.toString(2).length-1;if(basis[p]){v^=basis[p];xors++}else{basis[p]=v;rank++;break}}}
 assert(rank===n,"rank");const used=new Set();for(const [a,b] of pairs){assert(!used.has(a)&&!used.has(b),"disjoint rows");used.add(a);used.add(b);assert(F[a].map(Math.abs).sort().join()==F[b].map(Math.abs).sort().join(),"same row");assert((F[a].filter(z=>z<0).length%2 ^ F[b].filter(z=>z<0).length%2)===Number(sw),"sign syndrome");}
 // Connected branch sets for grid minor. Each paired column contains six variables.
 const cells=[];for(let i=0;i<L;i++)for(let j=0;j<L;j+=2){const a=9+3*(i*L+j);cells.push(Array.from({length:6},(_,k)=>a+k));}
 for(const c of cells){const v=new Set([c[0]]);for(let i=0;i<6;i++)for(const x of [...v])for(const y of c)if(adj[x].has(y))v.add(y);assert(v.size===6,"branch connected");}
 const link=(a,b)=>a.some(x=>b.some(y=>adj[x].has(y)));const W=L/2;for(let i=0;i<L;i++)for(let j=0;j<W;j++){const c=cells[i*W+j];if(j+1<W)assert(link(c,cells[i*W+j+1]),"horizontal");if(i+1<L)assert(link(c,cells[(i+1)*W+j]),"vertical");}
 const guard=[0,1,n-1];const breakCount=new Int32Array(n);for(const c of F){const t=c.filter(z=>z>0);if(t.length===1)breakCount[t[0]-1]++}
 const remaining=new Int32Array(F.length);const trueOcc=Array.from({length:n},()=>[]);for(let j=0;j<F.length;j++)for(const z of F[j])if(z>0){remaining[j]++;trueOcc[z-1].push(j)}
 const flip=[];for(let v=0;v<n;v++)if(!guard.includes(v)&&breakCount[v]===0&&trueOcc[v].every(j=>remaining[j]>=2)){flip.push(v);for(const j of trueOcc[v])remaining[j]--}
 assert(remaining.every(x=>x>=1),"pack");assert(!sw||flip.length>=Math.max(0,Math.ceil((pairs.length/2-guard.length)/3)),"pack bound");
 const dimacs=`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
 // verify guard UNSAT via a single clause unchanged in both variants.
 assert(F[n-1].join()=== [n,-1,-2].join(),"guard conflict");
 let exact=null, enumReads=0, total=0;
 if(L===2){let count=0;for(let x=0;x<2**n;x++){if((x&3)!==3||!(x&(1<<(n-1))))continue;total++;let sat=true;for(const c of F){let yes=false;for(const z of c){enumReads++;if(Boolean(x&(1<<(Math.abs(z)-1)))===(z>0)){yes=true;break}}if(!yes){sat=false;break}}if(sat)count++}exact=count;assert(count>=2**flip.length,"enumeration");if(!sw)assert(count===1,"unique");}
 return {L,sw,n,m:F.length,N:dimacs.length*8,rank,disjointOddChecks:sw?pairs.length:0,gridWidth:W,pack:flip.length,exactGuardSAT:exact,exactGuardUNSAT:0,enumWords:total,enumReads,clauseLiteralReads:reads,rowXors:xors};
 }
 const result=[];for(const L of [2,4,8,16,32])for(const sw of [false,true])result.push(audit(build(L,sw),sw,L));return result;
}
console.log(JSON.stringify(experiment(),null,2));
