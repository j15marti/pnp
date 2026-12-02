console.log((function test(){
let seed=1234567, rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>24), bit=()=>rand()&1;
const xor=(...ps)=>{let s=new Set;for(let p of ps)for(let m of p)s.has(m)?s.delete(m):s.add(m);return [...s]};
const mul=(a,b)=>xor(...a.flatMap(i=>b.map(j=>[i|j])));
const ev=(p,x)=>p.reduce((z,m)=>z^Number((x&m)===m),0);
const sub=(p,vs)=>xor(...p.map(m=>vs.reduce((a,v,i)=>m&(1<<i)?mul(a,v):a,[0])));
const v=i=>[1<<i], pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
function solve(rows,m,n){ // affine equations on m parameters then n unknowns
 let a=rows.map(p=>p.reduce((s,t)=>s^(t===0?1:t<<1),0)), piv=[],j=0;
 for(let i=0;i<n;i++){let b=1<<(m+i+1),k=a.findIndex((r,k)=>k>=j&&(r&b));if(k<0)continue;[a[j],a[k]]=[a[k],a[j]];for(let l=0;l<a.length;l++)if(l!==j&&(a[l]&b))a[l]^=a[j];piv.push(i);j++}
 const unpack=(r)=>Array.from({length:m+n+1},(_,i)=>i).filter(i=>r&(1<<i)).map(i=>i?1<<(i-1):0);
 let free=Array.from({length:n},(_,i)=>i).filter(i=>!piv.includes(i)), vs=Array.from({length:m},(_,i)=>v(i)).concat(Array(n));
 free.forEach((i,j)=>vs[m+i]=v(m+j));
 piv.forEach((i,j)=>vs[m+i]=xor(...unpack(a[j]^(1<<(m+i+1))).map(t=>t===0?[0]:vs[Math.log2(t)])));
 return {vs,guards:a.slice(piv.length).map(unpack),f:free.length};
}
function chars(p,n){let pair=p.find(m=>pop(m)===2);if(!pair){if(p.some(m=>m!==0))return 0n;return (p.includes(0)?-1n:1n)*(1n<<BigInt(n))}let i=pair&-pair,j=pair^i;let A=p.filter(m=>(m&i)&&!(m&j)).map(m=>m^i),B=p.filter(m=>(m&j)&&!(m&i)).map(m=>m^j),C=p.filter(m=>!(m&pair));return 2n*chars(xor(C,mul(A,B)),n-2)}
function count(aff,qs,m){let s=solve(aff,0,m);if(s.guards.some(p=>p.includes(0)))return 0n;let q=qs.map(p=>sub(p,s.vs)),ans=0n;for(let z=0;z<(1<<q.length);z++)ans+=chars(xor(...q.filter((_,i)=>z&(1<<i))),s.f);return ans/(1n<<BigInt(q.length))}
function condition(low,m,u,n){let cs=[];for(let z=1;z<(1<<low.length);z++){let p=xor(...low.filter((_,i)=>z&(1<<i))),a=Array.from({length:n},(_,i)=>p.filter(t=>t&(1<<(m+u+i))).map(t=>t^(1<<(m+u+i)))), q=p.filter(t=>t<(1<<(m+u)));let s=solve(a,m,u),r=sub(q,s.vs),l=[],bad=false;for(let i=0;i<s.f;i++)for(let j=i+1;j<s.f;j++)if(r.includes((1<<(m+i))|(1<<(m+j))))bad=true;for(let i=0;i<s.f;i++)l.push(r.filter(t=>t&(1<<(m+i))).filter(t=>pop(t & ~((1<<m)-1))===1).map(t=>t^(1<<(m+i))));cs.push({guard:s.guards,aff:l,q:r.filter(t=>t<(1<<m)),bad})}return cs}
function aggregate(cs,m){function go(i,aff,qs){if(i===cs.length)return count(aff,qs,m);let c=cs[i],a=aff.concat(c.guard);return go(i+1,aff,qs)-go(i+1,a,qs)+(c.bad?0n:go(i+1,a.concat(c.aff),qs.concat([c.q])))}return go(0,[],[])}
let cases=0,rows=0,outer=0,nontrivial=0;
for(let t=0;t<120;t++){let m=3,u=2,ell=1+t%2,a=ell+(t%3!==0?1:0),n=a>ell?2*a:3,N=m+u+n;
let mon=[];for(let i=0;i<N;i++){mon.push(1<<i);for(let j=i+1;j<N;j++)if(i<m+u||j<m+u)mon.push((1<<i)|(1<<j))}mon.push(0);
let low=Array.from({length:ell},()=>mon.filter(()=>rand()%5===0)),all=low.slice();if(a>ell)all.push(xor(mon.filter(()=>rand()%5===0),Array.from({length:a},(_,i)=>(1<<(m+u+2*i))|(1<<(m+u+2*i+1)))));
let cs=condition(low,m,u,n),good=0;
for(let x=0;x<(1<<m);x++){let ok=true;for(let y=0;y<(1<<u);y++){let xy=x|(y<<m),l=false,h=false;for(let b=0;b<(1<<n);b++){let p=xy|(b<<(m+u));if(low.every(q=>!ev(q,p)))l=true;if(all.every(q=>!ev(q,p)))h=true}if(l!==h)throw Error("rank gap");ok&&=h;rows++}
let pred=cs.every(c=>!c.guard.every(p=>!ev(p,x))||(!c.bad&&c.aff.every(p=>!ev(p,x))&&!ev(c.q,x)));if(pred!==ok)throw Error("guard");good+=Number(ok);outer++}
if(aggregate(cs,m)!==BigInt(good))throw Error("count");if(good>0&&good<(1<<m))nontrivial++;cases++}
return {cases,rows,outer,nontrivial,discrepancies:0}
})());
