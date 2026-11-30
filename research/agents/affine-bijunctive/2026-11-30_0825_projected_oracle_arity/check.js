function run(){
const assert=(b,m)=>{if(!b)throw Error(m)};
function src(d,L,mask,on){
 let n=d,F=[],f=()=>++n,p=f(),q=f(),w=f(),y=Array.from({length:d},f),zs=[];
 function pin(ids,word){for(let a=0;a<8;a++)if(a!==word)F.push(ids.map((v,j)=>(a>>j)&1?-v:v))}
 pin([p,q,w],1);
 for(let i=0;i<d;i++){let x=i+1,b=y[i];if(mask>>i&1)F.push([x,b,w],[-x,-b,w]);else F.push([-x,b,w],[x,-b,w])}
 let z=y[0];for(let i=1;i<d;i++){let a=z,b=y[i],c=f();zs.push(c);F.push([-a,c,w],[-b,c,w],[a,b,-c]);z=c}
 F.push([-z,p,on?-q:q],[z,-p,on?q:-q]);
 for(let i=0;i<L;i++)pin([f(),f(),f()],0);
 const energy=x=>F.reduce((a,c)=>a+ +!c.some(l=>x[Math.abs(l)]===+(l>0)),0);
 function lift(a){let x=Array(n+1).fill(0);x[p]=1;for(let i=0;i<d;i++){x[i+1]=a>>i&1;x[y[i]]=x[i+1]^(mask>>i&1)}let z=x[y[0]];zs.forEach((v,i)=>{z|=x[y[i+1]];x[v]=z});return x}
 const counts=Array.from({length:n+1},()=>[0,0]);let keys=new Set();for(let c of F){assert(new Set(c.map(Math.abs)).size===3,"proper");let key=c.slice().sort((a,b)=>a-b).join(",");assert(!keys.has(key),"unique");keys.add(key);for(let l of c)counts[Math.abs(l)][+(l>0)]++}
 return {n,F,energy,lift,counts};
}
let full=0,lifts=0,rows=[];
for(let d=1;d<=6;d++){let baseline,nn=0;
 for(let a=-1;a<2**d;a++){let S=src(d,d<=3?0:16,Math.max(a,0),a>=0),counts=JSON.stringify(S.counts);if(a===-1)baseline=counts;else assert(counts===baseline,"same signs supply");
  for(let v=0;v<2**d;v++){assert(S.energy(S.lift(v))===+(v===a),"canonical count");lifts++}
  if(d<=3){let C=Array(2**d).fill(0);for(let x=0;x<2**S.n;x++){let w=Array.from({length:S.n+1},(_,j)=>j?(x>>(j-1))&1:0);if(!S.energy(w))C[x%(2**d)]++;full++}assert(C.every((c,i)=>c===+(i!==a)),"unique extension")}
  nn=S.n;
 }
 rows.push({d,sourceNvars:nn,base:2**d,deleted:2**d-1});
}
let predicates=0,maxkill=0;for(let p=0;p<65536;p++){let k=0;if(p)for(let v=0;v<4;v++){let hit=true;for(let a=0;a<16;a++)if((p>>a&1)&&a>>2!==v&&(a&3)!==v){hit=false;break}k+=+hit}assert(k<=2,"arity");maxkill=Math.max(maxkill,k);predicates++}
return {full,lifts,predicates,maxkill,rows};
}
console.log(JSON.stringify(run(),null,2));
