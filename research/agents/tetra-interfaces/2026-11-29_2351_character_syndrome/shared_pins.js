function parse(s){let a=s.trim().split(/\n/);return {n:+a[0].split(/\s+/)[2],F:a.slice(1).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1))}}
function spectrum(n,F,pins={}){
 let M=new Map(),bits=Array.from({length:n},(_,i)=>1n<<BigInt(i));let visits=0;
 for(const C of F) for(let j=0;j<(1<<C.length);j++){let mask=0n,c=1;for(let k=0;k<C.length;k++)if(j>>k&1){let v=Math.abs(C[k]);c*=Math.sign(C[k]);if(v in pins)c*=pins[v]?-1:1;else mask^=bits[v-1]}c*=2**(3-C.length);M.set(mask,(M.get(mask)||0)+c);visits++}
 let base=M.get(0n)||0;M.delete(0n);let terms=[...M].filter(x=>x[1]);return {base,terms,visits,nfree:n-Object.keys(pins).length};
}
function acquire(S,limit=2000000,track=true){
 let B=new Map(),ind=[],dep=[],ops=0;
 for(let i=0;i<S.terms.length;i++){let v=S.terms[i][0],a=0n;while(v){if(++ops>limit)return {status:"UNKNOWN",ops,rankSoFar:ind.length};let low=v&-v,b=B.get(low);if(!b){let u=track?1n<<BigInt(ind.length):0n;B.set(low,[v,u^a]);ind.push(i);a=null;break}v^=b[0];if(track)a^=b[1]}if(a!==null&&track)dep.push([i,a])}
 return {status:"OK",rank:ind.length,corank:S.terms.length-ind.length,ops,ind,dep};
}
function exact(n,F,pins={},K=null){
 let S=spectrum(n,F,pins),A=acquire(S,1e7,true),r=A.rank,d=A.corank,t=S.terms.length;if(A.status!=="OK")throw Error("rank cap");
 let coords=Array(t).fill(0n);A.ind.forEach((j,i)=>coords[j]=1n<<BigInt(i));A.dep.forEach(([j,v])=>coords[j]=v);
 // Fundamental circuit groups, using DSU on term IDs. Singleton independent terms are independent factors.
 let P=Array.from({length:t},(_,i)=>i);function root(i){while(P[i]!==i){P[i]=P[P[i]];i=P[i]}return i}function join(a,b){a=root(a);b=root(b);P[a]=b}
 for(let [j,v] of A.dep)for(let k=0;k<r;k++)if(v>>BigInt(k)&1n)join(j,A.ind[k]);
 let groups=new Map();for(let j=0;j<t;j++){let p=root(j);if(!groups.has(p))groups.set(p,[]);groups.get(p).push(j)}
 let base=S.base-S.terms.reduce((z,x)=>z+Math.abs(x[1]),0),hist=new Map([[0,1n]]),steps=0,primal=0,dual=0,maxSmall=0;
 const add=(M,k,v)=>{let a=(M.get(k)||0n)+v;M.set(k,K!==null&&a>K?K:a);steps++};
 const cost=(j,y)=>Math.abs(S.terms[j][1])+S.terms[j][1]*(y?-1:1);
 function parity(v){let p=0;while(v){v&=v-1n;p^=1}return p}
 for(let J of groups.values()){
 let I=A.ind.filter(j=>root(j)===root(J[0])),D=A.dep.filter(([j])=>root(j)===root(J[0])),a=I.length,b=D.length,H=new Map();maxSmall=Math.max(maxSmall,Math.min(a,b));
 if(a<=b){primal++;if(a>20)throw Error("primal cap");for(let x=0;x<2**a;x++){let word=0n;I.forEach((j,k)=>{if(x>>k&1)word|=coords[j]});let e=J.reduce((s,j)=>s+cost(j,parity(coords[j]&word)),0);add(H,e,1n)}}
 else{dual++;if(b>20)throw Error("dual cap");let dp=new Map([[0,new Map([[0,1n]])]]);for(let j of J){let col=0;D.forEach(([k,v],i)=>{if(j===k||(I.includes(j)&&(coords[j]&v)!==0n))col|=1<<i});let next=new Map();for(let [s,h] of dp)for(let [e,c] of h)for(let y=0;y<2;y++){let z=s^(y?col:0);if(!next.has(z))next.set(z,new Map());add(next.get(z),e+cost(j,y),c)}dp=next}H=dp.get(0)||new Map()}
 let next=new Map();for(let [e,c] of hist)for(let [f,b] of H)add(next,e+f,c*b);hist=next
 }
 let out=Array(F.length+1).fill(0n),mult=1n<<BigInt(S.nfree-r);
 for(let [e,c] of hist){let q=(e+base)/8;if(!Number.isInteger(q)||q<0||q>F.length)throw Error("invalid energy");let v=c*mult;out[q]=K!==null&&v>K?K:v}
 return {out,rank:r,corank:d,terms:t,groups:groups.size,primal,dual,maxSmall,steps,ops:A.ops,base}
}
function brute(n,F,pins={},K=null){let a=Array(F.length+1).fill(0n);for(let x=0;x<2**n;x++){if(Object.entries(pins).some(([v,b])=>((x>>(v-1))&1)!==b))continue;let e=F.filter(c=>!c.some(l=>((x>>(Math.abs(l)-1))&1)===(l>0?1:0))).length;a[e]++}return a.map(v=>K!==null&&v>K?K:v)}
function balanced(F,n){let t=Array.from({length:n+1},()=>[0,0]);for(let C of F){if(C.length!==3||new Set(C.map(Math.abs)).size!==3)throw Error("bad triple");for(let l of C)t[Math.abs(l)][+(l>0)]++}if(t.slice(1).some(([a,b])=>a!==2||b!==2)||F.length*3!==4*n)throw Error("bad balance")}
function tests(){let seed=81837;function rand(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m}let counts={cases:0,words:0,primal:0,dual:0,steps:0,rankOps:0,unsat:0,sat:0};
 function test(n,F,pins){balanced(F,n);for(let K of [null,7n]){let a=exact(n,F,pins,K),b=brute(n,F,pins,K);if(a.out.some((v,i)=>v!==b[i]))throw Error("differential");counts.cases++;counts.words+=2**n;counts.primal+=a.primal;counts.dual+=a.dual;counts.steps+=a.steps;counts.rankOps+=a.ops;counts[a.out[0]?"sat":"unsat"]++}}
 for(let z=0;z<60;z++){let n=[3,6,9,12][z%4],F=[];for(let sign of [1,1,-1,-1]){let p=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){let j=rand(i+1);[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<n;i+=3)F.push(p.slice(i,i+3).map(v=>v*sign))}test(n,F,{});test(n,F,{1:rand(2),[n]:rand(2)})}
 // BKS 15-variable exact strict UNSAT seed, with fresh private triples.
 let F=[],n=3;function S(l){let a=++n,b=++n,c=++n;F.push([l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c])}
 S([1,2,2]);S([1,-2,-2]);S([-1,3,3]);S([-1,-3,-3]);test(n,F,{});test(n,F,{1:0});
 let grow=[];for(let q of [1,8,64,256]){let G=[];for(let j=0;j<q;j++){let a=3*j+1,b=a+1,c=a+2;G.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}balanced(G,3*q);let A=exact(3*q,G,{},1000000n);if(A.out[0]!==((4n**BigInt(q))>1000000n?1000000n:4n**BigInt(q)))throw Error("grow");grow.push({q,n:3*q,rank:A.rank,corank:A.corank,groups:A.groups,steps:A.steps,zero:A.out[0].toString()})}
 return {counts,grow}}
