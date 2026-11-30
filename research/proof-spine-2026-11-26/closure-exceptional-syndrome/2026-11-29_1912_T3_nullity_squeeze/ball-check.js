
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
let F=[],k=3;for(let [l,y] of [[1,2],[-1,3]])for(let z of [y,-y]){F.push(...S([l,z,z],k+1,k+2,k+3));k+=3}
const n=15;
const occ=(F,a)=>F.map(c=>c.reduce((s,l)=>s+ +(((a>>(Math.abs(l)-1))&1)===(l>0?1:0)),0));
const energy=(F,a)=>occ(F,a).filter(v=>v===0).length;
const ass=(v,m)=>{if(!v)throw Error(m)};
let a=0;while(energy(F,a)!==1)a++;
let truth=l=>((a>>(Math.abs(l)-1))&1)===(l>0?1:0),bad=F.findIndex(c=>!c.some(truth)),G;
for(let l of F[bad]){let j=F.findIndex(c=>c.includes(-l)&&c.filter(truth).length>=2);if(j>=0){let H=F.map(c=>c.slice());H[bad]=H[bad].map(t=>t===l?-t:t);H[j]=H[j].map(t=>t===-l?-t:t);if(new Set(H.map(c=>c.slice().sort((a,b)=>a-b).join(','))).size===H.length){G=H;break}}}
ass(G,"neighbor");
function rank(F){let B=new Map();for(let c of F){let v=c.reduce((a,l)=>a^(1<<(Math.abs(l)-1)),0);while(v){let p=31-Math.clz32(v);if(B.has(p))v^=B.get(p);else {B.set(p,v);break;}}}return B.size}
function check(F,label){
let pos=Array(n).fill(0),neg=Array(n).fill(0);for(const c of F){ass(new Set(c.map(Math.abs)).size===3,"distinct");for(let l of c)(l>0?pos:neg)[Math.abs(l)-1]++}
ass(pos.every(v=>v===2)&&neg.every(v=>v===2),"balance");ass(new Set(F.map(c=>c.slice().sort((a,b)=>a-b).join(','))).size===F.length,"unique");
let d=n-rank(F),energies=Array.from({length:2**n},(_,a)=>energy(F,a)),guards=[[]];for(let i=0;i<n;i++){guards.push([i]);for(let j=i+1;j<n;j++)guards.push([i,j])}
let cells=0,nonempty=0,updates=0,ballChecks=0;
for(const g of guards){let counts=Array.from({length:2**g.length},()=>Array(F.length+1).fill(0));for(let a=0;a<2**n;a++){let tag=0;for(let j=0;j<g.length;j++)tag|=((a>>g[j])&1)<<j;counts[tag][energies[a]]++;updates++}
for(let c of counts){let cum=0,eMax=-1,eMin=-1;for(let e=0;e<c.length;e++){if(c[e]){nonempty++;eMax=e;if(eMin<0)eMin=e;ass(BigInt(c[e])**4n>=1n<<BigInt(Math.max(0,d-3*g.length-5*e)),"exact");}cum+=c[e];if(cum){nonempty++;ass(BigInt(cum)**4n>=1n<<BigInt(Math.max(0,d-3*g.length+3*eMax)),"cumulative");}if(cum){let q=Math.min(n-g.length,Math.floor((e-eMin)/2)),b=1n,v=1n;for(let j=1;j<=q;j++){v=v*BigInt(n-g.length-j+1)/BigInt(j);b+=v;}ass(BigInt(cum)>=b,"Hamming ball");ballChecks++;}cells+=2;}}}
let hist=Array(F.length+1).fill(0);for(let e of energies)hist[e]++;
ass(label==="UNSAT"?hist[0]===0:hist[0]>0,"paired label");
return {label,d,hist,cells,nonempty,updates,ballChecks,assignments:energies.length};
}
const result=[check(F,"UNSAT"),check(G,"SAT")];



console.log(JSON.stringify(result,null,2));
