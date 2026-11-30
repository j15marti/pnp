function make(L,no){
 const q=15+3*L*L,n=q+45,F=[],cyc=i=>1+((i-1)%q+q)%q;
 for(let i=1;i<q;i++)F.push([i,-cyc(i+1),-cyc(i+2)]);
 F.push([4,5,7],[6,8,11],[9,10,12]);
 const cell=(r,c)=>13+3*(r*L+c);
 for(let r=0;r<L;r++)for(let c=0;c<L;c++)F.push([cell(r,c),cell((r+1)%L,c)+1,cell(r,c)+2]);
 for(let h=0;h<3;h++){const o=q+15*h,ports=[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]];
 if(h===1&&!no){ports[0][0]=-1;ports[2][0]=1;}
 for(let j=0;j<4;j++){const a=o+4+3*j,b=a+1,c=a+2,[u,v,w]=ports[j].map(x=>Math.sign(x)*(o+Math.abs(x)));F.push([u,-a,b],[v,-b,c],[w,a,-c]);if(j)F.push([a,b,c]);F.push([-a,-b,-c]);}}
 const a=q+4,b=a+1,c=a+2,d=q+19,e=d+1,f=d+2,h=q+34,i=h+1,j=h+2;
 F.push([a,1,3],[b,c,2],[d,q,-1],[e,f,-2],[h,q-2,q],[i,j,q-1]);return {n,F};
}

function scramble(n,F,seed){
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rng()%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
 const p=[0,...shuffle(Array.from({length:n},(_,i)=>i+1))],s=p.map(()=>rng()&0x10000?1:-1);
 return shuffle(F.map(C=>shuffle(C.map(x=>Math.sign(x)*s[Math.abs(x)]*p[Math.abs(x)]))));
}

