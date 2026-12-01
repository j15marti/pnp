function checker(corpus) {
 let seed=0x20261201;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function toggle(s,m){if(s.has(m))s.delete(m);else s.add(m)}
 function xor(a,b){let s=new Set(a);for(let m of b)toggle(s,m);return s}
 function mul(a,b){let s=new Set;for(let i of a)for(let j of b)toggle(s,i|j);return s}
 function val(q,x){let a=0;for(let m of q)if((m&x)===m)a^=1;return a}
 function project(q,d,v){q=new Set(q);let h=0;while(true){let pair=[...q].find(m=>{let x=m>>>d;return x&&(x&(x-1))});if(pair===undefined)break;let i=pair&-pair,j=pair^i;let L=new Set,R=new Set,U=new Set;for(let m of q){if((m&i)&&(m&j))continue;if(m&i)toggle(L,m^i);else if(m&j)toggle(R,m^j);else toggle(U,m)}q=xor(U,mul(L,R));h++}
 let guards=[];for(let j=d;j<d+v;j++){let s=new Set;for(let m of q)if(m&(1<<j))toggle(s,m^(1<<j));if(s.size)guards.push(s)}
 let phase=new Set([...q].filter(m=>m<(1<<d)));let basis=new Map;for(let g of guards){let a=0;for(let m of g)a^=m||1<<d;while(a){let p=31-Math.clz32(a);if(basis.has(p))a^=basis.get(p);else{basis.set(p,a);break}}}
 return {h,phase,guards:[...basis.values()]};
 }
 function sign(t,y,d){for(let g of t.guards){let a=g&(y|(1<<d)),b=0;while(a){a&=a-1;b^=1}if(b)return 0}return val(t.phase,y)?-1:1}
 function grouped(ts,K){let a=[...ts].sort((x,y)=>x.h-y.h);let gap=Math.ceil(Math.log2(K));for(let i=0;i<a.length;){let j=i+1;while(j<a.length&&a[j].h-a[j-1].h<=gap)j++;let H=a[j-1].h,s=0n;for(let l=i;l<j;l++)s+=BigInt(a[l].s)*(1n<<BigInt(H-a[l].h));if(s)return s>0n?1:-1;i=j}return 0}
 let systems=0,fibers=0,walsh=0,groups=0;
 for(let test=0;test<1000;test++){let d=rand(5),v=1+rand(7),r=1+rand(4),qs=[];for(let j=0;j<r;j++){let q=new Set;if(rand(7)<3)q.add(0);for(let i=0;i<d+v;i++){if(rand(7)<3)q.add(1<<i);for(let k=0;k<i;k++)if(rand(7)<3)q.add((1<<i)|(1<<k))}qs.push(q)}
 let comb=[],proj=[];for(let a=0;a<(1<<r);a++){let q=new Set;for(let j=0;j<r;j++)if(a>>j&1)q=xor(q,qs[j]);comb.push(q);proj.push(project(q,d,v))}
 for(let y=0;y<(1<<d);y++){let count=0;for(let z=0;z<(1<<v);z++)if(qs.every(q=>!val(q,y|(z<<d))))count++;let sum=0n,ts=[];for(let a=0;a<comb.length;a++){let truth=0;for(let z=0;z<(1<<v);z++)truth+=val(comb[a],y|(z<<d))?-1:1;let t=proj[a],s=sign(t,y,d),got=s*2**(v-t.h);if(truth!==got)throw Error("Walsh mismatch");sum+=BigInt(got);ts.push({h:t.h,s});walsh++}
 if(sum!==BigInt(count*(1<<r))||grouped(ts,ts.length)!==(count?1:0))throw Error("fiber mismatch");fibers++}systems++}
 for(let i=0;i<5000;i++){let K=1+rand(32),ts=Array.from({length:K},()=>({h:rand(1000),s:rand(3)-1}));let H=Math.max(...ts.map(t=>t.h)),a=ts.reduce((s,t)=>s+BigInt(t.s)*(1n<<BigInt(H-t.h)),0n);if(grouped(ts,K)!==(a>0n?1:a<0n?-1:0))throw Error("group mismatch");groups++}
 let prism=[];for(let n of [4,6,8,10,12,24,48,96]){let count=0;for(let a=0;a<4;a++){let x=[a&1,a>>1];for(let i=2;i<n;i++)x.push(1^x[i-1]^x[i-2]);if(x.every((b,i)=>b+x[(i+1)%n]+x[(i+2)%n]===1))count++}if(n<=12){let c=0;for(let a=0;a<(1<<n);a++)if(Array.from({length:n},(_,i)=>i).every(i=>((a>>i)&1)+((a>>((i+1)%n))&1)+((a>>((i+2)%n))&1)===1))c++;if(c!==count)throw Error("prism")}prism.push([n,count])}
 let obj=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");let s=obj.dimacs,fnv=2166136261;for(let c of s)fnv=Math.imul(fnv^c.charCodeAt(0),16777619)>>>0;let clauses=s.trim().split("\n").slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));let visits=0;
 function dpll(c){visits++;while(true){if(!c.length)return true;if(c.some(a=>!a.length))return false;let u=c.find(a=>a.length===1);if(!u)break;let l=u[0];c=c.filter(a=>!a.includes(l)).map(a=>a.filter(x=>x!==-l))}let l=c.reduce((a,b)=>a.length<=b.length?a:b)[0];return dpll([...c,[l]])||dpll([...c,[-l]])}
 let sat=dpll(clauses),adapter=0;for(let c of clauses){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)throw Error("clause scope");for(let a=0;a<8;a++){let l=c.map((x,j)=>((a>>j)&1)^(x<0?1:0));let q=z=>((1^l[0])&(1^l[1]))^(z&l[2]);if((q(0)===0||q(1)===0)!==l.some(Boolean))throw Error("adapter");adapter++}}
 if(sat||s.length*8!==obj.encoded_bits_ascii||fnv.toString(16)!==obj.checksum_fnv1a32)throw Error("source check");
 return {systems,fibers,walsh,groups,prism,random40:{bits:s.length*8,fnv:fnv.toString(16),clauses:clauses.length,visits,sat,adapter}};
}
if(require.main===module)console.log(JSON.stringify(checker(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
