function check(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 let counts={projection:0,linearCover:0,oneProbe:0,survival:0,marker:0};
 for(let r=1;r<=4;r++){
  const n=1<<r,F=1<<n,full=F-1,coords=Array.from({length:r},(_,i)=>{let a=0;for(let x=0;x<n;x++)if(x>>i&1)a|=1<<x;return a});
  const dims=Array.from({length:Math.min(2,r)+1},(_,t)=>{let d=0;for(let a=0;a<n;a++)if(pop(a)<=t)d++;return d});
  const sq=dims.map(()=>new Int32Array(F));
  const perfect=dims.map(()=>new Uint8Array(F).fill(1));
  const spaces=[];for(let A=1;A<F;A+=2){let v=[];for(let x=0;x<n;x++)if(A>>x&1)v.push(x);if(v.every(x=>v.every(y=>A>>(x^y)&1)))spaces.push({A,v})}
  for(let u=0;u<n;u++){
   let plus=0;for(let x=0;x<n;x++)if(pop(x&u)%2===0)plus|=1<<x;
   let prev=new Uint8Array(F);
   for(let A=1;A<F;A++)prev[A]=Math.abs(2*pop(A&plus)-pop(A));
   for(let t=0;t<dims.length;t++){
    if(t){const next=prev.slice();for(let A=1;A<F;A++)for(const c of coords)next[A]=Math.max(next[A],prev[A&c]+prev[A&(full^c)]);prev=next}
    for(let A=1;A<F;A++){sq[t][A]+=prev[A]**2;if(prev[A]!==pop(A))perfect[t][A]=0}
    for(const {A,v} of spaces){const orth=[];for(let w=0;w<n;w++)if(v.every(x=>pop(x&w)%2===0))orth.push(w);const dist=Math.min(...orth.map(w=>pop(w^u)));assert((prev[A]===v.length)===(dist<=t),"linear covering");counts.linearCover++}
   }
  }
  for(let A=1;A<F;A++)for(let t=0;t<dims.length;t++){assert(sq[t][A]<=n*dims[t]*pop(A),"projection");counts.projection++;if(perfect[t][A])assert(pop(A)<=dims[t],"exact dimension")}
  if(r>=1){let d=Math.floor(Math.log2(r+1)),m=(1<<d)-1;for(let u=0;u<n;u++){let syndrome=0;for(let i=0;i<m;i++)if(u>>i&1)syndrome^=i+1;let c=u^(syndrome?1<<(syndrome-1):0);let check=0;for(let i=0;i<m;i++)if(c>>i&1)check^=i+1;assert(check===0,"Hamming code");counts.oneProbe++}}
 }
 for(let J=1;J<=9;J++){for(let seq=0;seq<3**J;seq++){let v=seq,sum=0,weight=0;for(let j=1;j<=J;j++){let a=v%3;v=Math.floor(v/3);sum+=a;weight+=(J-j+1)*a}assert(4*weight>=sum*sum,"survival");counts.survival++}}
 for(let r=1;r<=5;r++)for(let J=1;J<=5;J++)for(let m=1;m<=J;m++)for(let x=0;x<1<<r;x++)for(let u=0;u<1<<r;u++){let stream=[];for(let j=1;j<=J;j++){stream.push(Number(j===m));if(j===m)for(let i=0;i<r;i++)stream.push(u>>i&1)}let p=0,val=0;for(let j=1;j<=J;j++)if(stream[p++])for(let i=0;i<r;i++)val^=(x>>i&1)*stream[p++];assert(p===J+r&&val===pop(x&u)%2,"marker semantics");counts.marker++}
 return counts
}
console.log(check());
