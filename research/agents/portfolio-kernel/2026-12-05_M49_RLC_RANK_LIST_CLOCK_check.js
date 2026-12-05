// M49-RLC finite checker. Run: node 2026-12-05_M49_RLC_RANK_LIST_CLOCK_check.js
function check(){
 const C={codewords:0,listBounds:0,nearFullBounds:0,overlapControls:0,momentChecks:0,traceRanks:0,gameChecks:0};
 const assert=(x,k)=>{if(!x)throw Error(k);C[k]++};
 const par=x=>{x^=x>>>16;x^=x>>>8;x^=x>>>4;return (0x6996>>>(x&15))&1};
 const mul=(a,b,d,p)=>{let z=0;while(b){if(b&1)z^=a;b>>=1;a<<=1;if(a&(1<<d))a^=p}return z};
 function rank(x,d){let bs=[];for(let j=0;j<d;j++){let v=(x>>>(j*d))&((1<<d)-1);for(let b of bs)v=Math.min(v,v^b);if(v){bs.push(v);bs.sort((a,b)=>b-a)}}return bs.length}
 function gb(n,k){let a=1n,b=1n;for(let i=0;i<k;i++){a*= (1n<<BigInt(n))-(1n<<BigInt(i));b*=(1n<<BigInt(k))-(1n<<BigInt(i))}return a/b}
 function code(d,t,p){let gens=[];for(let j=0;j<t;j++)for(let l=0;l<d;l++){let M=0;for(let col=0;col<d;col++){let x=1<<col;for(let i=0;i<j;i++)x=mul(x,x,d,p);M|=mul(1<<l,x,d,p)<<(col*d)}gens.push(M)}let words=[0];for(let g of gens)words.push(...words.map(v=>v^g));return {gens,words}}
 function overlaps(d,t,p){const {gens,words}=code(d,t,p);const D=d*t,n=1<<(d*d),delta=d-t+1;let piv=[];for(let v of gens){for(let b of piv)v=Math.min(v,v^b);if(v){piv.push(v);piv.sort((a,b)=>b-a)}}if(piv.length!==D)throw Error("dimension");for(let w of words)if(w)assert(rank(w,d)>=delta,"codewords");
  let hist=new Map();for(let x=0;x<n;x++){let c=x;for(let b of piv)c=Math.min(c,c^b);if(!hist.has(c))hist.set(c,Array(d+1).fill(0));hist.get(c)[rank(x,d)]++}
  let ls=Array(d+1).fill(0);for(let h of hist.values()){let acc=0;for(let r=0;r<=d;r++){acc+=h[r];ls[r]=Math.max(ls[r],acc)}}
  for(let r=0;r<=d;r++){let j=Math.min(t,d-r),L=BigInt(ls[r]);assert(L*gb(d-r,j)<=gb(d,j)*(1n<<BigInt(d*(t-j))),"listBounds");assert(L<=4n*(1n<<BigInt(D-j*(d-r))),"listBounds");if(2*r<delta)assert(L===1n,"overlapControls");if(r>=d-t)assert(4n*L>=1n<<BigInt(D-(d-r)**2),"nearFullBounds")}
  return {gens,words,ls};}
 let seed=40249;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 for(let d=1;d<=4;d++)for(let t=1;t<=d;t++)overlaps(d,t,[0,3,7,11,19][d]);
 for(let t=1;t<=2;t++){const {gens,words,ls}=overlaps(2,t,7),M=words.length,D=gens.length,rank1=Array.from({length:16},(_,i)=>i).filter(i=>rank(i,2)===1);
  const tree=r=>r===0||rnd(5)===0?{o:rnd(3)-1}:{q:rank1[rnd(rank1.length)],a:tree(r-1),b:tree(r-1)};
  const evalt=(z,x)=>z.o!==undefined?z.o:evalt(par(z.q&x)?z.b:z.a,x);
  for(let r=0;r<=2;r++)for(let trial=0;trial<300;trial++){let sums=Array(16).fill(0);for(let tape=0;tape<3;tape++)for(let u of words){let g=tree(r);for(let x=0;x<16;x++)sums[x]+=(par(u&x)?-1:1)*evalt(g,x)}let energy=sums.reduce((a,b)=>a+b*b,0);assert(energy<=16*M*9*ls[r],"momentChecks")}
  for(let x=0;x<16;x++){let Y=gens.reduce((a,g,j)=>a|(par(g&x)<<j),0);for(let ui=0;ui<M;ui++){let h=par(words[ui]&x),root=0;for(let c=0;c<M;c++)for(let v=0;v<M;v++){let win=1;for(let j=0;j<D;j++)for(let z=0;z<2;z++){let R=(h&&(((c^Y)>>j&1)===0))||(z!==par(words[v]&x));win&=R?1:0;if(!h)assert((!R)===(z===par(words[v]&x)),"gameChecks")}assert(win===(h&&c===Y?1:0),"gameChecks");root|=win}assert(root===h,"gameChecks")}}
 }
 for(let d of [2,4])for(let e of [1,2,3])for(let trial=0;trial<300;trial++){let u=Array.from({length:d},()=>rnd(1<<e)),v=Array.from({length:d},()=>rnd(1<<e)),lin=rnd(1<<e),A=0;for(let j=0;j<d;j++)for(let i=0;i<d;i++)A|=par(lin&mul(u[i],v[j],e,[0,3,7,11][e]))<<(j*d+i);assert(rank(A,d)<=e,"traceRanks")}
 return C;
}
console.log(JSON.stringify(check(),null,2));
