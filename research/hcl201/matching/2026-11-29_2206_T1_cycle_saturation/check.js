function main(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const truth=(l,x)=>l>0?x[l-1]:1-x[-l-1],bad=(F,x)=>F.reduce((s,C)=>s+Number(!C.some(l=>truth(l,x))),0);
 let local=0;for(let a=0;a<8;a++){let e=5;for(let b=0;b<8;b++){let x=[...Array.from({length:3},(_,i)=>(a>>i)&1),...Array.from({length:3},(_,i)=>(b>>i)&1)];e=Math.min(e,bad(S([1,2,3],4,5,6),x));local++}assert(e===Number(a===0),"S energy");}
 let rows=[];
 for(const L of [3,4,8,16,32])for(const yes of [false,true]){
 const n0=6*L*L,n=n0+30,F=[],v=(i,j,k)=>6*(((i+L)%L)*L+(j+L)%L)+k;
 for(let i=0;i<L;i++)for(let j=0;j<L;j++)for(let k=1;k<=6;k++){
 const p=[4,5,6,1,2,3][k-1],q=[v(i-1,j,3),v(i,j+1,4),v(i+1,j,1),v(i,j-1,2),v(i,j,6),v(i,j,5)][k-1];F.push([v(i,j,k),-v(i,j,p),-q]);}
 for(let i=0;i<n0;i+=6)F.push([i+1,i+2,i+3],[i+4,i+5,i+6]);
 const [x1,z1,y1,x2,z2,y2]=Array.from({length:6},(_,i)=>n0+i+1);
 F[n0]=[z1,2,3];
 const ext=[[x2,1,z1],[x1,-z1,-z1],[-x1,y1,y1],[-x1,-y1,-y1],[x1,z2,yes?-z2:z2],[x2,-z2,yes?z2:-z2],[-x2,y2,y2],[-x2,-y2,-y2]];
 const x=Array(n0).fill(1).concat(Array(6).fill(0));
 for(let j=0;j<8;j++){let a=n0+7+3*j,C=S(ext[j],a,a+1,a+2),best=6,word=null;for(let t=0;t<8;t++){let b=Array.from({length:3},(_,i)=>(t>>(2-i))&1),e=bad(C,x.concat(b));if(e<best){best=e;word=b}}x.push(...word);F.push(...C)}
 assert(x.length===n&&bad(F,x)===Number(!yes),"root witness");
 const counts=Array.from({length:n+1},()=>[0,0]),keys=new Set();
 for(const C of F){assert(new Set(C.map(Math.abs)).size===3,"distinct");const key=C.slice().sort((a,b)=>a-b).join(",");assert(!keys.has(key),"unique");keys.add(key);for(const l of C)counts[Math.abs(l)][Number(l<0)]++}
 assert(3*F.length===4*n&&counts.slice(1).every(a=>a[0]===2&&a[1]===2),"balance");
 const owner=new Map();let blocks=0;for(let i=0;i<L*L;i++)for(const j of (i===0?[1]:[1,2])){owner.set(6*i+j+1,blocks);owner.set(6*i+j+4,blocks);blocks++} // first cell: pair 2,5; others 2,5 and 3,6
 let checks=0;for(const C of F){let ids=[...new Set(C.map(l=>owner.get(Math.abs(l))).filter(v=>v!==undefined))];let s=C.some(l=>truth(l,x));for(let m=0;m<1<<ids.length;m++){const t=C.some(l=>Boolean(truth(l,x))!==Boolean(m&(1<<ids.indexOf(owner.get(Math.abs(l)))) && ids.includes(owner.get(Math.abs(l)))));assert(s===t,"independent flips");checks++}}
 assert(blocks===2*L*L-1,"block count");
 const piv=new Map();let xor=0;for(const C of F){let a=C.reduce((z,l)=>z|(1n<<BigInt(Math.abs(l)-1)),0n);while(a){let p=a.toString(2).length-1;if(!piv.has(p)){piv.set(p,a);break}a^=piv.get(p);xor++}}
 assert(n-piv.size===4,"nullity");
 const N=8*(`p cnf ${n} ${F.length}\n`+F.map(C=>C.join(" ")+" 0\n").join("")).length;
 rows.push({L,yes,n,N,blocks,checks,xor,nullity:4})
 }
 return {local,rows};
}
console.log(JSON.stringify(main(),null,2));
