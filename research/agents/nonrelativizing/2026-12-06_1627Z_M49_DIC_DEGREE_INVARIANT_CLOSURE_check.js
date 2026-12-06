// M49-DIC finite checker. No external dependencies.
function runDIC(){
let checks=0, counts={maps:0,dual:0,hardness:0};
const ck=(x)=>{checks++;if(!x)throw Error("assertion "+checks)};
const pc=x=>{let n=0;while(x){x&=x-1;n++}return n};
function features(m,k){const mon=Array.from({length:1<<m},(_,i)=>i).filter(i=>pc(i)<=k);return Array.from({length:1<<m},(_,x)=>mon.reduce((v,u,i)=>v|((x&u)===u?1n<<BigInt(i):0n),0n))}
function reduce(v,B){for(const w of B){let p=1n<<BigInt(w.toString(2).length-1);if(v&p)v^=w}return v}
function add(v,B){v=reduce(v,B);if(!v)return false;B.push(v);B.sort((a,b)=>a>b?-1:a<b?1:0);return true}
function hull(B,E){let h=0n;for(let x=0;x<E.length;x++)if(!reduce(E[x],B))h|=1n<<BigInt(x);return h}
function closure(F,E,start){let B=[];add(E[start],B);let log=[];while(true){let found=false;for(let z=0;z<E.length;z++)if(!reduce(E[z],B)&&reduce(E[F[z]],B)){log.push(z);add(E[F[z]],B);found=true;break}if(!found)return {B,log,H:hull(B,E)}}}
for(let m=1;m<=2;m++){let n=1<<m;for(let k=0;k<=m;k++){let E=features(m,k);let closed=[];for(let mask=1;mask<1<<n;mask++){let B=[];for(let x=0;x<n;x++)if(mask>>x&1)add(E[x],B);if(hull(B,E)===BigInt(mask))closed.push(mask)}
for(let f=0;f<n**n;f++){let F=Array.from({length:n},(_,i)=>Math.floor(f/n**i)%n);for(let z=0;z<n;z++){let r=closure(F,E,z), B=[];add(E[z],B);for(let x of r.log){ck(!reduce(E[x],B));ck(add(E[F[x]],B))}ck(hull(B,E)===r.H);ck(r.log.length<E[0].toString(2).length+E.length);let best=(1<<n)-1;for(let mask of closed){if(!(mask>>z&1))continue;if(F.every((y,x)=>!(mask>>x&1)||(mask>>y&1)))best&=mask}ck(BigInt(best)===r.H);for(let bad=0;bad<1<<n;bad++)ck((r.H&BigInt(bad))===0n===closed.some(mask=>(mask>>z&1)&&!(mask&bad)&&F.every((y,x)=>!(mask>>x&1)||(mask>>y&1))));counts.maps++}}}}
for(let m=1;m<=4;m++)for(let k=0;k<=m;k++){let E=features(m,k),n=E.length,min=n+1;for(let mask=1;mask<1<<n;mask++){let v=0n;for(let x=0;x<n;x++)if(mask>>x&1)v^=E[x];if(!v){ck(k<m);ck(pc(mask)>=2**(k+1));min=Math.min(min,pc(mask))}counts.dual++}ck(min===(k<m?2**(k+1):n+1))}
for(let k=1;k<=2;k++)for(let tt=0;tt<16;tt++){let s=2+k+1, n=1<<s, E=features(s+1,k),orbit=Array.from({length:n},(_,x)=>x).filter(x=>pc(x)<=k), next=new Map(orbit.map((x,i)=>[x,orbit[(i+1)%orbit.length]])), F=Array.from({length:2*n},(_,x)=>x>=n?x:next.has(x)?next.get(x):((x>>2)===(1<<(k+1))-1&&(tt>>(x&3)&1)?n:0));let r=closure(F,E,0);ck((r.H>>BigInt(n))===0n===(tt===0));let h=closure(F,features(s+1,k+1),0);ck((h.H>>BigInt(n))===0n);let x=0;for(let i=0;i<orbit.length;i++){ck(x<n&&pc(x)<=k);x=F[x]}ck(x===0);counts.hardness++}
return {checks,counts}}

if(typeof console!=='undefined')console.log(JSON.stringify(runDIC()));
