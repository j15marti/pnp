function check(){
const pop=x=>{let n=0;for(;x;x&=x-1)n++;return n};
function ok(b,m){if(!b)throw Error(m)}
let games=0,decodes=0,strategies=0,seedChecks=0,mle=0,traceChecks=0,cnfSets=0;
for(let d=1;d<=8;d++)for(let k=1;k<=d;k++){
 const m=Math.ceil(d/k), masks=Array.from({length:m},(_,j)=>((1<<Math.min(k,d-j*k))-1)<<(j*k)), A=1<<(m-1), U=(1<<d)-1;
 const expected=a=>a|((1^(pop(a)&1))<<(m-1));
 const pattern=z=>masks.reduce((v,h,j)=>v|((pop(z&h)&1)<<j),0);
 const first=(a,zp)=>{let x=expected(a)^zp;for(let j=0;j<m;j++)if(x&(1<<j))return j;return -1};
 let cover=[new Map(),new Map()];
 for(let z=0;z<=U;z++){
  const zp=pattern(z),p=pop(z)&1;
  const root=Array.from({length:A},(_,a)=>a).some(a=>expected(a)===zp);
  ok(root===!!p,"root");games++;
  const a=zp&(A-1);
  const B=Array.from({length:A},(_,a)=>first(a,zp));
  const label=p?String(a):B.join(",");
  cover[p].set(label,(cover[p].get(label)||0)+1);
  const bad=(known,val)=>{
   if(p){for(let j=0;j<m;j++)if((known&masks[j])===masks[j]&&((pop(val&masks[j])&1)!==((expected(a)>>j)&1)))return true}
   else for(let aa=0;aa<A;aa++){let j=B[aa];ok(j>=0,"counterstrategy");if((known&masks[j])===masks[j]&&((pop(val&masks[j])&1)===((expected(aa)>>j)&1)))return true}
   return false;
  };
  let known=0,val=0,payload=[],forced=0;
  for(let i=0;i<d;i++){let h=1<<i;let bad0=bad(known|h,val),bad1=bad(known|h,val|h);ok(!(bad0&&bad1),"both");if(bad0||bad1){let bit=bad0?1:0;ok(bit===((z>>i)&1),"forced");val|=bit*h;forced++}else{let bit=(z>>i)&1;payload.push(bit);val|=bit*h}known|=h}
  ok(val===z&&forced===m,"encoding");
  known=0;val=0;let idx=0;
  for(let i=0;i<d;i++){let h=1<<i,bad0=bad(known|h,val),bad1=bad(known|h,val|h);let bit=bad0?1:bad1?0:payload[idx++];val|=bit*h;known|=h}
  ok(val===z&&idx===payload.length,"decode");decodes++;
 }
 for(const map of cover){ok(map.size===A,"distinct winning objects");for(const count of map.values())ok(count===1<<(d-m),"fiber");strategies+=map.size}
}
for(let d=1;d<=3;d++)for(let k=1;k<=d;k++){
 let U=(1<<(1<<d))-1, sets=new Set([U]), clauses=[];
 for(let coords=1;coords<(1<<d);coords++)if(pop(coords)<=k)for(let v=0;v<(1<<d);v++)if((v&coords)===v){let mask=0;for(let z=0;z<(1<<d);z++)if((z&coords)!==v)mask|=1<<z;clauses.push(mask)}
 for(let c of clauses)for(let s of [...sets])sets.add(s&c);
 let odd=0;for(let z=0;z<(1<<d);z++)if(pop(z)&1)odd|=1<<z;
 for(let s of sets){if((s&odd)===s||(s&(U^odd))===s){ok(pop(s)<=2**(d-d/k)+1e-8,"PPZ");cnfSets++}}
}
const isPrime=p=>{for(let x=2;x*x<=p;x++)if(p%x===0)return false;return p>=2};
let rng=123456789;const rand=n=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng%n};
for(let d=2;d<=14;d++){let P=8*d;while(!isPrime(P))P++;
 for(let k=1;k<=d;k++){let S=[0];while(S.length<k){let j=rand(d);if(!S.includes(j))S.push(j)}
 let cnt=0;for(let a=0;a<P;a++)for(let b=0;b<P;b++){let ri=b;let last=S.slice(1).every(j=>ri>(a*j+b)%P);if(last)cnt++}
 ok(cnt*8*k>=P*P,"seed probability");seedChecks++;
 }}
for(let m=1;m<=4;m++){
 const h=m+1,P=1<<h,poly=[0,0,7,11,19,37][h],M=1<<m;
 function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&P)a^=poly}return r}
 function pow(a,b){let r=1;for(;b;b>>=1,a=mul(a,a))if(b&1)r=mul(r,a);return r}
 const inv=a=>{ok(a!==0,"inverse");return pow(a,P-2)};
 function E(z,t){let sum=0;for(let i=0;i<M;i++)if((z>>i)&1){let v=1;for(let j=0;j<m;j++)v=mul(v,(i>>j)&1?t[j]:1^t[j]);sum^=v}return sum}
 function tr(a){let b=0;for(let j=0;j<h;j++){b^=a;a=mul(a,a)}ok(b===0||b===1,"trace");return b}
 const zs=m<=3?Array.from({length:1<<M},(_,z)=>z):Array.from({length:80},()=>rand(1<<M));
 for(let z of zs)for(let x=0;x<P;x++){
  let actual=0;for(let i=0;i<M;i++)if((z>>i)&1)actual^=pow(x,i);
  let got;
  if(x===1){got=(E(z,Array(m).fill(2))>>m)&1}
  else {let t=[],den=1;for(let j=0;j<m;j++){let w=pow(x,1<<j);den=mul(den,1^w);t.push(mul(w,inv(1^w)))}got=mul(E(z,t),den)}
  ok(actual===got,"MLE one probe");mle++;
  for(let y=0;y<P;y++){let e=0;for(let i=0;i<M;i++)if((z>>i)&1)e^=tr(mul(y,pow(x,i)));ok(e===tr(mul(y,got)),"trace seed");traceChecks++}
 }
}
return {games,decodes,strategies,seedChecks,mle,traceChecks,cnfSets,failures:0}
}
console.log(JSON.stringify(check(),null,2));
