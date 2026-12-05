function run(){
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 let c={gap:0,recurrence:0,field:0,game:0,subsetSum:0};
 const deg=p=>p===0n?-1:p.toString(2).length-1;
 const wt=p=>p.toString(2).replace(/0/g,"").length;
 function mul(a,b){let z=0n;while(b){if(b&1n)z^=a;a<<=1n;b>>=1n;}return z;}
 let seed=123456789;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 for(let L=2;L<=9;L++)for(let m=2;m<=8;m++) {
  let P=0n;for(let j=0;j<m;j++)P|=1n<<BigInt(j*L);
  for(let q=1;q<(1<<L);q+=2){assert(wt(mul(P,BigInt(q)))===m*wt(BigInt(q)),"gap");c.gap++;}
  let V=mul(P,3n);
  for(let q=1;q<(1<<(L-1));q+=2){assert(wt(mul(V,BigInt(q)))===m*wt(mul(3n,BigInt(q)))&&wt(mul(V,BigInt(q)))>=2*m,"gcd1 gap");c.gap++;}
 }
 function rec(q,e){
  let r=deg(q);if(r===0)return e===0?1:0;
  let a=Array.from({length:r},(_,i)=>Array.from({length:r},(_,j)=>i===0?Number((q>>BigInt(j+1))&1n):Number(j===i-1)));
  let v=Array.from({length:r},(_,i)=>Number(i===0));
  function mv(A,v){return A.map(row=>row.reduce((s,x,j)=>s^(x&v[j]),0));}
  function mm(A,B){return A.map(row=>B[0].map((_,j)=>row.reduce((s,x,k)=>s^(x&B[k][j]),0)));}
  while(e){if(e&1)v=mv(a,v);a=mm(a,a);e>>=1;}return v[0];
 }
 for(let t=0;t<1000;t++){
  const p=BigInt(rnd()%65536),q=BigInt((rnd()%128)|1),A=mul(p,q);
  for(let e=0;e<=20;e++){
   let z=0;for(let k=0;k<=e;k++)if((A>>BigInt(k))&1n)z^=rec(q,e-k);
   assert(z===Number((p>>BigInt(e))&1n),"recurrence");c.recurrence++;
  }
 }
 function fm(a,b){let z=0;while(b){if(b&1)z^=a;a<<=1;if(a&16)a^=19;b>>=1;}return z;}
 function ev(p,x){let y=0;for(let i=deg(p);i>=0;i--)y=fm(y,x)^Number((p>>BigInt(i))&1n);return y;}
 for(let p=1;p<16;p++){let roots=0;for(let x=0;x<16;x++)roots+=Number(ev(BigInt(p),x)===0);assert(roots<=deg(BigInt(p)),"field roots");c.field++;}
 const P=5n;
 for(const q of [1n,3n])for(const A of [0n,1n,2n,4n,8n]){
  const F=mul(P,q)^A;assert(F!==0n,"no packet");
  const b=[0,1,2,3].find(x=>ev(F,x)!==0);assert(b!==undefined,"counterstrategy");c.game++;
 }
 // Parsimonious subset-sum encoding: target digits 1 per variable, 4 per clause.
 for(let t=0;t<250;t++){
  const n=3,m=3, clauses=Array.from({length:m},()=>Array.from({length:3},()=>[rnd()%n,(rnd()>>>16)&1]));
  const w=[];for(let i=0;i<n;i++)for(let b=0;b<2;b++){
   let a=10**i;for(let j=0;j<m;j++)for(const [v,sign] of clauses[j])if(v===i&&sign===b)a+=10**(n+j);w.push(a);
  }
  let target=0;for(let i=0;i<n;i++)target+=10**i;
  for(let j=0;j<m;j++){let h=10**(n+j);w.push(h,2*h);target+=4*h;}
  let sat=0;for(let a=0;a<(1<<n);a++)if(clauses.every(cl=>cl.some(([i,b])=>((a>>i)&1)===b)))sat++;
  let ss=0;for(let a=0;a<(1<<w.length);a++){let v=0;for(let i=0;i<w.length;i++)if(a>>i&1)v+=w[i];if(v===target)ss++;}
  assert(sat===ss,"parsimonious");c.subsetSum++;
 }
 return c;
}
console.log(run());
