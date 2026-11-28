/* Run: node domain-cache.js indexed-interface.js compile.js benchmarks.json registry.json joint.47.pruned.cert.json random.47.pruned.cert.json */
function run(p,c,cor,reg,j,r){
const compile=Function(c.slice(c.indexOf("function compile("),c.indexOf("function auditLocal("))+";return compile")(),sha=Function(p.slice(0,p.indexOf("function experiment("))+";return sha")(),norm=Function(p.slice(p.indexOf("function experiment("),p.indexOf("let F=rows.map"))+"return {n,H,L,rows,g,roots,find,dig,N,cnfSha,mapSha,joins,hops,wordChecks};}return experiment")();
if(sha("abc")!=="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad")throw Error("sha");
const corpus=JSON.parse(cor),registry=JSON.parse(reg),out=[];
for(const [id,parentRaw,parentSHA] of [["JOINT-24",j,null]]){
const x=parentRaw?corpus.instances.find(t=>t.id===id):{id,nvars:4,dimacs:"p cnf 4 4\n1 2 3 0\n1 -2 4 0\n-1 3 4 0\n2 3 -4 0\n"},exp=registry.instances.find(t=>t.alias==="EB-"+id),y=norm(x,exp,compile,sha),{H,L,n,rows,roots,find,g}=y;
let build=0;const hs=new Set(H),rr=[...roots].sort((a,b)=>a[1]-b[1]).map(x=>x[0]),order=H.slice().sort((a,b)=>rr[a]-rr[b]),gauge=parentRaw?roots.get(find(10)[0]):order[0];
if(parentRaw&&(find(10)[0]!==10||find(10)[1]!==0))throw Error("gauge");
function close(F,a,tick){a=a.slice();let change=true;while(change){change=false;for(const f of F){let one=0,zero=0,c=0;for(const w of f.a){tick();if(f.v.some((x,i)=>a[x]>=0&&a[x]!==((w>>i)&1)))continue;c++;one|=w;zero|=w^((1<<f.v.length)-1)}if(!c)return null;for(let i=0;i<f.v.length;i++)if(a[f.v[i]]<0&&(!((one>>i)&1)||!((zero>>i)&1))){a[f.v[i]]=(one>>i)&1;change=true}}}return a}
const bt=()=>{if(++build>1800000)throw Error("build cap")},blank=()=>Array(n).fill(-1),init=close(rows,blank(),bt);if(!init)throw Error("initial contradiction");
const adj=Array.from({length:n},()=>[]);rows.forEach((f,i)=>f.v.forEach(v=>{if(!hs.has(v))adj[v].push(i)}));const seen=new Set(),F=[],sections=[];for(let i=0;i<rows.length;i++){if(seen.has(i))continue;let q=[i];seen.add(i);for(let k=0;k<q.length;k++)for(let v of rows[q[k]].v)if(!hs.has(v))for(let a of adj[v])if(!seen.has(a)){seen.add(a);q.push(a)}const local=q.map(i=>rows[i]),scope=[...new Set(local.flatMap(f=>f.v))],v=scope.filter(t=>hs.has(t)).sort((a,b)=>rr[a]-rr[b]),I=scope.filter(t=>!hs.has(t));if(v.length>12)throw Error("local cap");let a=[],sec={};function rec(z){let d=close(local,z,bt);if(!d)return null;let t=I.find(t=>d[t]<0);if(t===undefined)return d;for(let b of [1,0]){let d1=d.slice();d1[t]=b;let z1=rec(d1);if(z1)return z1}return null}
for(let w=0;w<2**v.length;w++){let d=blank();v.forEach((t,j)=>d[t]=(w>>j)&1);let z=rec(d);if(z){a.push(w);sec[w]=I.map(t=>z[t]);}}
if(a.some(w=>!a.includes(w^((1<<v.length)-1))))throw Error("complement");if(v.includes(gauge)){let k=v.indexOf(gauge),vv=v.filter(t=>t!==gauge),aa=[],ss={};for(let w of a)if(!(w>>k&1)){let z=vv.reduce((s,t,j)=>s|((w>>v.indexOf(t)&1)<<j),0);aa.push(z);ss[z]=sec[w]}F.push({v:vv,a:aa.sort((a,b)=>a-b)});sections.push({I,sec:ss})}else{F.push({v,a});sections.push({I,sec})}}
const chart=F.map(f=>[f.v.map(t=>rr[t]),f.a]),chartSHA=sha(JSON.stringify(chart)+"\n"),free=order.filter(t=>t!==gauge),base=blank();if(gauge!==undefined)base[gauge]=0;
const pairs=[];for(let i=0;i<free.length;i++)for(let k=i+1;k<free.length;k++)for(let a=0;a<2;a++)for(let b=0;b<2;b++)pairs.push([free[i],a,free[k],b]);
const localPair=pair=>({v:[pair[0],pair[2]],a:[0,1,2,3].filter(w=>w!==pair[1]+2*pair[3])});
function checkPrefix(prefix){let work=0,cap=1000000,accepted=[],rejected=[],terminal=null;const tick=()=>{if(++work>cap)throw Error("CAP")};let C=new Map(),others=[];function add(v,words){if(v.length!==2){others.push({v,a:words});return}let k=v.join(","),old=C.get(k),a=old?old.a.filter(w=>words.includes(w)):words.slice();C.set(k,{v,a})}for(let f of F)add(f.v,f.a);
function verify(pins){let D=Array(n).fill(3);D[gauge]=1;for(let [x,b] of pins){D[x]&=1<<b;if(!D[x])return false}let T=[...others,...C.values()].reverse();for(;;){let change=false;for(let f of T){let masks=f.v.map(()=>0);let num=0;for(let w of f.a){tick();if(f.v.every((x,i)=>D[x]&(1<<(w>>i&1)))){num++;f.v.forEach((x,i)=>masks[i]|=1<<(w>>i&1))}}if(!num)return false;for(let i=0;i<f.v.length;i++){let x=f.v[i],a=D[x]&masks[i];if(!a)return false;if(a!==D[x]){D[x]=a;change=true}}}if(!change)return true}}
for(let k=0;k<prefix.length;k++){let [[p,a],[q,b]]=prefix[k],u=find(p),v=find(q),x=roots.get(u[0]),y=roots.get(v[0]);a^=u[1];b^=v[1];if(verify([[x,a],[y,b]])){rejected.push(k+1);continue}accepted.push(k+1);add([x,y],[0,1,2,3].filter(w=>w!==a+2*b));if(!verify([])){terminal=k+1;break}}return {accepted,rejected,terminal,work,cap}}
const replay=checkPrefix(JSON.parse(r));out.push({id,N:y.N,sha:y.dig,chartSHA,build,replay});
}
return out;
}
const fs=require('fs');console.log(JSON.stringify(run(...process.argv.slice(2).map(x=>fs.readFileSync(x,'utf8'))),null,2));