function solve(n,F){
 const abs=Math.abs,key=(a,b)=>a<b?a+","+b:b+","+a,pk=new Map(),occ=Array.from({length:n+1},()=>[]),cl=new Map(),bal=Array.from({length:n+1},()=>[0,0]);
 const cost={pairProbes:0,tableClauses:0,tableWords:0,guardTrials:0,ringClauses:0};
 for(let i=0;i<F.length;i++){const C=F[i],k=C.slice().sort((a,b)=>a-b).join(",");if(C.length!==3||new Set(C.map(abs)).size!==3||C.some(x=>!x||abs(x)>n)||cl.has(k))return {status:"UNKNOWN invalid"};cl.set(k,i);
 for(let j=0;j<3;j++){occ[abs(C[j])].push(i);bal[abs(C[j])][C[j]>0?0:1]++;const k=key(C[j],C[(j+1)%3]);if(!pk.has(k))pk.set(k,[]);pk.get(k).push(i);}}
 if(bal.slice(1).some(a=>a[0]!==2||a[1]!==2))return {status:"UNKNOWN balance"};
 const packets=new Map();
 for(let i=0;i<F.length;i++){const C=F[i],priv=C.map(abs),pkey=priv.slice().sort((a,b)=>a-b).join(",");
 for(let j=0;j<3;j++)for(let k=0;k<3;k++)if(j!==k){const a=-C[j],b=-C[k],c=-C[3-j-k],pairs=[[-a,b],[-b,c],[a,-c]];cost.pairProbes+=3;
 const lists=pairs.map(([u,v])=>(pk.get(key(u,v))??[]).map(idx=>({idx,p:F[idx].find(x=>x!==u&&x!==v)})).filter(t=>!priv.includes(abs(t.p))));
 if(lists.some(l=>l.length!==1))continue;const ports=lists.map(l=>abs(l[0].p));if(new Set(ports).size!==2)continue;
 const pp=ports.slice().sort((a,b)=>a-b).join(",");packets.set(pkey+"|"+pp,{priv,ports:[...new Set(ports)]});}}
 const P=[...packets.values()],seen=new Set(),groups=[];
 // Fixed admission reserve; reject rather than scan an unbounded packet graph.
 if(P.length>64)return {status:"UNKNOWN packet reserve",packets:P.length,cost};
 for(let i=0;i<P.length;i++)if(!seen.has(i)){let stack=[i],g=[];seen.add(i);while(stack.length){const a=stack.pop();g.push(P[a]);for(let b=0;b<P.length;b++)if(!seen.has(b)&&P[a].ports.some(x=>P[b].ports.includes(x))){seen.add(b);stack.push(b);}}groups.push(g);}
 const R=[];
 for(const g of groups){if(g.length!==4)continue;const V=[...new Set(g.flatMap(p=>p.priv.concat(p.ports)))];if(V.length!==15)continue;
 const set=new Set(V),ids=[...new Set(V.flatMap(v=>occ[v]))],internal=ids.filter(i=>F[i].every(x=>set.has(abs(x)))),cross=ids.filter(i=>!internal.includes(i)),boundary=[...new Set(cross.flatMap(i=>F[i].map(abs).filter(x=>!set.has(x))))];
 if(internal.length===19&&cross.length===2&&boundary.length<=3)R.push({V,ids,internal,cross,boundary});}
 if(R.length!==3)return {status:"UNKNOWN regions",packets:P.length,regions:R.length,cost};
 const allV=R.flatMap(a=>a.V),allI=R.flatMap(a=>a.ids),B=[...new Set(R.flatMap(a=>a.boundary))],privateSet=new Set(allV),removed=new Set(allI);
 if(privateSet.size!==allV.length||removed.size!==allI.length||B.some(x=>privateSet.has(x))||B.length>9)return {status:"UNKNOWN interface",cost};
 const G=F.filter((_,i)=>!removed.has(i));if(G.some(C=>C.some(x=>privateSet.has(abs(x)))))throw Error("bad projection");
 for(const a of R){
 const pos=new Map(a.V.concat(a.boundary).map((v,i)=>[v,i])),encode=i=>F[i].map(l=>[pos.get(abs(l)),l>0?1:0]),A=a.internal.map(encode),X=a.cross.map(encode);
 const unsat=(C,w)=>{cost.tableClauses++;return C.every(([i,s])=>((w>>>i)&1)!==s);};
 a.tab=Array.from({length:1<<a.boundary.length},()=>[0n,0n]); a.words=Array.from({length:a.tab.length},()=>[[],[]]);
 for(let w=0;w<(1<<15);w++){cost.tableWords++;let e=0;for(const C of A){if(unsat(C,w)&&++e>1)break;}if(e>1)continue;
 for(let b=0;b<a.tab.length;b++){let f=e;for(const C of X)if(unsat(C,w|(b<<15)))f++;if(f<=1){a.tab[b][f]++;a.words[b][f].push(w);}}}
 }
 const bpos=new Map(B.map((v,i)=>[v,i])),local=(a,b)=>a.boundary.reduce((w,v,i)=>w|(((b>>>bpos.get(v))&1)<<i),0);
 // Exact incompatibility test: no common boundary word supports all zero-energy regions.
 let conflict=true;for(let b=0;b<(1<<B.length);b++)if(R.every(a=>a.tab[local(a,b)][0]>0n)){conflict=false;break;}
 const outside=Array.from({length:n+1},()=>[]);for(let j=0;j<G.length;j++)for(const l of G[j])outside[abs(l)].push(j);
 let lastX=null; function ring(b){
 const x=new Int8Array(n+1);x.fill(-1);const q=[];
 const assign=(v,s)=>{if(x[v]!==-1)return x[v]===s;x[v]=s;q.push(v);return true;};
 for(let i=0;i<B.length;i++)assign(B[i],(b>>>i)&1);
 for(let h=0;h<q.length;h++){for(const j of outside[q[h]]){cost.ringClauses++;const C=G[j];if(C.some(l=>x[abs(l)]===(l>0?1:0)))continue;const U=C.filter(l=>x[abs(l)]===-1);if(!U.length)return 0n;if(U.length===1&&!assign(abs(U[0]),U[0]>0?1:0))return 0n;}}
 for(const C of G){cost.ringClauses++;if(!C.some(l=>x[abs(l)]===(l>0?1:0)))return null;}
 let free=0;for(let v=1;v<=n;v++)if(!privateSet.has(v)&&x[v]===-1)free++;lastX=x;return 1n<<BigInt(free);
 }
 let Z0=0n,Z1=0n,unknown=0,sectors=[];
 for(let b=0;b<(1<<B.length);b++){cost.guardTrials++;let z0=1n,z1=0n;for(const a of R){const [c,d]=a.tab[local(a,b)];z1=z1*c+z0*d;z0*=c;}
 if(z0===0n&&(!conflict||z1===0n))continue;const w=ring(b);if(w===null){unknown++;continue;}Z0+=w*z0;if(conflict)Z1+=w*z1;if(w>0n)sectors.push({b,w,x:lastX});}
 function count(guard){
 if(unknown)return null;
 const pins=new Map();for(const [v,s] of guard){if(v<1||v>n||!(s===0||s===1))throw Error("invalid pin");if(pins.has(v)&&pins.get(v)!==s)return [0n,conflict?0n:null];pins.set(v,s);}
 let z0=0n,z1=0n;
 for(const sector of sectors){let w=sector.w,ok=true;for(const [v,s] of pins){if(privateSet.has(v))continue;const t=sector.x[v];if(t===-1)w>>=1n;else if(t!==s){ok=false;break;}}
 if(!ok)continue;
 let a0=1n,a1=0n;
 for(const a of R){let mask=0,pattern=0;for(let i=0;i<a.V.length;i++)if(pins.has(a.V[i])){mask|=1<<i;pattern|=pins.get(a.V[i])<<i;}
 const W=a.words[local(a,sector.b)],c=mask?BigInt(W[0].filter(x=>(x&mask)===pattern).length):BigInt(W[0].length),d=mask?BigInt(W[1].filter(x=>(x&mask)===pattern).length):BigInt(W[1].length);
 a1=a1*c+a0*d;a0*=c;
 }z0+=w*a0;if(conflict)z1+=w*a1;
 }return [z0,conflict?z1:null];
 }
 let variableRing=0;for(let v=1;v<=n;v++)if(!privateSet.has(v)&&sectors.length&&(sectors.some(s=>s.x[v]===-1)||sectors.some(s=>s.x[v]!==sectors[0].x[v])))variableRing++;
 return {status:unknown?"UNKNOWN residual":"EXACT",n,m:F.length,packets:P.length,boundary:B.length,conflict,Z0:Z0.toString(),Z1:conflict?Z1.toString():null,unknown,cost,count,sectors:sectors.length,variableRing,privateWords:R.reduce((s,a)=>s+a.words.reduce((t,w)=>t+w[0].length+w[1].length,0),0)};
}


