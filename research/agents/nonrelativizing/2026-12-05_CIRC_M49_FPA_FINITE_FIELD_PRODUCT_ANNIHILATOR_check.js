function main(){
const mod={1:3,2:7,3:11,4:19};
function field(h){const q=1<<h; const mul=(a,b)=>{let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&q)a^=mod[h]}return r}; const sq=x=>mul(x,x);const tr=x=>{let s=0;for(let j=0;j<h;j++){s^=x;x=sq(x)}if(s!==0&&s!==1)throw Error("trace");return s};return {h,q,mul,sq,tr}}
let seed=391; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function check(b,msg){if(!b)throw Error(msg)}
function vectors(q,m){return Array.from({length:q**m},(_,i)=>Array.from({length:m},()=>{let x=i%q;i=Math.floor(i/q);return x}))}
function orbit(F,t){let a=t.slice(),o=[];for(let j=0;j<F.h;j++){o.push(a);a=a.map(F.sq)}return o}
function lam(F){for(let x=0;x<F.q;x++)if(F.tr(x)===1)return x;throw Error("trace pairing")}
function evalP(F,alpha,t){let a=alpha.slice(),l=lam(F),s=0;for(let j=0;j<F.h;j++){let p=l;for(let i=0;i<t.length;i++)p=F.mul(p,t[i]^a[i]);s^=p;a=a.map(F.sq);l=F.sq(l)}return s}
function evalTable(F,vals,t){let s=0;for(let x=0;x<vals.length;x++)if(vals[x]){let p=1;for(let j=0;j<t.length;j++)p=F.mul(p,((x>>j)&1)?t[j]:t[j]^1);s^=p}return s}
function greedy(F,points,m){let rows=points.flatMap(t=>orbit(F,t)),alpha=[];for(let j=0;j<m;j++){let hist=Array(F.q).fill(0);for(let t of rows)hist[t[j]]++;let v=hist.indexOf(Math.max(...hist));alpha.push(v);rows=rows.filter(t=>t[j]!==v)}check(rows.length===0,"greedy coverage");return alpha}
function dict(F,m){let out=new Set([0n]);for(let t of vectors(F.q,m))for(let l=1;l<F.q;l++){let mask=0n;for(let x=0;x<2**m;x++){let p=l;for(let j=0;j<m;j++)p=F.mul(p,((x>>j)&1)?t[j]:t[j]^1);if(F.tr(p))mask|=1n<<BigInt(x)}out.add(mask)}return out}
let interpolation=0, parity=0, greedyCases=0, zeroReplies=0, hitTests=0, dictionaryCases=0, blockChecks=0;
for(let h=1;h<=4;h++){let F=field(h);for(let m=1;m<=5;m++){for(let z=0;z<40;z++){let a=Array.from({length:m},()=>rand(F.q));let table=vectors(2,m).map(x=>evalP(F,a,x));check(table.every(x=>x===0||x===1),"Boolean");check(table.reduce((x,y)=>x^y,0)===1,"odd parity");parity++;let t=Array.from({length:m},()=>rand(F.q));check(evalP(F,a,t)===evalTable(F,table,t),"canonical");interpolation++}}
for(let m=1;m<=18;m++){let q=BigInt(F.q),num=q**BigInt(m),den=BigInt(h)*(q-1n)**BigInt(m);let k=Number((num-1n)/den);k=Math.min(k,80);if(k===0)continue;for(let z=0;z<12;z++){let pts=Array.from({length:k},()=>Array.from({length:m},()=>rand(F.q)));let a=greedy(F,pts,m);greedyCases++;for(let t of pts){check(evalP(F,a,t)===0,"vanishing");zeroReplies++}}}
}
let F=field(2);
for(let m=1;m<=4;m++){let pts=vectors(4,m);for(let t of pts){let hits=0;for(let a of pts)if(evalP(F,a,t)!==0)hits++;check(hits<=2*3**m,"union bound");hitTests++}}
for(let m=1;m<=5;m++){let A=dict(F,m),D=2**m,P=(1n<<BigInt(D))-1n;let lower=Math.ceil((4/3)**m/2-1e-12);if(lower>=2)check(!A.has(P),"one-query parity");if(lower>=3)for(let x of A)check(!A.has(x^P),"two-query parity");dictionaryCases++}
let m=5,A=dict(F,m),P=(1n<<32n)-1n;for(let x of A){check(!A.has(x^P),"disjoint shifted dictionaries");blockChecks++}
let pts=Array.from({length:11},()=>Array.from({length:11},()=>rand(4)));let alpha=greedy(F,pts,11);check(pts.every(t=>evalP(F,alpha,t)===0),"m=11 conjecture counterexample");
let bounds=[4,8,11,12,16,24,32].map(m=>({m,lower:Number((4n**BigInt(m)+2n*3n**BigInt(m)-1n)/(2n*3n**BigInt(m)))}));
return {interpolation,parity,greedyCases,zeroReplies,hitTests,dictionaryCases,blockChecks,bounds,assertionFailures:0};
}
console.log(JSON.stringify(main(),null,2));