function diag(s,strict){let {n,F}=parse(s);if(strict)balanced(F,n);let S=spectrum(n,F),A=acquire(S,2000000,false);let deg={};for(let [v,c] of S.terms){let d=0;while(v){v&=v-1n;d++}deg[d]=(deg[d]||0)+1}if(strict&&(deg[1]||S.base!==F.length))throw Error("conservation");return {n,m:F.length,base:S.base,terms:S.terms.length,degrees:deg,visits:S.visits,rank:A.rank,corank:A.corank,rankSoFar:A.rankSoFar,ops:A.ops,status:A.status,nullity:A.status==="OK"?n-A.rank:null}}
function main(generator,ref){let result={tests:tests(),rows:[]};let gen=new Function(generator.split('const fs = require("fs")')[0]+'\nreturn run;')();let manifest=gen(o=>result.rows.push({id:o.id,target:diag(o.target,true),source:diag(o.source,false)}));for(let row of manifest.rows){let e=ref.rows.find(x=>x.id===row.id);for(let k of ['sha256','N','sourceSha256','sourceN','nearWitnessSha256','satWitnessSha256'])if(row[k]!==e[k])throw Error("auth "+row.id+" "+k);Object.assign(result.rows.find(x=>x.id===row.id),{sha256:row.sha256,N:row.N,sourceSha256:row.sourceSha256,sourceN:row.sourceN})}return result}

