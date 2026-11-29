function weightedTests(){
const basis=rows=>{let B=new Map();for(let w of rows){while(w){let p=w&-w;if(B.has(p))w^=B.get(p);else{B.set(p,w);break}}}return B},reduce=(B,w)=>{while(w){let p=w&-w;if(!B.has(p))return false;w^=B.get(p)}return true};
function hull(A,B,I,t){let M=new Map(),N=new Map(),g=[],eligible=0,reads=0;
for(let [rows,groups] of [[A,M],[B,N]])for(let x of rows){reads++;let k=x.w&I;if(!groups.has(k))groups.set(k,{rows:[],min:x});let q=groups.get(k);q.rows.push(x);if(x.c<q.min.c)q.min=x}
for(let [k,X] of M){let Y=N.get(k);if(!Y||X.min.c+Y.min.c>t)continue;let p=X.min.w|Y.min.w;g.push(p);for(let x of X.rows){reads++;if(x.c+Y.min.c<=t){g.push(x.w|Y.min.w);eligible++}}for(let y of Y.rows){reads++;if(y.c+X.min.c<=t){g.push(y.w|X.min.w);eligible++}}}
if(!g.length)return {empty:true,reads,eligible,gen:0};
return {empty:false,p:g[0],D:basis(g.map(x=>x^g[0])),reads,eligible,gen:g.length}}
let seed=9901;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
let checked=0,empty=0,strict=0;for(let i=0;i<500;i++){
let A=[],B=[],t=rand()%13;for(let w=0;w<16;w++){if(rand()%5)A.push({w:BigInt(w),c:rand()%10});if(rand()%5)B.push({w:BigInt((w&3)|((w&12)<<2)),c:rand()%10})}
let J=[],all=[];for(let x of A)for(let y of B)if((x.w&3n)===(y.w&3n)){all.push(x.w|y.w);if(x.c+y.c<=t)J.push(x.w|y.w)}
let H=hull(A,B,3n,t);if(H.empty!==!J.length)throw Error("empty");if(J.length){let D=basis(J.map(x=>x^J[0]));if(H.D.size!==D.size||!reduce(D,H.p^J[0])||[...H.D.values()].some(w=>!reduce(D,w)))throw Error("hull");if(D.size<basis(all.map(x=>x^all[0])).size)strict++}else empty++;checked++}
let families=[];for(let k of [2,4,6,8,10,12]){
let A=[],B=[],a=1n<<2n,b=1n<<BigInt(k+3);for(let s=0;s<4;s++)for(let w=0;w<2**k;w++)for(let z=0;z<2;z++){
let pref=Number(s===3),base=BigInt(s);A.push({w:base|(z?a:0n)|(BigInt(w)<<3n),c:Number(z!==pref)});B.push({w:base|(z?b:0n)|(BigInt(w)<<BigInt(k+4)),c:Number(z!==pref)})}
let h0=hull(A,B,3n,0),h1=hull(A,B,3n,1),eq=w=>Boolean(w&a)===Boolean(w&b);
if(h0.empty||!eq(h0.p)||[...h0.D.values()].some(w=>!eq(w))||!([...h1.D.values()].some(w=>!eq(w))))throw Error("family");
let zeroWitness=A[0].w|B[0].w,oneWitness=A[0].w|B[1].w;if(!eq(zeroWitness)||eq(oneWitness)||A[0].c+B[1].c!==1)throw Error("witness");
families.push({k,rows:A.length+B.length,zeroEnergyRank:h0.D.size,oneBudgetRank:h1.D.size,zeroGen:h0.gen,oneGen:h1.gen,eligiblePairsAtZero:4*4**k,allCompatiblePairs:16*4**k,checkedRowVisits:h0.reads+h1.reads,oppositeOutputExactMin:1})}
return {checked,empty,strict,families}
}
console.log(JSON.stringify(weightedTests(),null,2));
