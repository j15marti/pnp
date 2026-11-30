function check(){
 const F=[[-2,4,-3],[2,5,-1],[-2,-6,3],[-6,4,-5],[6,1,-5],[-4,6,-3],[-4,1,2],[-1,5,3]];
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const supp=C=>{let D=new Map(); for(const c of C)for(let m=0;m<8;m++){let v=0,s=1;for(let j=0;j<3;j++)if((m>>j)&1){v^=1<<(Math.abs(c[j])-1);s*=Math.sign(c[j]);}D.set(v,(D.get(v)||0)+s)}return new Map([...D].filter(([v,c])=>c!==0));};
 const checkBalance=(C,n)=>{let a=new Map();for(const c of C){assert(new Set(c.map(Math.abs)).size===3,"proper");for(const l of c)a.set(l,(a.get(l)||0)+1)}assert(C.length*3===4*n,"ratio");for(let i=1;i<=n;i++)assert(a.get(i)===2&&a.get(-i)===2,"balance")};
 const E=(C,x)=>C.reduce((s,c)=>s+Number(c.every(l=>((x>>(Math.abs(l)-1))&1)!==Number(l>0))),0);
 const V=[...supp(F).keys()].filter(v=>v);const I=[5,9,17];const coset=v=>Math.min(...Array.from({length:8},(_,m)=>I.reduce((w,u,i)=>w^(((m>>i)&1)?u:0),v)));
 checkBalance(F,6);assert(I.every(v=>V.includes(v)),"contract present");assert(new Set(Array.from({length:8},(_,i)=>I.reduce((v,u,j)=>v^(((i>>j)&1)?u:0),0))).size===8,"contract independent");
 const reps=new Set(V.map(coset).filter(v=>v));assert(reps.size===7,"all seven nonzero quotient vectors");let hf=[0,0,0,0];for(let x=0;x<64;x++)hf[E(F,x)]++;assert(hf.join(",")==="17,31,15,1","Fano histogram");
 function bin(n,k){if(k<0||k>n)return 0;let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return z}
 let words=0, bins=0;
 for(let L=2;L<=5;L++){
  let C=[];for(let i=0;i<2*L;i++){let a=i+1,b=(i+1)%(2*L)+1,c=(2*L+Math.floor(i/2)+1)*(i%2?-1:1);C.push([a,b,c],[-a,-b,c])}
  checkBalance(C,3*L);const D=supp(C);assert([...D].filter(([v,c])=>v&&v.toString(2).split("1").length===4).length===2*L,"cubic support");
  let h=Array(L+1).fill(0),g=Array(L+1).fill(0);
  for(let x=0;x<2**(3*L);x++){let e=E(C,x);h[e]++;if((x&3)===0&&((x>>(2*L))&1)===0)g[e]++;words++}
  for(let e=0;e<=L;e++){assert(h[e]===4**L*bin(L,e),"root formula");assert(g[e]===4**(L-1)*bin(L-1,e-1),"guard formula");bins+=2;}
 }
 return {fanoSupport:V.length,contract:I,quotient:[...reps].sort((a,b)=>a-b),fanoHistogram:hf,diamondAssignments:words,binComparisons:bins}
}
console.log(JSON.stringify(check(),null,2));