function shared(n,F){
 let S=spectrum(n,F),A=acquire(S,1e7,true),R=A.rank,coord=Array(S.terms.length).fill(0n),B=new Map();
 A.ind.forEach((j,k)=>{coord[j]=1n<<BigInt(k);let v=S.terms[j][0],a=coord[j];while(v){let lo=v&-v,b=B.get(lo);if(!b){B.set(lo,[v,a]);break}v^=b[0];a^=b[1]}});A.dep.forEach(([j,v])=>coord[j]=v);
 let P=coord.map((_,i)=>i);function root(i){while(P[i]!==i){P[i]=P[P[i]];i=P[i]}return i}
 for(let [j,v] of A.dep)for(let k=0;k<R;k++)if(v>>BigInt(k)&1n)P[root(j)]=root(A.ind[k]);
 let M=new Map();for(let j=0;j<coord.length;j++){let p=root(j);if(!M.has(p))M.set(p,[]);M.get(p).push(j)}
 let G=[...M.values()].map(J=>({J,I:A.ind.filter(j=>root(j)===root(J[0])),D:A.dep.filter(([j])=>root(j)===root(J[0]))}));
 return {S,A,coord,B,G,n,m:F.length};
}
function pinQuery(X,pins,K=null){
 let {S,A,coord,B,G,n,m}=X,R=A.rank,V=new Map(),checks=[],work=0;
 for(let [j,b] of Object.entries(pins)){let v=1n<<BigInt(+j-1),a=0n,u=0n;while(v){let lo=v&-v,x=B.get(lo);if(x){v^=x[0];a^=x[1]}else{u|=lo;v^=lo}}v=u;while(v){let lo=v&-v,x=V.get(lo);if(!x){V.set(lo,[v,a,b]);a=null;break}v^=x[0];a^=x[1];b^=x[2]}if(a!==null)checks.push([a,b])}
 let h=checks.length,goal=0;checks.forEach(([v,b],i)=>goal|=b<<i);
 let col=new Map();for(let j of A.ind){let c=0;checks.forEach(([v],i)=>{if(v&coord[j])c|=1<<i});col.set(j,c)}
 let stride=16*m+1,base=S.base-S.terms.reduce((z,x)=>z+Math.abs(x[1]),0),H=new Map([[0,1n]]);
 const add=(M,key,c)=>{let a=(M.get(key)||0n)+c;M.set(key,K!==null&&a>K?K:a);work++};
 const cost=(j,y)=>Math.abs(S.terms[j][1])+S.terms[j][1]*(y?-1:1);
 function par(v){let p=0;while(v){v&=v-1n;p^=1}return p}
 for(let {J,I,D} of G){let a=I.length,b=D.length,T=new Map();
 if(a<=b){for(let x=0;x<2**a;x++){let word=0n,s=0;I.forEach((j,k)=>{if(x>>k&1){word|=coord[j];s^=col.get(j)}});let e=J.reduce((z,j)=>z+cost(j,par(coord[j]&word)),0);add(T,s*stride+e,1n)}}
 else{let dp=new Map([[0,1n]]);for(let j of J){let c=(col.get(j)||0)<<b;D.forEach(([k,v],i)=>{if(j===k||(I.includes(j)&&(coord[j]&v)!==0n))c|=1<<i});let next=new Map();for(let [key,w] of dp){let s=Math.floor(key/stride),e=key%stride;for(let y=0;y<2;y++)add(next,(s^(y?c:0))*stride+e+cost(j,y),w)}dp=next}for(let [key,w] of dp){let s=Math.floor(key/stride);if((s&((1<<b)-1))===0)add(T,(s>>b)*stride+key%stride,w)}}
 let next=new Map();for(let [u,c] of H)for(let [v,d] of T)add(next,(Math.floor(u/stride)^Math.floor(v/stride))*stride+u%stride+v%stride,c*d);H=next}
 let out=Array(m+1).fill(0n),mult=1n<<BigInt(n-R-V.size);for(let [key,w] of H)if(Math.floor(key/stride)===goal){let e=(key%stride+base)/8;if(!Number.isInteger(e)||e<0||e>m)throw Error("energy");let c=w*mult;out[e]=K!==null&&c>K?K:c}
 return {out,work,extraRank:V.size,pinSyndrome:h,groups:G.length}
}
function pinTests(){let seed=592137;function rand(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%m}
 let cases=0,words=0,work=0,extra=0,syndrome=0,roots=0,dualRoots=0;
 for(let z=0;z<32;z++){let n=[3,6,9,12][z%4],F=[];for(let sign of [1,1,-1,-1]){let p=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){let j=rand(i+1);[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<n;i+=3)F.push(p.slice(i,i+3).map(v=>v*sign))}balanced(F,n);let X=shared(n,F);roots++;dualRoots+=+X.G.some(g=>g.I.length>g.D.length);
 for(let i=0;i<8;i++){let pins={};for(let j=0;j<Math.min(i%5,n);j++)pins[1+(j+z)%n]=rand(2);let K=i%2?9n:null,a=pinQuery(X,pins,K),b=brute(n,F,pins,K);if(a.out.some((v,j)=>v!==b[j]))throw Error("pin differential");cases++;words+=2**n;work+=a.work;extra+=a.extraRank;syndrome+=a.pinSyndrome}}
 let grow=[];for(let q of [8,64,256]){let F=[];for(let j=0;j<q;j++){let a=3*j+1,b=a+1,c=a+2;F.push([a,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c])}let X=shared(3*q,F),a=pinQuery(X,{1:0,2:0,3:0,4:1},1000000n);if(a.out[0]!==0n||a.out[1]!==((2n*4n**BigInt(q-2))>1000000n?1000000n:2n*4n**BigInt(q-2)))throw Error("grow");grow.push({q,groups:X.G.length,pinSyndrome:a.pinSyndrome,extraRank:a.extraRank,work:a.work,zero:a.out[0].toString(),one:a.out[1].toString()})}return {roots,dualRoots,cases,words,work,extra,syndrome,grow}}

if(typeof require==='function')console.log(JSON.stringify(pinTests(),null,2));
