function engineered(){
 const M=16,m=4,t=6;
 function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&16)a^=19}return c}
 function tr(a){let v=a;for(let j=1;j<m;j++){a=mul(a,a);v^=a}return v}
 const V=Array.from({length:t},(_,j)=>Array.from({length:M},(_,c)=>{let mask=0;for(let x=0;x<M;x++){let p=1;for(let k=0;k<j;k++)p=mul(p,x);mask|=tr(mul(c,p))<<x}return mask}));
 const table=c=>V[3][c>>8]^V[4][(c>>4)&15]^V[5][c&15];
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const mono=(v,S)=>!(v&S)||(v&S)===S;
 const earlier=Array.from({length:256},(_,c)=>table(c));
 for(let c=256;c<4096;c++){
  const target=table(c);if(pop(target)!==8)continue;
  const supports=new Set();let valid=true;
  for(const g of earlier){
   let rail=pop(g)>=8?g:(g^65535);
   if(mono(target,rail)){valid=false;break}
   let S=(rail&target)&-(rail&target);const other=rail&(target^65535);S|=other&-other;
   for(let i=0;pop(S)<t;i++)if((rail>>i)&1)S|=1<<i;
   if(!mono(g,S)||mono(target,S)||pop(S)!==t)throw Error("bad construction");
   supports.add(S);
  }
  if(!valid)continue;
  const bank=[...supports], good=v=>bank.every(S=>!mono(v,S));
  const star=Array.from({length:c+1},(_,i)=>i).find(i=>good(table(i)));
  if(star<256)throw Error("canonical pivot too late");
  const pivot=Math.floor(Math.log2(star)),d=Math.floor(pivot/m),size=2**pivot;
  let maxHits=0;
  for(const S of bank){let hits=0;for(let i=0;i<size;i++)if(mono(table(i),S))hits++;if(hits*2**(d-1)>size)throw Error("cover violation");maxHits=Math.max(maxHits,hits)}
  for(let i=0;i<size;i++)if(good(table(i)))throw Error("earlier good");
  return {m,t,star,d,siblingSize:size,distinctSupports:bank.length,maxHits,lowerBound:2**(d-1),witnessCandidateChecks:size*bank.length};
 }
 throw Error("no engineered example");
}
console.log(JSON.stringify(engineered(), null, 2));