function test(){
 const rows=[];
 for(const L of [3,16,64])for(const no of [true,false]){
 const {n,F}=make(L,no),f=scramble(n,F,881+L),t=Date.now(),r=solve(n,f);
 if(r.status!=="EXACT"||r.variableRing>1)throw Error("bad factorization");
 const root=r.count([]);if(root[0].toString()!==r.Z0||(no&&root[1].toString()!==r.Z1))throw Error("root mismatch");
 let splits=0;for(const v of [1,2,3,Math.floor(n/2),n-1,n]){const a=r.count([[v,0]]),b=r.count([[v,1]]);for(let j=0;j<(no?2:1);j++)if(a[j]+b[j]!==root[j])throw Error("split mismatch");splits++;}
 let joint=0;for(const [u,v] of [[1,n],[2,n-1],[3,Math.floor(n/2)]]){let s=[0n,0n];for(let a=0;a<2;a++)for(let b=0;b<2;b++){let z=r.count([[u,a],[v,b]]);s[0]+=z[0];if(no)s[1]+=z[1];}for(let j=0;j<(no?2:1);j++)if(s[j]!==root[j])throw Error("joint mismatch");joint++;}
 rows.push({L,no,n,ms:Date.now()-t,Z0:r.Z0,Z1:r.Z1,sectors:r.sectors,variableRing:r.variableRing,privateWords:r.privateWords,splits,joint});
 }return rows;
}

console.log(JSON.stringify(test(),null,2));
