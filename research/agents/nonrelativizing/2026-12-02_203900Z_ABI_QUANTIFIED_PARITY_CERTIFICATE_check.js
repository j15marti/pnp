// ABI-QPC-1 finite replay, node >=18; no dependencies.
const assert=(v)=>{if(!v)throw Error("discrepancy");};
const pc=x=>{let c=0;for(;x;x&=x-1)c++;return c;};
let games=0, certs=0, extensions=0, paired=0;
const lit=(l,f)=>l<2?l:((f>>((l-2)>>1))&1)^((l-2)&1);
for(let a=0;a<10;a++)for(let b=0;b<10;b++)for(let c=0;c<10;c++)for(let d=0;d<10;d++){
 const ls=[a,b,c,d];
 for(const outer of [0,1]){
  // outer=1 is exists; inner is opposite.
  const op=(q,x,y)=>q?x|y:x&y;
  const val=f=>op(outer,op(1-outer,lit(a,f),lit(b,f)),op(1-outer,lit(c,f),lit(d,f)));
  let mask=0;
  for(let f=0;f<16;f++){
   const y=val(f); mask|=y<<f;
   let fixed=0;
   const mark=j=>{if(ls[j]>=2)fixed|=1<<((ls[j]-2)>>1);};
   for(let i=0;i<2;i++){
    const r=op(1-outer,lit(ls[2*i],f),lit(ls[2*i+1],f));
    if(y===outer && r!==y)continue;
    for(let j=0;j<2;j++){
     if(y===1-outer && lit(ls[2*i+j],f)!==y)continue;
     mark(2*i+j);
     if(y===1-outer)break;
    }
    if(y===outer)break;
   }
   assert(pc(fixed)<=2);
   for(let g=0;g<16;g++)if(((g^f)&fixed)===0)assert(val(g)===y);
   certs++;
  }
  // Preferred polarity can be forced with <=2 extra fixed bits whenever feasible.
  for(let k=0;k<16;k++)for(let v=k;;v=(v-1)&k){
   let domain=0;for(let f=0;f<16;f++)if((f&k)===v)domain|=1<<f;
   for(let y=0;y<2;y++){
    const target=y?mask:(65535^mask);
    if(domain&target){
     let ok=false;
     for(let f=0;f<16&&!ok;f++)if((domain&target)&(1<<f)){
      for(let add=0;add<16&&!ok;add++)if(!(add&k)&&pc(add)<=2){
       let all=true;
       for(let g=0;g<16;g++)if(((g^f)&(k|add))===0&&!(target&(1<<g)))all=false;
       if(all)ok=true;
      }
     }
     assert(ok);extensions++;
    }
   }
   if(v===0)break;
  }
  games++;
 }
}
function mul(a,b){let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&4)a^=7;}return c;}
for(let n=0;n<=3;n++){
 const M=1<<n;
 for(let f=0;f<(1<<M);f++){
  for(const a of [2,3]){
   let v=0;
   for(let x=0;x<M;x++)for(let y=0;y<M;y++)if((f>>x&1)&&((x^y)===M-1)){
    let t=1;for(let i=0;i<n;i++){t=mul(t,x>>i&1?a:1^a);t=mul(t,y>>i&1?a:1^a);}
    v^=t;
   }
   assert(v===(pc(f)&1));paired++;
  }
  let v=0n;for(let x=0;x<M;x++)for(let y=0;y<M;y++)if((f>>x&1)&&((x^y)===M-1))v+=2n**BigInt(pc(x)+pc(y));
  assert(v===BigInt(pc(f))*2n**BigInt(n));paired++;
 }
}
const result={games,certs,extensions,paired,discrepancies:0};
console.log(result);
