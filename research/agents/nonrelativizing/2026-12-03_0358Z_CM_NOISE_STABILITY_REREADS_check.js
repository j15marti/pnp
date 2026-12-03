/* Exact integer regression checks; node 2026-12-03_0358Z_CM_NOISE_STABILITY_REREADS_check.js */
function checker(){
const assert=(v,msg)=>{if(!v)throw Error(msg)};
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
const code=(m,r)=>{let mon=[];for(let i=0;i<1<<m;i++)if(pop(i)<=r)mon.push(i);let basis=mon.map(j=>{let z=0;for(let i=0;i<1<<m;i++)if((i&j)===j)z|=1<<i;return z});let c=[0];for(let b of basis)c.push(...c.map(x=>x^b));return c};
let seed=123456789;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const parts=n=>{let out=[],a=[0];function rec(k){if(k===n){out.push(a.slice());return}for(let j=0;j<=Math.max(...a)+1;j++){a.push(j);rec(k+1);a.pop()}}rec(1);return out};
let count={trees:0,leaf_pairs:0,state_partitions:0,noise_inequalities:0,local_soundness:0,decoder_checks:0};
function run(m,r,t,trees,exhaust){
let n=1<<m,C=code(m,r),CS=new Set(C),L=1<<t;
for(let tree of trees){
 count.trees++;
 const path=x=>{let j=1,a=0;for(let z=0;z<t;z++){let p=tree[j];a|=1<<p;j=2*j+((x>>p)&1)}return [j-L,a]};
 let masks=Array(L),values=Array(L);for(let a=0;a<L;a++){let j=1,mask=0,v=0;for(let z=t-1;z>=0;z--){let p=tree[j];assert(!(mask&(1<<p)),"repeated");let bit=(a>>z)&1;mask|=1<<p;v|=bit<<p;j=2*j+bit}masks[a]=mask;values[a]=v}
 let orig=C.map(x=>[x,...path(x)]);let hist=Array(L).fill(0);for(let [x,a,A] of orig)hist[a]++;assert(hist.every(h=>h*L===C.length),"uniform leaves");
 let matrices=[];
 for(let den of [2,4,8]){
 let J=Array.from({length:L},()=>Array(L).fill(0));let full=C.length*den**t;
 for(let [x,a,A] of orig){let bits=[];for(let i=0;i<n;i++)if(A&(1<<i))bits.push(i);
 for(let z=0;z<L;z++){let flip=0;for(let i=0;i<t;i++)if((z>>i)&1)flip|=1<<bits[i];let b=path(x^flip)[0];J[a][b]+=(den-1)**(t-pop(z))}}
 for(let a=0;a<L;a++)for(let b=0;b<L;b++){
 let shared=masks[a]&masks[b],h=pop(shared),diff=pop((values[a]^values[b])&shared);
 let expected=full*(den-1)**(h-diff)/(L*2**(t-h)*den**h);
 assert(J[a][b]===expected,"noise coupling");count.leaf_pairs++;
 }
 matrices.push({den,J,full});
 }
 let ps=exhaust?parts(L):Array.from({length:15},()=>Array.from({length:L},()=>rand(4))).concat([Array.from({length:L},(_,i)=>i),Array(L).fill(0)]);
 for(let p of ps){
 count.state_partitions++;
 let groups=new Map();for(let a=0;a<L;a++){if(!groups.has(p[a]))groups.set(p[a],[]);groups.get(p[a]).push(a)}
 let known=new Map();for(let [s,as] of groups){let a=as[0],K=masks[a],v=values[a];for(let b of as)K&=masks[b]&~(v^values[b]);known.set(s,[K,v&K])}
 if(exhaust){for(let x=0;x<1<<n;x++){let a=path(x)[0],[K,v]=known.get(p[a]);assert(CS.has((x&~K)|v)===CS.has(x),"decoder");count.decoder_checks++}}
 for(let {den,J,full} of matrices){
 let diag=0,collision=0;for(let a=0;a<L;a++)for(let b=0;b<L;b++)if(p[a]===p[b])collision+=J[a][b];
 let cnum=0;for(let [s,as] of groups)cnum+=as.length**2;
 assert(collision*L**2*den**t>=full*(cnum*den**t+(L**2-cnum)*(den-2)**t),"Fourier bound");
 let overlapSum=0;for(let a=0;a<L;a++){let [K]=known.get(p[a]);let u=pop(masks[a]&~K);overlapSum+=(den-1)**u*den**(t-u)}
 assert(collision*L<=full*L-full*overlapSum/den**t+full*L*(den-1)**t/den**t,"global causal bound");
 count.noise_inequalities++;
 for(let [s,as] of groups){let mass=as.length;let coll=0,over=0;for(let a of as){let [K]=known.get(s);let u=pop(masks[a]&~K);over+=(den-1)**u*den**(t-u);for(let b of as)coll+=J[a][b]}
 assert(coll*L**2*den**t>=full*(mass**2*den**t+(mass*L-mass**2)*(den-2)**t),"per state lower");
 assert(coll*L*den**t<=full*(mass*den**t-over+mass*(den-1)**t),"per state upper");count.local_soundness++;
 }
 }
 }
 }
}
let trees=[];for(let a=0;a<8;a++)for(let b=0;b<8;b++)if(a!==b)for(let c=0;c<8;c++)if(a!==c)trees.push([0,a,b,c]);
run(3,1,2,trees,true);
trees=[];for(let z=0;z<16;z++){let tree=[0];for(let i=1;i<8;i++){let used=[];for(let j=i>>1;j;j>>=1)used.push(tree[j]);let options=Array.from({length:16},(_,v)=>v).filter(v=>!used.includes(v));tree[i]=options[rand(options.length)]}trees.push(tree)}
run(4,2,3,trees,false);return count;
}
console.log(JSON.stringify(checker(),null,2));
