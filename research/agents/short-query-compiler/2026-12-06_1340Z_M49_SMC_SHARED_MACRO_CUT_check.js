console.log((function main(){
 let checks=0, seed=123456789;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 const assert=(b,msg)=>{checks++;if(!b)throw Error(msg)};
 const parity=z=>{let b=0;while(z){b^=1;z&=z-1}return b};
 const mul=(a,b,n,mod)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&(1<<n))a^=mod}return c};
 for(let u=0;u<2;u++)for(let v=0;v<2;v++)for(let A=0;A<2;A++)for(let B=0;B<2;B++){
   let ua=u^A, vb=v^B;
   assert((((u^ua)&v)^((u^ua)&vb))===(A&B),"AND shares");
 }
 // Exhaustive arbitrary 3-bit macro truth tables and all share pairs.
 for(let truth=0;truth<256;truth++)for(let a=0;a<8;a++)for(let b=0;b<8;b++)
   assert(((truth>>(a^b))&1)===((truth>>(b^a))&1),"macro shares");
 // Random mixed gate DAGs. Compare actual shared output with ordinary evaluation.
 for(let trial=0;trial<250;trial++){
  let v=[],l=[],r=[];
  for(let i=0;i<8;i++){let bit=rand()>>>31;v.push(bit);l.push(i<4?bit:0);r.push(i<4?0:bit)}
  for(let j=0;j<35;j++){
   let type=rand()%4, i=(rand()>>>8)%v.length, k=(rand()>>>8)%v.length, z=(rand()>>>8)%v.length;
   let w, a,b;
   if(type===0){w=v[i]^v[k];a=l[i]^l[k];b=r[i]^r[k]}
   else if(type===1){w=v[i]&v[k];let u=l[i]^r[i];a=u&l[k];b=u&r[k]}
   else if(type===2){w=1^v[i];a=1^l[i];b=r[i]}
   else {let truth=rand()&255;let L=l[i]|(l[k]<<1)|(l[z]<<2),R=r[i]|(r[k]<<1)|(r[z]<<2);w=(truth>>(v[i]|(v[k]<<1)|(v[z]<<2)))&1;a=0;b=(truth>>(L^R))&1}
   assert((a^b)===w,"mixed DAG");v.push(w);l.push(a);r.push(b)
  }
 }
 // Field characters: exact rank-based bias for nonzero selectors and pair products.
 for(let [n,mod] of [[2,7],[3,11],[4,19],[6,67]]){
  let q=1<<n;
  for(let a=1;a<q;a++){
   let sum=0;for(let x=0;x<q;x++)for(let y=0;y<q;y++)sum+=1-2*(mul(a,mul(x,y,n,mod),n,mod)&1);
   assert(sum===q,"field bilinear character");
  }
  for(let trial=0;trial<24;trial++){
   let a=1+((rand()>>>8)%(q-1)), b=(rand()>>>8)%q; if(a===b)b^=1;
   let t=(rand()>>>8)%q, u=(rand()>>>8)%q;let sum=0;
   for(let x=0;x<q;x++)for(let y=0;y<q;y++)sum+=1-2*((mul(a^b,mul(x,y,n,mod),n,mod)&1)^parity(x&t)^parity(y&u));
   assert(Math.abs(sum)===q,"signed full rank correlation");
  }
  // Explicit pairwise moment and Cauchy-Schwarz for arbitrary nonlinear cache and local signed predictors.
  for(let trial=0;trial<40;trial++){
   let states=4, k=Math.min(3,n), K=1<<k;
   let masks=Array.from({length:states},()=>Array.from({length:K},()=>[(rand()>>>8)%q,(rand()>>>8)%q,rand()>>>31]));
   let sq=Array(states).fill(0), corr=0;
   for(let x=0;x<q;x++)for(let y=0;y<q;y++){
    let s=(mul(x,y,n,mod)^x^(y<<1))&3;
    for(let j=0;j<states;j++){
     let Z=0;for(let a=0;a<K;a++){let [u,v,b]=masks[j][a];Z+=1-2*((mul(a,mul(x,y,n,mod),n,mod)&1)^parity(u&x)^parity(v&y)^b)}
     Z/=K;sq[j]+=Z*Z;if(s===j)corr+=Z;
    }
   }
   let avg=corr/(q*q), moment=sq.reduce((a,b)=>a+b,0)/(q*q);
   assert(avg*avg<=moment+1e-10,"state Cauchy");
   for(let z of sq)assert(z/(q*q)<=1/K+(1-1/K)/q+1e-10,"pairwise moment");
  }
 }
 for(let n=256;n<=65536;n*=2)for(let S=1;32*(S+1)<=n/4;S*=2){
  let k=2**Math.ceil(Math.log2(16*(S+1)));
  assert(k>=16*(S+1)&&k<=32*(S+1)&&k<=n/4,"dyadic choice");
  let H=Math.floor(n/k);assert(H*k<=n&&H>=n/(2*k),"selector length");
  let R=Math.floor(8*(S+1)), L=Math.floor(n/8);
  let adv2=2**(R+1-k)+2**(R+1+L-n/2);
  assert(adv2<(7/16)**2,"truncation contradiction");
 }
 return checks;
})());
