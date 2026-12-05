/* Finite exact controls and seeded sketch trials. Run with node. Not an asymptotic proof. */
(function main(){
 const assert=(v,m)=>{if(!v)throw Error(m)};
 const pop=x=>{let c=0;while(x){x&=x-1;c++}return c};
 const gf=(a,b,k,poly)=>{let c=0;while(b){if(b&1)c^=a;b>>>=1;a<<=1;if(a&(1<<k))a^=poly}return c};
 const masks=(n,k)=>Array.from({length:1<<n},(_,x)=>x).filter(x=>pop(x)===k);
 const E=Array.from({length:16},(_,x)=>x).filter(x=>!(pop(x)&1));
 const O=Array.from({length:16},(_,x)=>x).filter(x=>pop(x)&1);
 let fiber=0, witness=0, maxfiber=0, maxcnt=0;
 for(let a=1;a<256;a++){
  const A=E.filter((x,i)=>(a>>i)&1);
  let valid=true;
  for(const y of O){
   const lists=masks(4,3);
   const failing=lists.map(S=>A.find(x=>!((x^y)&S)));
   const exact=failing.some(x=>x===undefined);
   if(!exact){
    valid=false;
    const W=[...new Set(failing)];
    assert(W.length<=lists.length,"witness size");
    for(const S of lists){assert(W.some(x=>!((x^y)&S)),"miss witness");witness++}
   }
   fiber++;
  }
  if(valid){if(A.length>maxfiber){maxfiber=A.length;maxcnt=0}if(A.length===maxfiber)maxcnt++}
 }
 assert(maxfiber===6&&maxcnt===4,"BCT base");
 let separation=0;
 for(const x of E)for(const z of E)if(x!==z){
  let bit=(x^z)&-(x^z),y=x^bit;
  assert(pop(y)%2===1&&((x^y)&(z^y))===0,"two-source disjointness");separation++
 }
 let sharp=0; const n0=6,k0=3,y0=1,L0=masks(n0,k0);
 const A0=L0.map(S=>y0^(((1<<n0)-1)^S));
 for(const S of L0){assert(A0.filter(x=>!((x^y0)&S)).length===1,"sharp list witness");sharp++}
 assert(A0.every(x=>pop(x)%2===0),"even sharp witness");
 let isol=0,root=0,minRate=1;
 for(let D=1;D<256;D++){
  let d=pop(D),l=Math.ceil(Math.log2(2*d)),good=0;
  for(let a=0;a<16;a++)for(let b=0;b<16;b++){
   let cnt=0;for(let i=0;i<8;i++)if((D>>i)&1)cnt+=((gf(a,i,4,0x13)^b)&((1<<l)-1))===0;
   good+=cnt===1;
  }
  assert(good>=32,"pairwise isolation floor");minRate=Math.min(minRate,good/256);isol++;
  for(let c=0;c<8;c++)if(D!==(1<<c)){
   let Z=D^(1<<c),rts=0;
   for(let r=0;r<16;r++){let p=1,v=0;for(let i=0;i<8;i++){if((Z>>i)&1)v^=p;p=gf(p,r,4,0x13)}rts+=v===0}
   assert(rts<=31-Math.clz32(Z),"root degree");root++;
  }
 }
 let st=0x20261205;const rnd=()=>{st^=st<<13;st^=st>>>17;st^=st<<5;return st>>>0};
 const n=32,R=16,h=4,L=6,K=8,poly=0x11b;
 function seeds(){return Array.from({length:R},()=>({a:rnd()&255,b:rnd()&255,z:Array.from({length:h},()=>rnd()&255)}))}
 function sketch(x,ss){return ss.map(({a,b,z})=>{
  let rows=Array.from({length:L},()=>Array(h+2).fill(0)),power=Array(h).fill(1);
  for(let i=0;i<n;i++){
   let hash=gf(a,i,K,poly)^b;
   if(x[i])for(let l=0;l<L;l++)if(!(hash&((1<<l)-1))){
    rows[l][0]^=1;rows[l][1]^=i;for(let j=0;j<h;j++)rows[l][j+2]^=power[j];
   }
   for(let j=0;j<h;j++)power[j]=gf(power[j],z[j],K,poly);
  }return rows
 })}
 function pow(a,e){let z=1;while(e){if(e&1)z=gf(z,a,K,poly);a=gf(a,a,K,poly);e>>>=1}return z}
 function candidate(S,ss){for(let j=0;j<R;j++)for(let l=0;l<L;l++){
  let [b,i,...v]=S[j][l];if(b&&i<n&&v.every((x,k)=>x===pow(ss[j].z[k],i)))return i
 }return -1}
 let pairs=0,linear=0,fail=0,probeSum=0,worst=0;
 for(let test=0;test<400;test++){
  let x=Array(n).fill(0);for(let i=0;i<n;i+=4){for(let j=0;j<3;j++)x[i+j]=rnd()&1;x[i+3]=x[i]^x[i+1]^x[i+2]}
  let y=x.slice();if(test%3===0)y[rnd()%n]^=1;else{for(let i=0;i<n;i++)if((rnd()%4)===0)y[i]^=1;let all=true;for(let i=0;i<n;i+=4)if(y[i]^y[i+1]^y[i+2]^y[i+3])all=false;if(all)y[0]^=1}
  let ss=seeds(),A=sketch(x,ss),B=sketch(y,ss),D=sketch(x.map((v,i)=>v^y[i]),ss);
  for(let j=0;j<R;j++)for(let l=0;l<L;l++)for(let k=0;k<h+2;k++){assert((A[j][l][k]^B[j][l][k])===D[j][l][k],"linear merge");linear++}
  let c=candidate(D,ss),p=c<0?0:1;
  if(c<0||x[c]===y[c]){
   fail++;let i=0;while(!(y[i]^y[i+1]^y[i+2]^y[i+3]))i+=4;
   c=i+3;for(let j=i;j<i+3;j++){p++;if(x[j]!==y[j]){c=j;break}}
  }
  assert(x[c]!==y[c]&&p<=4,"verified fallback");probeSum+=p;worst=Math.max(worst,p);pairs++;
 }
 const output={fiber,witness,maxfiber,maxcnt,separation,sharp,isol,root,minRate,pairs,linear,fail,probeSum,worst,assertionFailures:0};
 if(typeof console!=="undefined")console.log(JSON.stringify(output));
 return output
})();
