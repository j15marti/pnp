function checker(){
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 const bit=(x,i)=>(x>>i)&1;
 const par=x=>pop(x)&1;
 let upper=0,leaf=0,affine=0,nonlinear=0,gate=0;
 function recover(n,t,b,x,y){
  const K=(t+1)*2**b;
  let l=0,r=0;
  for(let j=0;j<n;j+=K){let end=Math.min(n,j+K),p=0;for(let i=j;i<end;i++)p^=bit(x^y,i);if(p){l=j;r=end;break}}
  let raw=0,alg=0;
  for(let j=0;j<b&&r-l>t+1;j++){let mid=l+Math.min(r-l,Math.ceil((r-l)/(2*(t+1)))*(t+1));if(mid>=r)mid=l+Math.ceil((r-l)/2);
    let p=0;for(let i=l;i<mid;i++)p^=bit(x^y,i);alg++;if(p)r=mid;else l=mid}
  if(r-l>t+1)throw Error("partition");
  for(let i=l;i<r-1;i++){raw++;if(bit(x^y,i))return [i,raw,alg]}return [r-1,raw,alg];
 }
 for(let n=1;n<=8;n++)for(let t=0;t<=3;t++)for(let b=0;b<=3;b++)for(let x=0;x<2**n;x++)if(!par(x))for(let y=0;y<2**n;y++)if(par(y)){
  const [i,q,a]=recover(n,t,b,x,y);if(!bit(x^y,i)||q>t||a>b)throw Error("upper");upper++;
 }
 let seed=123456789;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function tree(n,t,b){if(!t&&!b||rand(5)===0)return {i:rand(n)};if(t&&(!b||rand(2)===0))return {r:rand(n),ch:[tree(n,t-1,b),tree(n,t-1,b)]};return {a:rand(2**n),ch:[tree(n,t,b-1),tree(n,t,b-1)]}}
 function run(T,x){while(T.ch)T=T.ch[T.r!==undefined?bit(x,T.r):par(x&T.a)];return T.i}
 function lists(T,y,S){if(!T.ch){S.add(T.i);return}if(T.r!==undefined){S.add(T.r);lists(T.ch[bit(y,T.r)],y,S)}else for(const u of T.ch)lists(u,y,S)}
 for(let n=1;n<=7;n++)for(let t=0;t<=3;t++)for(let b=0;b<=3;b++)for(let z=0;z<30;z++){let T=tree(n,t,b),y=rand(2**n),S=new Set;lists(T,y,S);if(S.size>(t+1)*2**b)throw Error("leaf cap");for(let x=0;x<2**n;x++){if(bit(x^y,run(T,x))&&![...S].some(i=>bit(x^y,i)))throw Error("hit");leaf++}}
 // Exhaustively test one-batch affine criterion for every nonempty affine subset of F2^3 and F2^4.
 for(let n=1;n<=4;n++){const N=2**n;for(let mask=1;mask<2**N;mask++){let A=[];for(let x=0;x<N;x++)if(bit(mask,x))A.push(x);if(A.includes(0))continue;const V=new Set(A.map(x=>x^A[0]));if(![...V].every(x=>[...V].every(y=>V.has(x^y))))continue;
 for(let w=0;w<=2;w++){let can=false;
  const check=qs=>{const buckets=new Map;for(const x of A){let z=0;for(let i=0;i<qs.length;i++)z|=par(x&qs[i])<<i;buckets.set(z,(buckets.get(z)??(N-1))&x)}return [...buckets.values()].every(z=>z!==0)};
  if(w===0)can=check([]);if(w===1)for(let a=0;a<N&&!can;a++)can=check([a]);if(w===2)for(let a=0;a<N&&!can;a++)for(let b=0;b<N&&!can;b++)can=check([a,b]);
  let cert=false;for(let v=1;v<N;v++)if(pop(v)<=w+1&&A.every(x=>par(x&v)))cert=true;
  if(can!==cert)throw Error("affine criterion");affine++;
 }
 }}
 // Non-affine fiber four singleton mismatches: a 2-bit parity batch identifies all, but no width-3 blocker.
 const A=[1,2,4,8];if(![...Array(16).keys()].filter(v=>pop(v)<=3).every(v=>A.some(x=>(x&v)===0)))throw Error("nonlinear closure");
 const labels=A.map(x=>par(x&10)+2*par(x&12));if(new Set(labels).size!==4)throw Error("nonlinear lookup");nonlinear++;
 // Root gate with no probes/cache: 2-bit data, 2-bit witness, leading marker; anchor plus witness fibers.
 for(let F=0;F<16;F++){const C=[0];for(let a=0;a<4;a++)if(bit(F,a))for(let x of [0,3])C.push(16+(a<<2)+x);
 let possible=true;for(let y=0;y<32;y++)if(!C.includes(y)){let common=31;for(let x of C)common&=x^y;if(common===0)possible=false;
 const i=Array.from({length:5},(_,i)=>i).find(i=>bit(y,i));for(let x of C)if(!bit(x^y,i)){if(x===0||!bit(F,(x>>2)&3))throw Error("gate witness");gate++}}
 if(possible!==(F===0))throw Error("gate root");}
 return {upper,leaf,affine,nonlinear,gate};
}
console.log(JSON.stringify(checker()));
