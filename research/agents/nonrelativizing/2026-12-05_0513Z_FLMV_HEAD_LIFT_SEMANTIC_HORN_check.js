// AFEC-HLR-1 / SHF-1/2 finite controls, deterministic seed
const assert=(x,m)=>{if(!x)throw Error(m)};
const bit=(x,i)=>(x>>i)&1;
function horn(rs){const s=new Set(),why=new Map();let change=true;while(change){change=false;for(let i=0;i<rs.length;i++){const [a,u]=rs[i];if(!s.has(u)&&a.every(z=>s.has(z))){s.add(u);why.set(u,i);change=true}}}return {sat:!s.has(-1),why}}
function chain(bits,c){return bits.map(([i,val],j)=>({c,pos:val?[i]:[],neg:val?[]:[i],a:j?[j-1]:[],u:j===bits.length-1?-1:j}))}
function proj(rs,b,v,K){const vals=[];for(let x=0;x<1<<b;x++){let ok=true;for(let c=0;c<K;c++){const act=rs.filter(r=>r.c===c&&r.pos.every(i=>bit(x,i))&&r.neg.every(i=>!bit(x,i))).map(r=>[r.a,r.u]);if(!horn(act).sat){ok=false;break}}if(ok)vals.push(x)}return vals}
function meetClosed(P){const S=new Set(P);return P.every(x=>P.every(y=>S.has(x&y)))}
let tables=0,comparisons=0,critical=0,roots=0,random=0,bank=0;
for(const [m,n] of [[1,2],[2,1]]){for(let F=0;F<1<<(1<<(m+n));F++){let rs=[...chain([[m,0],[m+1,0]],0),...chain([[m,1],[m+1,1]],1)],c=2,good=[];for(let y=0;y<1<<m;y++){let ok=true;for(let z=0;z<1<<n;z++){if(!bit(F,y+(z<<m))){ok=false;rs.push(...chain([...Array.from({length:m},(_,i)=>[i,bit(y,i)]),[m,0],[m+1,1]],c++))}}if(ok)good.push(y)}
const P=proj(rs,m+2,m+1,c);for(let x=0;x<1<<(m+2);x++){const y=x&((1<<m)-1),a=bit(x,m),b=bit(x,m+1);assert(P.includes(x)===(a===1&&b===0||a===0&&b===1&&good.includes(y)),"QBF projection");comparisons++}
assert(meetClosed(P)===(good.length===0),"Hornness");tables++}}
for(let b=1;b<=7;b++){const rs=[];for(let y=0;y<1<<b;y++)rs.push(...chain(Array.from({length:b},(_,i)=>[i,bit(y,i)]),y));assert(proj(rs,b,b-1,1<<b).length===0,"empty root");roots++;for(let y=0;y<1<<b;y++)for(let j=0;j<b;j++){const active=rs.filter((r,i)=>r.c===y&&i!==y*b+j).map(r=>[r.a,r.u]);assert(horn(active).sat,"essential record");critical++}const nonempty=rs.filter(r=>r.c!==0);assert(JSON.stringify(proj(nonempty,b,b-1,1<<b))==="[0]","singleton");roots++}
let seed=81291;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let trial=0;trial<1500;trial++){let b=1+rnd(4),v=1+rnd(3),K=1+rnd(3),rs=[];for(let i=0,m=1+rnd(22);i<m;i++){let c=rnd(K),u=rnd(v+1)-1,pos=Array.from({length:b},(_,j)=>j).filter(()=>rnd(4)===0),neg=u===-1&&rnd(2)?[rnd(b)]:[],a=Array.from({length:v},(_,j)=>j).filter(()=>rnd(4)===0);rs.push({c,u,pos,neg,a})}
const lift=rs.map(r=>[[...r.pos,...r.a.map(i=>b+r.c*v+i)],r.u===-1?(r.neg.length?r.neg[0]:-1):b+r.c*v+r.u]);const P=proj(rs,b,v,K);const res=horn(lift);assert(res.sat===(P.length>0),"lift root");
for(let x=0;x<1<<b;x++){const fixed=Array.from({length:b},(_,j)=>bit(x,j)?[[],j]:[[j],-1]);assert(horn(lift.concat(fixed)).sat===P.includes(x),"lift projection");comparisons++}
if(!res.sat){const seen=new Set();function add(u){const i=res.why.get(u);assert(i!==undefined,"reason");if(seen.has(i))return;seen.add(i);for(const a of lift[i][0])add(a)}add(-1);const cs=new Set([...seen].map(i=>rs[i].c));assert(cs.size<=b+1&&seen.size<=b+1+v*Math.min(K,b+1),"support bound");assert(!horn([...seen].map(i=>lift[i])).sat,"core sound");bank++}random++}
console.log(JSON.stringify({tables,comparisons,critical,roots,random,bank,failures:0}));
