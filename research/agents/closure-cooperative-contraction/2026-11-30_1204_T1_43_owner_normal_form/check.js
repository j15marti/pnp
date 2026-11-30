const result=(function independent(){
 const assert=(v,m)=>{if(!v)throw Error(m)},val=(l,w)=>Number((w>>(Math.abs(l)-1))&1)===(l>0?1:0),energy=(F,w)=>F.filter(c=>!c.some(l=>val(l,w))).length;
 let local=0,rows=[],rankchecks=0;
 function grid(L){const n=3*L*L,v=(i,j,a)=>3*(i*L+j)+a+1,F=[];for(let i=1;i<=n;i++)F.push([-i,i%n+1,(i+1)%n+1]);for(let i=0;i<L-1;i++)for(let j=0;j<L;j++)F.push([-v(i,j,1),-v(i+1,j,0),-v(i,j,2)]);for(let j=0;j<L;j++)F.push([-v(0,j,0),-v(L-1,j,1),-v(L-1,j,2)]);return {n,F,v};}
 for(const L of [2,3,4,8,16,32,64]){
  const {n,F,v}=grid(L),pos=new Int8Array(n+1),neg=new Int8Array(n+1),keys=new Set(),edges=new Set();for(const c of F){assert(new Set(c.map(Math.abs)).size===3,"distinct");let key=[...c].sort((a,b)=>a-b).join(",");assert(!keys.has(key),"unique");keys.add(key);for(const l of c)(l>0?pos:neg)[Math.abs(l)]++;let a=c.map(Math.abs).sort((a,b)=>a-b);assert(new Set(a.map(z=>(z-1)%3)).size===3,"periodic");for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)edges.add(a[i]+","+a[j]);}
  assert(F.length*3===4*n,"balance ratio");for(let i=1;i<=n;i++)assert(pos[i]===2&&neg[i]===2,"occurrences");
  for(let i=0;i<L;i++)for(let j=0;j<L;j++){assert(edges.has(v(i,j,0)+","+v(i,j,1))&&edges.has(v(i,j,1)+","+v(i,j,2)),"cell connected");if(i+1<L)assert(edges.has(v(i,j,1)+","+v(i+1,j,0)),"vertical");if(j+1<L)assert(edges.has(v(i,j,2)+","+v(i,j+1,0)),"horizontal");}
  if(n<=192){let P=new Map();for(const c of F){let a=c.reduce((s,l)=>s^(1n<<BigInt(Math.abs(l)-1)),0n);while(a){let k=a.toString(2).length-1;if(P.has(k))a^=P.get(k);else{P.set(k,a);break}}}assert(P.size===n-2,"rank");rankchecks++;}
  // independent fixed-point simultaneous passes, not Python predecessor queue
  if(L<=16)for(const sel of [0,1]){let live=new Uint8Array(n+1).fill(1);live[0]=0;for(const z of [1,2,4,5])live[z]=0;if(!sel)live[3]=0;let pass=0;while(true){let next=live.slice(),chg=false;for(let i=1;i<=n;i++)if(live[i]&&!(sel&&i===3)&&!live[i%n+1]&&!live[(i+1)%n+1]){next[i]=0;chg=true}pass++;live=next;if(!chg)break}assert(live.reduce((a,b)=>a+b)===sel&&live[3]===sel,"peel");let e=F.filter(c=>!c.some(l=>live[Math.abs(l)]===(l>0?1:0))).length;assert(e===sel,"energy");rows.push({L,sel,pass});}
  if(L===2)for(const sel of [0,1]){let count=0,min=99;for(let w=0;w<1<<n;w++){if((w&27)!==0||((w>>2)&1)!==sel)continue;local++;let e=energy(F,w);if(e<min){min=e;count=1}else if(e===min)count++}assert(min===sel&&count===1,"brute");}
 }
 // Independent local enforcer multiplicity audit from BKS pp.3-4.
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];let W=[],rail=[];for(let p=0;p<8;p++){let z=0;for(let q=0;q<8;q++){local++;if(!energy(S([1,2,3],4,5,6),p|(q<<3)))z++}W.push(z)}for(let a=0;a<2;a++){let z=0,F=[...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8)];for(let b=0;b<128;b++){local++;if(!energy(F,a|(b<<1)))z++}rail.push(z)}assert(W.join()==="0,2,2,4,2,4,4,6"&&rail.join()==="0,24","rail weights");
 return {local,rankchecks,rows,enforcer:W,rail};
})();
console.log(JSON.stringify(result,null,2));
