function run(){
 const ok=(p,m)=>{if(!p)throw Error(m)};
 function rng(seed){let s=seed>>>0;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return s>>>0}}
 function source(d,seed){const n=3**d, v=Array.from({length:n},(_,i)=>Array.from({length:d},(_,j)=>Math.floor(i/3**j)%3)), set=new Map();
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let k=0;for(let z=0;z<d;z++)k+=((6-v[i][z]-v[j][z])%3)*3**z;let c=[i+1,j+1,k+1].sort((a,b)=>a-b);set.set(c.join(","),c)}
 const r=rng(seed);return {n,cs:[...set.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]).map(c=>c.map(x=>(r()&1)?x:-x))}
 }
 function prove(n,cs){let nodes=0;
 function rec(a){nodes++;const units=[];let counts;
 for(;;){let changed=false,open=false;counts=Array.from({length:n+1},()=>[0,0]);for(let j=0;j<cs.length;j++){let c=cs[j];if(c.some(l=>a[Math.abs(l)]===(l>0?1:0)))continue;open=true;let u=c.filter(l=>a[Math.abs(l)]===-1);if(u.length===0)return {units,conflict:j};if(u.length===1){let l=u[0];a[Math.abs(l)]=l>0?1:0;units.push([j,l]);changed=true}else for(let l of u)counts[Math.abs(l)][l>0?1:0]+=u.length===2?10:1}if(!open)return null;if(!changed)break}
 let v=0,best=-1;for(let i=1;i<=n;i++)if(a[i]===-1){let [x,y]=counts[i],s=x*y+x+y;if(s>best){best=s;v=i}}ok(v>0,"branch");
 const left=a.slice(),right=a.slice();left[v]=0;right[v]=1;let l=rec(left);if(l===null)return null;let r=rec(right);if(r===null)return null;return {units,v,children:[l,r]}}
 return {proof:rec(new Int8Array(n+1).fill(-1)),nodes}}
 function verify(n,cs,proof){let nodes=0,units=0,leaves=0;
 function rec(a,p){nodes++;ok(p!==null,"missing proof");const val=l=>{let t=a[Math.abs(l)];return t===-1?-1:Number(t===(l>0?1:0))};
 for(let [j,l] of p.units){ok(cs[j].includes(l)&&val(l)===-1&&cs[j].filter(x=>x!==l).every(x=>val(x)===0),"bad unit");a[Math.abs(l)]=l>0?1:0;units++}
 if(p.conflict!==undefined){ok(cs[p.conflict].every(l=>val(l)===0),"bad conflict");leaves++;return}
 ok(a[p.v]===-1&&p.children.length===2,"bad branch");for(let i=0;i<2;i++){let b=a.slice();b[p.v]=i;rec(b,p.children[i])}}
 rec(new Int8Array(n+1).fill(-1),proof);return {nodes,units,leaves}}
 function gram(n,cs,full){const g=n,vs=Array.from({length:n+1},(_,i)=>[[i,2]]), pairs=new Set();let local=0;
 for(let c of cs){for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){let p=[Math.abs(c[i]),Math.abs(c[j])].sort((a,b)=>a-b).join(",");ok(!pairs.has(p),"not linear");pairs.add(p)}
 const [a,b,z]=c;vs.push([[Math.abs(a)-1,-Math.sign(a)],[Math.abs(b)-1,-Math.sign(b)],[Math.abs(z)-1,Math.sign(z)],[g,1]]);
 for(let h=0;h<16;h++){let s=Array.from({length:4},(_,i)=>(h>>i&1)?1:-1),[A,B,C,G]=s;const e=(x,y,z)=>Number(x===y&&y===z);let mn=Math.min(e(A,B,1)+e(-1,C,G),e(A,B,-1)+e(1,C,G));ok(mn===Number(A===G&&B===G&&C===G),"grain min");local++}}
 const q=vs.length,M=new Int8Array(q*q);
 for(let i=0;i<q;i++)for(let j=i;j<q;j++){let dot=0;for(let [k,x] of vs[i])for(let [l,y] of vs[j])if(k===l)dot+=x*y;M[i*q+j]=M[j*q+i]=dot;ok(i!==j||dot===4,"unit vector");if(i>=n+1&&j>i)ok(dot>=0&&dot<=2,"aux pair")}
 for(let i=0;i<cs.length;i++){let [a,b,c]=cs[i],u=n+1+i;const D=(x,y)=>Math.sign(x)*Math.sign(y)*M[(Math.abs(x)-1)*q+Math.abs(y)-1];ok(4+D(a,b)+D(a,u+1)+D(b,u+1)===0,"NAE1");ok(4+D(-(u+1),c)+D(-(u+1),g+1)+D(c,g+1)===0,"NAE2")}
 let triples=0;if(full)for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){let a=M[i*q+j];for(let k=j+1;k<q;k++){let b=M[i*q+k],c=M[j*q+k];ok(4+a+b+c>=0&&4+a-b-c>=0&&4-a+b-c>=0&&4-a-b+c>=0,"triangle");triples++}}
 return {vectors:q,pairs:q*(q-1)/2,local,triples}}
 const {n,cs}=source(4,1);ok(cs.length===1080,"line count");const r=rng(4),p=cs.map((_,i)=>i);for(let i=p.length-1;i>0;i--){let j=r()%(i+1);[p[i],p[j]]=[p[j],p[i]]}
 const proofs=[],stats=[];for(let j=0;j<3;j++){let ids=p.filter((_,i)=>i%3===j),sub=ids.map(i=>cs[i]);let res=prove(n,sub);ok(res.proof!==null,"expected UNSAT");let checked=verify(n,sub,res.proof);ok(checked.nodes===res.nodes,"node count");proofs.push({ids,proof:res.proof});stats.push(checked)}
 const small=source(3,1),smallGram=gram(small.n,small.cs,true),largeGram=gram(n,cs,false);
 const sat=source(2,1);sat.cs=sat.cs.map(c=>c.map(Math.abs));ok(sat.cs.every(c=>c.some(l=>l>0)),"SAT control");
 return {n,clauses:cs.length,stats,smallGram,largeGram,satControl:{n:sat.n,clauses:sat.cs.length},proofs};
}
const r=run(); const {proofs,...stats}=r; console.log(JSON.stringify(stats,null,2));
