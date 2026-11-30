function main(){
 const C={packetWords:0,gateRows:0,sourceHistories:0,targetRoots:0,targetLiftChecks:0,clauseEvaluations:0,cycleWords:0}; const rows=[];
 const bits=(i,w)=>Array.from({length:w},(_,j)=>(i>>(w-j-1))&1);
 const lit=(l,x)=>x[Math.abs(l)]===+(l>0);
 const sat=(F,x,charge=false)=>{let ok=true;for(const c of F){if(charge)C.clauseEvaluations++;if(!c.some(l=>lit(l,x)))ok=false;}return ok;};
 const S=(l,p,q,r)=>[[l[0],-p,q],[l[1],-q,r],[l[2],p,-r],[p,q,r],[-p,-q,-r]];
 const packet=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8)];
 let canon,ext=[0,0];for(let i=0;i<256;i++){let x=[0,...bits(i,8)];C.packetWords++;if(sat(packet,x)){ext[x[1]]++;canon??=x;}}
 if(ext[0]!==0||ext[1]!==24)throw Error("packet");
 const gate=(a,b,c,t,z)=>[[a,b,-t],[-a,t,z],[-b,t,z],[t,c,z]];
 for(let i=0;i<16;i++){const x=[0,...bits(i,4)];let extensions=[];for(let t=0;t<2;t++){let xx=[...x,t];if(gate(1,2,3,5,4).every(c=>new Set(c.map(l=>lit(l,xx))).size===2))extensions.push(t);}const yes=x.slice(1,4).some(v=>v!==x[4]);if(extensions.length!==+yes)throw Error("gate");if(yes&&extensions[0]!==(((x[1]^x[4])||(x[2]^x[4]))^x[4]))throw Error("functional gate");C.gateRows++;}
 for(let n=2;n<=9;n++)for(let j=0;j<2**n;j++){let v=bits(j,n);let a=v.every((x,i)=>x<=v[(i+1)%n]);if(a!==v.every(x=>x===v[0]))throw Error("cycle");C.cycleWords++;}
 function source(d,f,no){let id=d,F=[],leaves=[],padding=[],nodes=[],carry=[],fresh=()=>++id;
  for(let j=0;j<f.length;j++){let l=fresh(),p=fresh(),q=fresh();leaves.push(l);padding.push(p,q);let a=f[j]?l:-l;for(let s of [1,-1])for(let t of [1,-1])F.push([a,s*p,t*q]);}
  let level=leaves.slice();for(let depth=d;depth>=1;depth--){let next=[];for(let j=0;j<level.length;j+=2){let b=level[j],a=level[j+1],z=fresh(),u=depth;F.push([-u,-a,z],[-u,a,-z],[u,-b,z],[u,b,-z]);nodes.push([u,a,b,z]);next.push(z);}level=next;}
  const y=level[0],L=[...Array.from({length:d},(_,i)=>i+1),(f[0]^+no)?y:-y];let a=L[0],b=L[1];for(let j=2;j<L.length-1;j++){let z=fresh();F.push([a,b,z]);carry.push([a,b,z]);a=-z;b=L[j];}F.push([a,b,L.at(-1)]);
  return {d,f,no,F,n:id,y,leaves,padding,nodes,carry};
 }
 function sourceWord(A,h){let x=Array(A.n+1).fill(0);for(let i=0;i<A.d;i++)x[i+1]=h[i];A.leaves.forEach((v,i)=>x[v]=A.f[i]);for(const [u,a,b,z] of A.nodes)x[z]=x[u]?x[a]:x[b];for(const [a,b,z] of A.carry)x[z]=+(!lit(a,x)&&!lit(b,x));return x;}
 function balance(A){const F=A.F,n=A.n,b=n+1;let naf=[];for(let i=0;i<F.length;i++)naf.push(...gate(...F[i],n+2+i,b));naf=[...naf,...naf];
 let groups=Array.from({length:n+F.length+2},()=>[]),mapping=[0],G=[],packets=[],fresh=(v=0)=>{mapping.push(v);return mapping.length-1;};
 for(const c of naf){let row=c.map(l=>{let p=fresh(Math.abs(l));groups[Math.abs(l)].push(p);return l>0?p:-p;});G.push(row,row.map(l=>-l));}
 let arcs=[];for(const vs of groups.slice(1)){if(vs.length<2)throw Error("singleton");vs.forEach((v,j)=>arcs.push([v,vs[(j+1)%vs.length]]));}
 if(arcs.length%2)throw Error("odd arcs");
 for(let i=0;i<arcs.length;i+=2){let ids=Array.from({length:8},()=>fresh());packets.push(ids);for(const [u,v] of arcs.slice(i,i+2))G.push([-u,v,-ids[0]]);for(const c of packet)G.push(c.map(l=>Math.sign(l)*ids[Math.abs(l)-1]));}
 let N=mapping.length-1,pos=new Int32Array(N+1),neg=new Int32Array(N+1),seen=new Set();for(const c of G){if(new Set(c.map(Math.abs)).size!==3)throw Error("distinct");let key=c.slice().sort((a,b)=>a-b).join(",");if(seen.has(key))throw Error("duplicate");seen.add(key);for(const l of c)(l>0?pos:neg)[Math.abs(l)]++;}
 for(let i=1;i<=N;i++)if(pos[i]!==2||neg[i]!==2)throw Error("unbalanced");
 if(N!==120*F.length||G.length!==160*F.length)throw Error("size");
 C.targetRoots++;
 return {G,N,mapping,groups,packets,b};
 }
 function lift(A,B,x,anchor){let base=x.map(v=>v^anchor);base[B.b]=anchor;for(let i=0;i<A.F.length;i++)base[A.n+2+i]=+(lit(A.F[i][0],x)||lit(A.F[i][1],x))^anchor;let w=B.mapping.map(v=>v?base[v]:0);for(const ids of B.packets)ids.forEach((id,i)=>w[id]=canon[i+1]);return w;}
 function test(d,f,doTarget,selectAll=true){for(const no of [false,true]){let A=source(d,f,no),B=doTarget?balance(A):null,M=f.length;let hs=selectAll?Array.from({length:M},(_,i)=>i):[0,1,M-1];for(const j of hs){let h=bits(j,d),x=sourceWord(A,h),expected=!(no&&j===0);if(x[A.y]!==f[j]||sat(A.F,x)!==expected)throw Error("source");C.sourceHistories++;if(B){for(let a of [0,1]){let w=lift(A,B,x,a);if(sat(B.G,w,true)!==expected)throw Error("lift");for(let i=1;i<=d;i++)if(w[B.groups[i][0]]!==(x[i]^a))throw Error("univ");if(w[B.groups[B.b][0]]!==a||w[B.groups[A.y][0]]!==(f[j]^a))throw Error("projection");C.targetLiftChecks++;}}}
 if(B&&d>=4){let w=Math.ceil(Math.log2(B.N+1)),Nbits=32*4+ B.G.length*(3*(w+1))+B.N*(w+1);rows.push({d,M,no,sourceClauses:A.F.length,targetVars:B.N,targetClauses:B.G.length,fixedWidthEncodingBits:Nbits});}}
 }
 for(let d of [2,3])for(let i=0;i<2**(2**d);i++)test(d,bits(i,2**d),d===2||i%16===0);
 for(let d=4;d<=8;d++){let f=Array.from({length:2**d},(_,i)=>((i*13)^(i>>2)^(i>>3))&1);test(d,f,true,false);}
 return {checks:C,packetCounts:ext,rows,scope:"Exact finite packet and gate checks; source/target lifted witness replay; negative directions proved analytically by forced packet, equality cycles, functional gate, leaf and mux relation. No SAT backend or unrestricted lower bound."};
}
console.log(JSON.stringify(main(),null,2));
