// CIRC-M49-CDR finite controls; run with node. No dependencies.
function check(){
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const E=n=>Array.from({length:n},(_,i)=>Array.from({length:n-i-1},(_,j)=>[i,i+j+1])).flat();
const bit=(x,i)=>(x>>i)&1, pop=x=>{let c=0;for(;x;x&=x-1)c++;return c};
const rank=(A,p)=>{A=A.map(r=>r.map(x=>((x%p)+p)%p));let r=0;for(let j=0;j<A[0].length&&r<A.length;j++){let u=r;while(u<A.length&&!A[u][j])u++;if(u===A.length)continue;[A[r],A[u]]=[A[u],A[r]];let inv=1;while(A[r][j]*inv%p!==1)inv++;A[r]=A[r].map(x=>x*inv%p);for(let i=r+1;i<A.length;i++){let c=A[i][j];if(c)A[i]=A[i].map((x,k)=>(x-c*A[r][k]+p*p)%p)}r++}return r};
let seed=8123447;const rand=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m};
let cuts=0,entries=0,ranks=0,near=0,negative=0;
for(let n=3;n<=5;n++){
 const es=E(n),d=es.length,full=(1<<d)-1;
 const masks=n<5?Array.from({length:full-1},(_,i)=>i+1):Array.from({length:24},()=>1+rand(full-1));
 const V=s=>es.reduce((a,[i,j],k)=>bit(s,k)?a|(1<<i)|(1<<j):a,0);
 for(const L of masks){
  const R=full^L,B=V(L)&V(R),b=pop(B),M=1<<b,bl=Array.from({length:n},(_,i)=>i).filter(i=>bit(B,i));
  const lift=x=>bl.reduce((a,i,j)=>a|(bit(x,j)<<i),0);
  const owner=Array.from({length:n},(_,i)=>es.findIndex((e,k)=>bit(R,k)&&e.includes(i)));
  const tbl=(x,y,phase)=>es.map(([i,j],k)=>Array.from({length:4},(_,z)=>{
    const a=z>>1,c=z&1;
    if(bit(L,k))return +(a===bit(lift(x),i)&&c===bit(lift(x),j));
    if(!phase)return +(a===bit(lift(y),i)&&c===bit(lift(y),j));
    let v=1;for(const [u,l] of [[i,a],[j,c]])if(owner[u]===k){if(!bit(B,u)&&l)v=0;else if(bit(B,u)&&bit(lift(y),u)&&l)v=-v}return v;
  }));
  const val=(w)=>{let z=0;for(let a=0;a<1<<n;a++){let t=1;for(let k=0;k<d;k++){const [i,j]=es[k];t*=w[k][2*bit(a,i)+bit(a,j)];if(!t)break}z+=t}return z};
  for(const phase of [false,true]){
   const mat=Array.from({length:M},(_,x)=>Array.from({length:M},(_,y)=>{const z=val(tbl(x,y,phase));assert(z===(phase?(pop(x&y)%2?-1:1):+(x===y)),"embedding");entries++;return z}));
   for(const p of phase?[3,5]:[2,3,5]){assert(rank(mat,p)===M,"rank");ranks++}
  }
  for(let trial=0;trial<5;trial++){
   let S=L;for(let i=0;i<trial;i++)S^=1<<rand(d);
   if(!S||S===full)continue;
   const T=full^S,dist=Math.min(pop(S^L),pop(S^R));
   const t=Math.min(pop(V(S&L)&B),pop(V(S&R)&B))+Math.min(pop(V(T&L)&B),pop(V(T&R)&B));
   const cap=Math.min(M,4**dist,2**t);
   const factor=scope=>Array.from({length:12},()=>({c:rand(7)-3,z:es.map((_,k)=>bit(scope,k)?rand(4):-1)}));
   const a=factor(S),c=factor(T);
   const f=(a,w)=>a.reduce((v,m)=>v+m.c*m.z.reduce((q,z,k)=>z<0?q:q*w[k][z],1),0);
   for(const phase of [false,true]){
    const mat=Array.from({length:M},(_,x)=>Array.from({length:M},(_,y)=>{let w=tbl(x,y,phase);return f(a,w)*f(c,w)}));
    assert(rank(mat,3)<=cap,"near-cut bound");near++;
    if(cap<M){let found=false;for(let x=0;x<=cap;x++)for(let y=0;y<=cap;y++){const want=phase?(pop(x&y)%2?-1:1):+(x===y);if(((mat[x][y]-want)%3+3)%3!==0)found=true}
     if(!phase){assert(found,"negative controller");negative++}
    }
   }
  }
  cuts++;
 }
}
// Cheap full-rank wrong polynomial: n=11, two directed cycles steps 1,3;
// each vertex shares its label between outgoing edges. On restricted grid
// its product is identity. Contradictory entries within each side remain possible.
let escape=0;for(let x=0;x<64;x++)for(let y=0;y<64;y++){let z=1;for(let i=0;i<11;i++)z*=+(bit(x,i)===bit(y,i));assert(z===+(x===y),"escape");escape++}
return {cuts,entries,ranks,near,negative,escape,total:cuts+entries+ranks+near+negative+escape}
}
console.log(JSON.stringify(check()));
