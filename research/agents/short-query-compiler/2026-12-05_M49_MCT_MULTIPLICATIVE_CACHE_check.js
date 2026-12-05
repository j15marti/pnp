/* M49-MCT finite semantic checker; run with Node.js. */
const text = console.log;
(function check(){
 const assert=(c,m)=>{if(!c)throw Error(m)};
 const par=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const tuples=(m,d)=>{let a=[[]];for(let i=0;i<d;i++)a=a.flatMap(x=>Array.from({length:m},(_,j)=>[...x,j+1]));return a};
 const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
 let stats={priority:0,degree:0,cover:0,field:0,rank:0};
 for(let h=2;h<=5;h++)for(let d=1;d<=2;d++){
  const n=h*d,mask=(1<<h)-1,tab=[];
  for(let x=0;x<1<<n;x++){let p=1;for(let j=0;j<d;j++){let v=(x>>(j*h))&mask,b=0,prefix=1;for(let i=0;i<h;i++){b|=prefix<<i;prefix&=1^((v>>i)&1)}p&=par(v&b);stats.priority++}tab.push(p)}
  let anf=tab.slice();for(let i=0;i<n;i++)for(let x=0;x<1<<n;x++)if(x>>i&1)anf[x]^=anf[x^(1<<i)];
  assert(anf[(1<<n)-1]===1,"full degree");stats.degree++;
 }
 for(let d=1;d<=3;d++){
  const xs=tuples(3,d),ws=xs,full=(1n<<BigInt(xs.length))-1n;
  const rows=ws.map(w=>xs.reduce((a,x,i)=>x.every((v,j)=>par(v&w[j]))?a|(1n<<BigInt(i)):a,0n));
  let best=rows.length;const dfs=(i,k,u)=>{stats.cover++;if(u===full){best=Math.min(best,k);return}if(k>=best-1||i===rows.length)return;for(let j=i;j<rows.length;j++)if((u|rows[j])!==u)dfs(j+1,k+1,u|rows[j])};dfs(0,0,0n);
  assert(best>=Math.ceil(2*Math.pow(1.5,d-1)),"cover lower");assert(best<=(d===1?2:d===2?3:6),"cover upper");
  text({h:2,d,exact_min_bank:best});
 }
 // GF(2^ell) using fixed verified small irreducible moduli, exhaustive for these small controls.
 for(const [h,d,l,poly] of [[2,2,5,0b100101],[3,2,5,0b100101],[2,3,6,0b1000011]]){
  const q=1<<l;
  const mul=(a,b)=>{let v=0;while(b){if(b&1)v^=a;b>>=1;a<<=1;if(a&q)a^=poly}return v};
  for(let a=1;a<q;a++){let yes=false;for(let b=1;b<q;b++)if(mul(a,b)===1){yes=true;break}assert(yes,"field inverse")}
  for(const x of tuples((1<<h)-1,d)){
   let found=false;
   for(let a=0;a<q&&!found;a++){
    let powers=[1];for(let i=1;i<h*d;i++)powers.push(mul(powers[i-1],a));
    let P=x.map((v,j)=>powers.slice(j*h,(j+1)*h).reduce((z,w,i)=>z^((v>>i&1)?w:0),0));
    let sums=new Set([0]);for(let u of P)sums=new Set([...sums,...[...sums].map(v=>v^u)]);
    if(sums.size!==(1<<d))continue;stats.rank++;
    for(let b=0;b<q;b++)if(P.every(v=>mul(b,v)&1)){
     for(let j=0;j<d;j++){let mask=0;for(let i=0;i<h;i++)mask|=(mul(b,powers[j*h+i])&1)<<i;assert(par(mask&x[j])===1,"decoded mask")}
     found=true;break;
    }
   }
   assert(found,"seed coverage");stats.field++;
  }
 }
 text(stats);
 return stats;
})();
