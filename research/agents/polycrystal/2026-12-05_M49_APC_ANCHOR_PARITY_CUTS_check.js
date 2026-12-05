function check(){
const count={anchor:0,tree:0,leafRank:0,weightedLeaf:0,expected:0,sharp:0};
const assert=(x,msg)=>{if(!x)throw Error(msg)};
const pc=x=>{let k=0;for(;x;x&=x-1)k++;return k};
const par=x=>pc(x)%2;
const mul=(a,b)=>{let c=0;while(b){if(b&1)c^=a;b>>=1;a<<=1;if(a&4)a^=7}return c};
const wt=(x,z)=>z.reduce((r,a,i)=>mul(r,(x>>i)&1?a:1^a),1);
const rank=rows=>{let basis=[];for(let x of rows){for(const b of basis)x=Math.min(x,x^b);if(x){basis.push(x);basis.sort((a,b)=>b-a)}}return basis.length};
const Y=(x,D,L)=>{let y=0;for(let i=0;i<D;i++)y|=par((x>>(L*i))&((1<<L)-1))<<i;return y};
const AY=(y,A)=>A.reduce((r,m,i)=>r|(par(y&m)<<i),0);
for(let n=1;n<=3;n++)for(let f=0;f<(1<<(1<<n));f++){
 let value=0;for(let x=0;x<1<<n;x++)if((f>>x)&1)value^=wt(x|((((1<<n)-1)^x)<<n),Array(2*n).fill(2));
 assert(value===par(f),"anchor");count.anchor++;
}
for(let f=0;f<16;f++)for(const z of [[2,2],[0,3],[3,1],[1,0]]){
 let expected=0;for(let x=0;x<4;x++)if(f>>x&1)expected^=wt(x,z);
 // Heap prefix ordering: leftmost first variable is bit 0, then bit 1.
 let solutions=0;
 for(let a=0;a<4**7;a++){
  let h=Array.from({length:7},(_,i)=>(a>>(2*i))&3);
  if(h[0]!==(h[1]^h[2])||h[1]!==(h[3]^h[4])||h[2]!==(h[5]^h[6]))continue;
  if([0,2,1,3].some((x,i)=>h[3+i]!==((f>>x&1)?wt(x,z):0)))continue;
  assert(h[0]===expected,"prefix sum");solutions++;
 }
 assert(solutions===1,"unique tree");count.tree++;
}
for(let D=1;D<=3;D++){let L=2,N=D*L,lim=1<<N;
 for(let a=0;a<1<<D;a++)for(let b=0;b<1<<D;b++){
 let A=[a,b];
 for(let m=0;m<lim;m++){
 let incomplete=0;for(let i=0;i<D;i++)if(((m>>(i*L))&3)!==3)incomplete|=1<<i;
 let r=rank(A.map(x=>x&incomplete));let groups=new Map();
 for(let x=0;x<lim;x++){let key=x&m;let arr=groups.get(key)||[0,0,0,0];arr[AY(Y(x,D,L),A)]++;groups.set(key,arr)}
 for(const arr of groups.values()){let sum=arr.reduce((a,b)=>a+b,0);assert(arr.filter(x=>x>0).length===2**r&&arr.every(x=>!x||x*2**r===sum),"rank fiber");count.leafRank++}
 }
 }
}
let seed=1903721;const rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
for(let it=0;it<1000;it++){
 const D=2,L=2,C=2, U=4,K=1+rand(2),slen=[1,2,3,3],Z=U*4*K,B=it%2?3:1,A=it%3?[1,2]:[3],k=rank(A);
 const H=Array.from({length:16},(_,i)=>i).filter(()=>rand(4)!==0);if(!H.length)H.push(0);
 const zmap=Array.from({length:16*U},()=>rand(Z));
 // Random deterministic adaptive trees: depth bound four. Leaves may stop early.
 const tree=()=>{const make=(depth)=>depth===4||rand(4)===0?{out:rand(1<<A.length),id:0}:{bit:rand(4),l:make(depth+1),r:make(depth+1)};
 let t=make(0),id=0;function label(v){if(v.out!==undefined){v.id=id++;return}label(v.l);label(v.r)}label(t);return t};
 const trees=Array.from({length:Z},tree);
 const final=Array.from({length:16*Z},()=>rand(U));
 const path=(x,z)=>{let v=trees[z],m=0;while(v.out===undefined){m|=1<<v.bit;v=x>>v.bit&1?v.r:v.l}let inc=0;for(let i=0;i<2;i++)if((m>>(2*i)&3)!==3)inc|=1<<i;return {id:v.id,loss:k-rank(A.map(a=>a&inc)),out:v.out}};
 let actual=new Map(),ambient=new Map(),sum=0,success=0;
 for(let z=0;z<Z;z++)for(let x=0;x<16;x++){let h=path(x,z);let key=z+","+h.id;let q=ambient.get(key)||{n:0,loss:h.loss};q.n++;ambient.set(key,q)}
 for(const x of H)for(let u=0;u<U;u++){let z=zmap[x*U+u],h=path(x,z);sum+=slen[Math.floor(z/U)%4]+h.loss;let good=AY(Y(x,D,L),A)===h.out&&pc(final[x*Z+z]^u)<=(B===1?0:1);if(good){success++;let key=z+","+h.id;actual.set(key,(actual.get(key)||0)+1)}}
 for(const [key,v] of actual){let q=ambient.get(key);assert(v*2**(k-q.loss)<=B*q.n,"weighted leaf count");count.weightedLeaf++}
 let t=success/(H.length*U),pi=H.length/16,avg=sum/(H.length*U);
 assert(!t||avg+1e-12>=t*(k+Math.log2(pi*t/(B*K))),"expected bound");count.expected++;
}
for(let D=1;D<=12;D++)for(let s=0;s<=D;s++)for(let L=1;L<=10;L++){assert(s+((D-s)*L)/L===D,"sharp");count.sharp++}
return count;
}
console.log(JSON.stringify(check(),null,2));
