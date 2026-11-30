// Node.js standalone finite-relation certificate, Closure Cooperative Contraction T1-34.
function verify() {
 const A=(x,m)=>{if(!x)throw Error(m)}, pop=x=>{let n=0;while(x){x&=x-1n;n++}return n}, bit=j=>1n<<BigInt(j);
 const ordinary=[[7,-8,-12],[8,-9,-5],[9,-7,-4],[4,-6,-1],[5,-4,-9],[6,-5,-2],[7,8,9],[10,11,12]];
 const core=[];for(let k=0;k<4;k++){const l=[[13,14,14],[13,-14,-14],[-13,15,15],[-13,-15,-15]][k],a=16+3*k,b=a+1,c=a+2;core.push([l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]);}
 const pack=ordinary.map(c=>c.slice());pack[0][0]=pack[6][0]=13;core[0][0]=core[5][0]=7;
 const bad=(f,x)=>f.flatMap((c,i)=>c.some(l=>x[Math.abs(l)]===(l>0?1:0))?[]:[i]);
 const word=(i,j,b=0,u=0)=>[0,...Array.from({length:6},(_,k)=>(i>>k)&1),...Array.from({length:6},(_,k)=>(j>>k)&1),b,...Array.from({length:14},(_,k)=>(u>>k)&1)];
 const C=Array.from({length:2},()=>Array.from({length:2},()=>Array(21).fill(0)));
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let u=0;u<16384;u++){let v=bad(core,word(0,a,b,u));if(v.length<=1)C[a][b][v.length?1+v[0]:0]++}
 const R=Array.from({length:9},()=>Array(64).fill(0n)),D=Array.from({length:29},()=>Array(64).fill(0n));
 for(let i=0;i<64;i++)for(let j=0;j<64;j++){
  let f=bad(ordinary,word(i,j));if(f.length<=1)R[f.length?f[0]+1:0][i]|=bit(j);
  for(let b=0;b<2;b++){f=bad(pack,word(i,j,b));const c=C[j&1][b];
   if(f.length===0){if(c[0])D[0][i]|=bit(j);for(let q=0;q<20;q++)if(c[q+1])D[9+q][i]|=bit(j)}
   else if(f.length===1&&c[0])D[1+f[0]][i]|=bit(j);
  }
 }
 const prod=(a,b)=>a.map(v=>{let s=0n;for(let j=0;j<64;j++)if(v&bit(j))s|=b[j];return s});
 const trace=a=>a.some((v,i)=>Boolean(v&bit(i))),I=Array.from({length:64},(_,i)=>bit(i));
 A(prod(R[0],R[0]).every((v,i)=>v===R[0][i]),"R^2=R");
 A(!trace(prod(D[0],R[0])),"UNSAT");
 for(let d=1;d<29;d++)A(trace(prod(D[d],R[0])),"core/modified repair "+d);
 for(const u of [I,R[0]])for(const v of [I,R[0]])for(let d=1;d<=8;d++)A(trace(prod(prod(prod(D[0],u),R[d]),v)),"ordinary repair "+d);
 // Independent unsigned incidence rank for a few growing roots, with exact sign balance.
 const root=g=>{const F=[];for(let t=0;t<g;t++)for(let row of ordinary){F.push(row.map(l=>{let a=Math.abs(l),b=a<=6?t:(t+1)%g;return Math.sign(l)*(6*b+((a-1)%6)+1)}))}const n=6*g,cs=core.map(r=>r.map(l=>Math.abs(l)>=13?Math.sign(l)*(Math.abs(l)+n-12):l));F[0][0]=F[6][0]=n+1;return F.concat(cs)};
 const rank=[];for(const g of [2,3,4,8,16,32]){const F=root(g),n=6*g+15,counts=Array.from({length:n+1},()=>[0,0]),seen=new Set(),piv=new Map();for(const row of F){A(new Set(row.map(Math.abs)).size===3,"distinct");let key=row.slice().sort((a,b)=>a-b).join(",");A(!seen.has(key),"unique");seen.add(key);let v=0n;for(const l of row){counts[Math.abs(l)][+(l<0)]++;v^=bit(Math.abs(l)-1)}while(v){let p=v.toString(2).length-1;if(!piv.has(p)){piv.set(p,v);break}v^=piv.get(p)}}A(counts.slice(1).every(([p,q])=>p===2&&q===2),"balance");A(n-piv.size===3,"nullity");rank.push([g,n,n-piv.size])}
 return {stable_power:1,core_sat:C.map(r=>r.map(c=>c[0])),ordinary_sizes:R.map(a=>a.reduce((s,v)=>s+pop(v),0)),defect_sizes:D.map(a=>a.reduce((s,v)=>s+pop(v),0)),unsat_checks:1,modified_or_core_repairs:28,ordinary_repairs:32,rank};
}
console.log(JSON.stringify(verify(),null,2));
