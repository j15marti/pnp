function main(){
const assert=(b)=>{if(!b)throw Error("check failed")};
const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
const pop=x=>{let n=0;while(x){n++;x&=x-1}return n};
function spaces(n){
 const all=[[0]],seen=new Set(["0"]);
 for(let i=0;i<all.length;i++)for(let v=1;v<(1<<n);v++){
 const a=all[i];if(a.includes(v))continue;
 const b=a.concat(a.map(x=>x^v)).sort((x,y)=>x-y),key=b.join(",");
 if(!seen.has(key)){seen.add(key);all.push(b)}
 }return all;
}
let graphs=0,subspaceChecks=0,graphProjectionChecks=0,skewChecks=0,huge=0;
for(let n=1;n<=5;n++){
 const pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
 const ss=spaces(n).map(U=>{let bad=0;for(let e=0;e<pairs.length;e++){
 const [i,j]=pairs[e];let mask=0;for(const x of U)mask|=1<<(((x>>i)&1)+2*((x>>j)&1));
 if(mask===15)bad|=1<<e;
 }return {U,bad,dim:Math.log2(U.length)}});
 for(let G=0;G<(1<<pairs.length);G++){
 let best=0,alpha=0;
 for(let s=0;s<(1<<n);s++){let ok=true;for(let e=0;e<pairs.length;e++)if((G>>e)&1){let [i,j]=pairs[e];if(((s>>i)&1)&&((s>>j)&1))ok=false}if(ok)alpha=Math.max(alpha,pop(s))}
 for(const u of ss){subspaceChecks++;if(!(u.bad&G))best=Math.max(best,u.dim)}
 assert(best===alpha);graphs++;
 // Full K enumeration where total state width is small; checks mixing z and x.
 const es=pairs.filter((_,e)=>(G>>e)&1),m=es.length,w=n+m;
 if(w<=4){
  const F=x=>{let y=x&((1<<n)-1),z=0;es.forEach(([i,j],e)=>{z|=(((y>>i)&1)&((y>>j)&1))<<e});return y|(z<<n)};
  let mx=0;
  for(const K of spaces(w)){
   const kset=new Set(K);let ok=true;
   for(const v of K)for(let x=0;x<(1<<w);x++)if(!kset.has(F(x^v)^F(x)))ok=false;
   for(const v of K)for(const u of K)if(F(v^u)^F(v)^F(u)^F(0))ok=false;
   if(ok)mx=Math.max(mx,Math.log2(K.length));graphProjectionChecks++;
  }
  assert(mx===m+alpha);
 }
 }
}
let seed=0x87654321;
const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
function fast(F,Y,z,H,zbits){
 const seen=new Map(),ys=[];let y=Y;
 while(!seen.has(y)){seen.set(y,ys.length);ys.push(y);y=F[y].next}
 const a=seen.get(y),b=ys.length-a;
 const step=(y,z)=>{const x=F[y];let out=x.c;for(let i=0;i<zbits;i++)out^=parity(x.rows[i]&z)<<i;return out};
 const run=(s,l,z)=>{for(let i=s;i<s+l;i++)z=step(ys[i],z);return z};
 if(H<BigInt(a))return [ys[Number(H)],run(0,Number(H),z)];
 z=run(0,a,z);let q=(H-BigInt(a))/BigInt(b),r=Number((H-BigInt(a))%BigInt(b));
 // Represent affine maps by their origin and linear columns.
 let c=run(a,b,0),cols=Array.from({length:zbits},(_,i)=>run(a,b,1<<i)^c);
 const lin=(cols,z)=>cols.reduce((v,col,i)=>v^(((z>>i)&1)?col:0),0);
 while(q){if(q&1n)z=lin(cols,z)^c;const nc=lin(cols,c)^c;cols=cols.map(v=>lin(cols,v));c=nc;q>>=1n}
 return [ys[a+r],run(a,r,z)];
}
function slow(F,y,z,H,zbits){
 let seen=new Map(),path=[];
 while(!seen.has(y|(z<<8))){
  seen.set(y|(z<<8),path.length);path.push([y,z]);
  let x=F[y],nz=x.c;for(let i=0;i<zbits;i++)nz^=parity(x.rows[i]&z)<<i;y=x.next;z=nz;
 }
 let a=seen.get(y|(z<<8)),b=path.length-a;
 let i=H<BigInt(path.length)?Number(H):a+Number((H-BigInt(a))%BigInt(b));return path[i];
}
for(let j=0;j<300;j++){
 let d=1+rnd(3),s=1+rnd(4),F=Array.from({length:1<<d},()=>({next:rnd(1<<d),c:rnd(1<<s),rows:Array.from({length:s},()=>rnd(1<<s))}));
 for(let y=0;y<(1<<d);y++)for(let z=0;z<(1<<s);z++)for(let H of [0n,1n,2n,BigInt(rnd(200)),(1n<<100n)+BigInt(rnd(1000))]){
 const a=fast(F,y,z,H,s),b=slow(F,y,z,H,s);assert(a[0]===b[0]&&a[1]===b[1]);skewChecks++;if(H>1n<<99n)huge++;
 }
}
return {graphs,subspaceChecks,graphProjectionChecks,skewChecks,huge,discrepancies:0};
}
console.log(JSON.stringify(main(),null,2));
