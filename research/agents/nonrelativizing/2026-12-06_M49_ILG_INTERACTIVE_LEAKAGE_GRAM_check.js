// M49-ILG finite replay and posterior Gram checker; Node.js, no dependencies.
const assert=(v)=>{if(!v)throw Error("assertion failed")};
const D=7,r=3,Q=9,g=2,h=1;
const pc=x=>{let s=0;while(x){s+=x&1;x>>>=1}return s};
const bit=(x,j)=>(x>>j)&1;
const rows=[0,1,2].map(j=>{let a=0;for(let c=1;c<=7;c++)a|=bit(c,j)<<(c-1);return a});
const V=y=>rows.reduce((s,m,j)=>s|((pc(y&m)&1)<<j),0);
const mask=q=>q%8;
const chi=(v,q)=>1-2*(pc(v&mask(q))&1);
let e=0;for(let v=0;v<8;v++)for(let z=0;z<v;z++){let n=0;for(let q=0;q<Q;q++)n+=chi(v,q)*chi(z,q);e=Math.max(e,Math.abs(n))}
let subsets=[];for(let S=0;S<128;S++)if(pc(S)===2)subsets.push(S);
let groupsChecked=0,posteriorChecks=0,coverageChecks=0,cases=0;
for(let seed=0;seed<40;seed++){
 const outgoing=y=>bit((y*(seed+3))^(y>>2),1);
 const inbound=(q,o)=>(bit(q,seed%3)^o);
 const tag=(y,l)=>outgoing(y)|((pc((y^((y*13)>>>2))&(127-seed)) + l*bit(y,4)&1)<<1);
 const early=(a,l)=>(a*3+l+seed)%D;
 const addr=(a,l,b,q)=>(a+b*3+q*2+l+seed)%D;
 const out=(a,l,b,q,val)=>1-2*((a^l^b^q^val^(seed>>1))&1);
 let direct=0,covered=0,mass=0,energy=0;
 for(let y=0;y<128;y++)for(let q=0;q<Q;q++){
  let l=inbound(q,outgoing(y)),a=tag(y,l),b=bit(y,early(a,l)),j=addr(a,l,b,q);
  let ans=out(a,l,b,q,bit(y,j));direct+=ans*chi(V(y),q);
  let count=0;for(let S of subsets)if(bit(S,j))count++;
  assert(count===6);coverageChecks++;
 }
 for(let S of subsets)for(let l=0;l<2;l++){
  let map=new Map();
  for(let y=0;y<128;y++){let a=tag(y,l),b=bit(y,early(a,l)),val=y&S,key=[a,b,val].join(",");
   if(!map.has(key))map.set(key,{a,b,val,n:Array(8).fill(0)});map.get(key).n[V(y)]++}
  let pmax=0;
  for(let {a,b,val,n} of map.values()){
   let signs=[],hc=0;for(let q=0;q<Q;q++){let j=addr(a,l,b,q);let x=(inbound(q,a&1)===l&&bit(S,j))?out(a,l,b,q,bit(val,j)):0;signs.push(x);hc+=x*x}
   let m=Array(8).fill(0);for(let v=0;v<8;v++)for(let q=0;q<Q;q++)m[v]+=signs[q]*chi(v,q);
   let nn=n.reduce((x,y)=>x+y,0),max=Math.max(...n),sq=n.reduce((x,y,v)=>x+y*m[v]*m[v],0);
   assert(sq<=hc*(Q*max+e*nn));groupsChecked++;
   pmax+=max;mass+=nn*hc;covered+=n.reduce((x,y,v)=>x+y*m[v],0);
   if(hc)energy+=sq/(hc*Q);
  }
  assert(pmax<=2**g*2**(D-r));posteriorChecks++;
 }
 assert(covered===6*direct);assert(mass===6*128*Q);
 let rho=6/subsets.length,c=direct/(128*Q);
 assert(rho*c*c<=2**h*(2**(g-r)+e/Q)+1e-12);
 assert(energy/(128*subsets.length)<=2**h*(2**(g-r)+e/Q)+1e-12);cases++;
}
for(let a of rows)assert(pc(a)===4);
for(let z=1;z<8;z++){let m=0;rows.forEach((a,j)=>{if(bit(z,j))m^=a});assert(pc(m)===4)}
const result={cases,groupsChecked,posteriorChecks,coverageChecks,assertionFailures:0,epsilonNumerator:e,epsilonDenominator:Q};
if(typeof console!=="undefined")console.log(JSON.stringify(result));
