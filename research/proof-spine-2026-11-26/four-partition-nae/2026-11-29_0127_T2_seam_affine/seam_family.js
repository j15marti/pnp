function tests(){
let seed=7812;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
const bit=i=>1n<<BigInt(i);
function basis(rows){let B=new Map();for(let x of rows){while(x){let k=x&-x;if(B.has(k))x^=B.get(k);else{B.set(k,x);break}}}return B}
function contains(B,x){while(x){let k=x&-x;if(!B.has(k))return false;x^=B.get(k)}return true}
function grouped(A,B,seam){let a=new Map(),b=new Map(),generators=[],pairs=0,reads=0;
for(let [rows,M] of [[A,a],[B,b]])for(let x of rows){reads++;let k=x&seam;if(!M.has(k))M.set(k,[]);M.get(k).push(x)}
for(let [k,X] of a){let Y=b.get(k);if(!Y)continue;let p=X[0]|Y[0];generators.push(p,...X.slice(1).map(x=>p^x^X[0]),...Y.slice(1).map(y=>p^y^Y[0]));pairs+=X.length*Y.length}
if(!generators.length)return {empty:true,pairs,reads,gen:0};
let p=generators[0],D=basis(generators.map(x=>x^p));return {empty:false,p,D,pairs,reads,gen:generators.length}}
let random=0;for(let i=0;i<250;i++){let A=[],B=[],seam=3n;for(let w=0;w<16;w++){if(rand()>>>30)A.push(BigInt(w));if(rand()>>>30)B.push(BigInt((w&3)|((w&12)<<2)))}let H=grouped(A,B,seam),J=[];for(let x of A)for(let y of B)if((x&seam)===(y&seam))J.push(x|y);if(H.empty!==!J.length)throw Error("emptiness");if(J.length){let D=basis(J.map(x=>x^J[0]));if(H.D.size!==D.size||!contains(D,H.p^J[0])||[...H.D.values()].some(x=>!contains(D,x)))throw Error("hull");}random++}
let family=[];for(let k of [1,2,4,6,8,10,12]){
let A=[],B=[],outA=bit(2),outB=bit(3+k);for(let s=0;s<4;s++)for(let w=0;w<2**k;w++){let v=BigInt(s),f=s===3;A.push(v|(f?outA:0n)|(BigInt(w)<<3n));B.push(v|(f?outB:0n)|(BigInt(w)<<BigInt(4+k)))}
let H=grouped(A,B,3n),localA=basis(A.map(x=>x^A[0])),localB=basis(B.map(x=>x^B[0]));let eq=x=>Boolean(x&outA)===Boolean(x&outB);
if(!eq(H.p)||[...H.D.values()].some(x=>!eq(x))||H.D.size!==2*k+3||localA.size!==k+3||localB.size!==k+3)throw Error("family");
let checked=0;for(let x of A){if(Boolean(x&outA)!==((x&3n)===3n))throw Error("A");checked++}for(let x of B){if(Boolean(x&outB)!==((x&3n)===3n))throw Error("B");checked++}
let brute=0;if(k<=4){for(let x of A)for(let y of B)if((x&3n)===(y&3n)){brute++;if(!eq(x|y)||!contains(H.D,(x|y)^H.p))throw Error("brute")}}
family.push({k,rowsA:A.length,rowsB:B.length,compatiblePairs:H.pairs,generators:H.gen,rankA:localA.size,rankB:localB.size,joinedRank:H.D.size,checkedRows:checked,brutePairs:brute,SATcontrol:eq(0n),UNSATcontrol:"opposite output equality conflicts with checked hull"})
}
return {random,family}
}
console.log(JSON.stringify(tests(),null,2));
