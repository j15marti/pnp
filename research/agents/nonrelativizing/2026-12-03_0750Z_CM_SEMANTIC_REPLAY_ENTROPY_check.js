'use strict';
function check(){
let count={trees:0,thresholds:0,entropy:0,windows:0,balanced:0,parity:0};
function ok(a,msg){if(!a)throw Error(msg)}
function trees(A){let out=[null];for(let i of A){let t=trees(A.filter(j=>j!==i));for(let l of t)for(let r of t)out.push([i,l,r]);}return out}
function run(t,x){let ans="";while(t){let b=(x>>t[0])&1;ans+=b;t=t[b+1]}return ans}
let seed=31007;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function test(n,states,ts){
 let groups=new Map(),recs=[];let M=2**n;
 for(let x=0;x<M;x++){let s=states[x],a=run(ts[s],x);let key=JSON.stringify([s,a]);groups.set(key,(groups.get(key)||0)+1);recs.push({s:s.length,q:a.length})}
 let F=Math.max(...groups.values()),m=n,slack=Math.log2(F);
 for(let s of new Set(states)){let v=[...new Set(Array.from({length:M},(_,x)=>states[x]===s?run(ts[s],x):null).filter(x=>x!==null))];for(let a of v)for(let b of v)if(a!==b)ok(!b.startsWith(a),"prefix");}
 for(let b=0;b<=2*n+3;b++){let observed=recs.filter(v=>v.s+v.q<=b).length;ok(observed<=F*(b+1)*2**b,"threshold");count.thresholds++}
 let S=Math.max(...recs.map(z=>z.s)),Q=Math.max(...recs.map(z=>z.q));ok(M<=F*(2**(S+1)-1)*2**Q,"cap");
 let counts=new Map();for(let s of states)counts.set(s,(counts.get(s)||0)+1);let H=0;for(let k of counts.values())H-=k/M*Math.log2(k/M);let avg=recs.reduce((p,v)=>p+v.q,0)/M;ok(H+avg+slack>=m-1e-9,"entropy");count.entropy++;count.trees++;
}
let ts=trees([0,1,2]);for(let t of ts){for(let a=0;a<8;a++){let states=Array.from({length:8},(_,x)=>((x&a).toString(2).split("1").length-1)%2?"1":"");test(3,states,{"":t,"1":ts[(a*31+17)%ts.length]})}}
function rt(A){if(!A.length||rand(5)===0)return null;let i=A[rand(A.length)],B=A.filter(j=>j!==i);return [i,rt(B),rt(B)]}
for(let z=0;z<1200;z++){let n=2+rand(7),labels=["","0","1","00","01","10","11"],states=Array.from({length:2**n},()=>labels[rand(labels.length)]),ts={};for(let a of labels)ts[a]=rt(Array.from({length:n},(_,i)=>i));test(n,states,ts)}
for(let n=1;n<=10;n++)for(let s=0;s<=n;s++)for(let passes=2;passes<=6;passes++){
 let L=n*passes,probe=Array.from({length:L},(_,i)=>(i%n>=s)?i%n:-1),sum=0;for(let j=n;j<=L-n;j++){let q=new Set(probe.slice(j,j+n).filter(a=>a>=0)).size;ok(s+q===n,"window tight");sum+=q;count.windows++}ok(sum<=n*probe.slice(n).filter(a=>a>=0).length,"double count");
}
for(let n=2;n<=8;n++)for(let s=0;s<n;s++)for(let x=0;x<2**n;x++){let pivot=(x>>s)&1,par=Array.from({length:s},(_,i)=>((x>>i)&1)^pivot);let y=0;for(let i=0;i<n;i++)y|=(i<s?par[i]^pivot:(x>>i)&1)<<i;ok(x===y,"parity recovery");count.parity++}
function clauses(x){return [[x?-1:1,2,3],[x?1:-1,-2,-3],[1,2,-3],[-1,-2,3]]}
for(let n=1;n<=8;n++)for(let x=0;x<2**n;x++){
 for(let i=0;i<n;i++){let f=clauses((x>>i)&1),v=[0,0,1,0];for(let a=1;a<=3;a++){ok(f.flat().filter(j=>j===a).length===2,"pos");ok(f.flat().filter(j=>j===-a).length===2,"neg");}ok(f.every(c=>new Set(c.map(Math.abs)).size===3&&c.some(j=>j>0?v[j]:!v[-j])),"witness");let g=clauses(1-((x>>i)&1));ok(JSON.stringify(f.slice(2))===JSON.stringify(g.slice(2)),"fixed word");ok(f[0][0]===-g[0][0]&&f[1][0]===-g[1][0],"paired");count.balanced++}
}
return count;
}
console.log(JSON.stringify(check(),null,2));
