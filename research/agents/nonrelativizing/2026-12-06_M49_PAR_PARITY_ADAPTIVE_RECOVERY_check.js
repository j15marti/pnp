// M49-PAR finite controls. Run node file.js. Exact integer arithmetic.
let checks=0, partitions=0, subsets=0, games=0;
function ok(x){checks++; if(!x) throw Error("assertion "+checks);}
function wt(x){let c=0;while(x){x&=x-1;c++;}return c;}
for(let m=1;m<=4;m++){
 const M=1<<m, all=(1<<M)-1, parity=Array.from({length:M},(_,a)=>{let s=0;for(let y=0;y<M;y++)if(wt(a&y)%2)s|=1<<y;return s;});
 const coord=Array.from({length:m},(_,j)=>parity[1<<j]);
 const B=Array.from({length:m+1},(_,q)=>Array.from({length:M},(_,x)=>x).filter(x=>wt(x)<=q).length);
 // All subsets: one-probe all-parity condition iff every character equals a coordinate or constant up to sign on the cell.
 for(let S=1;S<=all;S++){
  const patterns=new Set([0,S]); for(const c of coord){patterns.add(c&S);patterns.add((~c)&S);}
  const pass=parity.every(v=>patterns.has(v&S)); subsets++;
  if(pass)ok(wt(S)<=2**Math.floor(Math.log2(m+1)));
  const chars=new Set(parity.map(v=>Math.min(v&S,(~v)&S))); ok(wt(S)<=chars.size);
 }
 // Exact coset construction: all nonzero column vectors cover every functional.
 const d=Math.floor(Math.log2(m+1)), columns=Array.from({length:m},(_,j)=>j+1<(1<<d)?j+1:0);
 for(let a=0;a<M;a++){let v=0;for(let j=0;j<m;j++)if(a>>j&1)v^=columns[j];ok(v===0||columns.includes(v));}
 if(m>3)continue;
 const memo=new Map();
 function opt(S,a,q){
  if(!S)return 0; const key=(S*M+a)*(m+1)+q;if(memo.has(key))return memo.get(key);
  let v=Math.abs(wt(S)-2*wt(S&parity[a]));
  if(q)for(const c of coord){let U=S&c,V=S&~c;if(U&&V)v=Math.max(v,opt(U,a,q-1)+opt(V,a,q-1));}
  memo.set(key,v);return v;
 }
 const total=(S,q)=>{let v=0;for(let a=0;a<M;a++)v+=opt(S,a,q);return v;};
 function check(P){
  partitions++;let K=P.length,L=Math.ceil(Math.log2(K));
  for(let q=0;q<=m;q++){
   const b=P.reduce((v,S)=>v+total(S,q),0);
   ok(b*b<=K*B[q]*M**3);
  }
  // Unary prefix-free code lengths 1,2,...,K-1,K-1; singleton length 0.
  const lens=P.map((_,i)=>K===1?0:Math.min(i+1,K-1));
  for(let h=0;h<=m+1;h++){
   let b=0;
   P.forEach((S,i)=>{let q=-1;for(let j=0;j<=m;j++)if(2**lens[i]*B[j]<=2**h)q=j;if(q>=0)b+=total(S,q);});
   ok(b*b<=2**(3*m+h));
  }
 }
 function gen(i,P){if(i===M){check(P);return;}for(let j=0;j<P.length;j++){P[j]|=1<<i;gen(i+1,P);P[j]^=1<<i;}P.push(1<<i);gen(i+1,P);P.pop();}
 gen(0,[]);
}
// One-step affine invariant game: t=bit2,a=bit1,b=bit0.
const domains=[];
for(let S=1;S<256;S+=2){let closed=true;for(let x=0;x<8;x++)for(let y=0;y<8;y++)if((S>>x&1)&&(S>>y&1)&&!(S>>(x^y)&1))closed=false;if(closed)domains.push(S);}
for(let R=0;R<16;R++){
 const r=(a,b)=>R>>(2*a+b)&1, root=[0,1].some(a=>r(a,0)&&r(a,1));
 let admit=false;
 for(const S of domains){
  const aa=[0,1].find(a=>[0,1].every(b=>S>>(4+2*a+b)&1));
  const safety=[0,1,2,3].every(i=>!(S>>(4+i)&1)||r(i>>1,i&1));
  if(aa!==undefined&&safety)admit=true;
  if(!root&&aa!==undefined){const b=[0,1].find(b=>!r(aa,b));ok(b!==undefined&&!!(S>>(4+2*aa+b)&1));}
  games++;
 }
 ok(root===admit);
}
const result={checks,partitions,subsets,games};
if(typeof console!=="undefined")console.log(JSON.stringify(result));
