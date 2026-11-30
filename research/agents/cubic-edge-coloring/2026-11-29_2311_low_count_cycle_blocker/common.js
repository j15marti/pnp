function main(manifest){
const assert=(v,m)=>{if(!v)throw Error(m)}, val=(l,x)=>l>0?x[l]:1-x[-l], bad=(F,x)=>F.reduce((u,c)=>u+ +!c.some(l=>val(l,x)),0);
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
assert(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","hash selftest");
const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
const tcount=(f,w)=>{let s=0;for(let j=0;j<8;j++){let x=[0,w&1,w>>1&1,w>>2&1,j&1,j>>1&1,j>>2&1];s+=+(bad(f([1,2,3],4,5,6),x)===0)}return s};
const st=Array.from({length:8},(_,w)=>tcount(S,w)),pt=Array.from({length:8},(_,w)=>tcount(P,w));
const pad=(a,b,c)=>BigInt(pt[(1-a)+2*(1-b)+4*(1-c)]);
const weights=Array.from({length:8},(_,w)=>{let a=w&1,b=w>>1&1,c=w>>2&1,sum=0n;for(let t=0;t<2;t++)if((a||t)&&(!t||b||c))sum+=pad(0,a,t)*pad(1-t,b,c);return sum*sum});
let select=0n;for(let p=0;p<2;p++)for(let q=0;q<2;q++){let prod=1n;for(let u of [p,1-p])for(let v of [q,1-q])prod*=pad(1,u,v);select+=prod;}
let arc=0n;for(let z=0;z<2;z++)arc+=BigInt(st[1+6*z]*st[1+6*(1-z)]);assert(arc===24n&&select===360n,"weights");
const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
let rows=[],clauseScans=0;
function metric(B,x,h){let t=Array(h+1).fill(0),c2=0,e=0,adj=Array.from({length:h+1},()=>new Set()),bad=new Set();
for(const C of B){let v=C.map(Math.abs),s=C.filter(l=>val(l,x));for(let i of v)for(let j of v)if(i!==j)adj[i].add(j);if(s.length===1)t[Math.abs(s[0])]++;if(s.length===0){e++;v.forEach(i=>bad.add(i))}if(s.length===2)c2++;}
let t0=t.slice(1).filter(i=>i===0).length,t2=t.slice(1).filter(i=>i===2).length;assert(2*(t0-t2)===3*e+c2,"conservation");let q=0;for(let i=1;i<=h;i++)if(t[i]===0&&!bad.has(i)){q++;bad.add(i);for(let j of adj[i])bad.add(j)}assert(q*9>=t0-3*e,"packing");
return {e,t0,t2,c2,q};}

for(const extra of [0,4,16,64,256])for(const sat of [false,true]){
let F=Array.from({length:8},(_,k)=>[1,2,3].map((v,i)=>((k>>i)&1)?-v:v));if(sat)F[7]=F[0].slice();let n=3;for(let j=0;j<extra;j++){F.push([1,n+1,n+2]);n+=2}
let gn=n,s=++gn,p=++gn,q=++gn,G=[],ts=[];for(const [a,b,c] of F)for(let r=0;r<2;r++){let t=++gn;ts.push(t);G.push([s,a,t],[-t,b,c])}for(const u of [p,-p])for(const v of [q,-q])G.push([-s,u,v]);
let h=0,B=[],sec=[0],groups=Array.from({length:gn+1},()=>[]),ports=[];
const fresh=(v)=>{sec.push(v);return ++h};
for(const C of G){let c=[];for(const l of C){let a=fresh(Math.abs(l));groups[Math.abs(l)].push(a);c.push(l>0?a:-a);ports.push(l>0?-a:a)}B.push(c)}
let arcs=0;
for(let i=1;i<=gn;i++){let g=groups[i];if(!g.length)continue;assert(g.length>=2,"singleton");for(let j=0;j<g.length;j++){let u=g[j],v=g[(j+1)%g.length],a=fresh("1"),z=fresh("0");B.push([-u,v,-a]);ports.push(-a);for(const l of [[a,z,z],[a,-z,-z]]){let A=fresh("1"),D=fresh("0"),C=fresh("0");B.push(...S(l,A,D,C))}arcs++}}
for(let i=0;i<ports.length;i+=3){let a=fresh("1"),b=fresh("1"),c=fresh("1");B.push(...P(ports.slice(i,i+3),a,b,c))}
let id=`BAL-NEAR-${extra}-${sat?"SAT":"UNSAT"}`,row=manifest.rows.find(r=>r.id===id),src=dimacs(F,n),tgt=dimacs(B,h);assert(sha256(src)===row.sourceSha256&&sha256(tgt)===row.sha256&&tgt.length*8===row.N&&src.length*8===row.sourceN,"hash "+id);
let occ=Array.from({length:h+1},()=>[0,0]),keys=new Map(),norm=c=>c.slice().sort((a,b)=>a-b).join(",");for(const c of B){assert(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let k=norm(c);assert(!keys.has(k),"duplicate");keys.set(k,c);for(const l of c)occ[Math.abs(l)][+(l<0)]++;clauseScans++;}assert(occ.slice(1).every(a=>a[0]===2&&a[1]===2)&&3*B.length===4*h,"balance");
let unpairedVars=new Set(),unpaired=0;for(const c of B)if(!keys.has(norm(c.map(x=>-x)))){unpaired++;for(const l of c)unpairedVars.add(Math.abs(l));}
let lift=x=>sec.map(v=>typeof v==="string"?+v:x[v]);let x=Array(gn+1).fill(0);x[s]=1;let near=lift(x);assert(bad(B,near)===1&&sha256(near.slice(1).join(""))===row.nearWitnessSha256,"near");
let nearMetric=metric(B,near,h),satMetric=null;if(sat){let y=Array(gn+1).fill(0);for(let i=1;i<=n;i++)y[i]=1;for(let j=0;j<ts.length;j++)y[ts[j]]=+(!val(F[Math.floor(j/2)][0],y));let yes=lift(y);assert(!bad(B,yes)&&sha256(yes.slice(1).join(""))===row.satWitnessSha256,"yes");satMetric=metric(B,yes,h);}
let sourceCount=0n,sourceWeighted=0n,coreWords=0;for(let w=0;w<8;w++){let x=[0,w&1,w>>1&1,w>>2&1];if(bad(F.slice(0,8),x))continue;coreWords++;let base=1n;for(const c of F.slice(0,8))base*=weights[val(c[0],x)+2*val(c[1],x)+4*val(c[2],x)];let one=0n,ways=0n;for(let b=0;b<2;b++)for(let c=0;c<2;c++){let ww=weights[x[1]+2*b+4*c];one+=ww;if(ww>0n)ways++;}sourceCount+=ways**BigInt(extra);sourceWeighted+=base*one**BigInt(extra);}
let exact=select*arc**BigInt(arcs)*2n**BigInt(arcs/3)*sourceWeighted;
assert((exact>0n)===sat,"label");rows.push({id,sha256:row.sha256,sourceSha256:row.sourceSha256,N:row.N,sourceN:row.sourceN,n:h,m:B.length,unpaired,k:unpairedVars.size,sourceCount:String(sourceCount),exactCountBits:exact===0n?0:exact.toString(2).length,exactMod1000000007:String(exact%1000000007n),coreWords,arcs,nearMetric,satMetric,nearWitnessSha256:row.nearWitnessSha256,satWitnessSha256:row.satWitnessSha256});}
return {st,pt,weights:weights.map(String),selector:String(select),arc:String(arc),clauseScans,rows};}

const fs=require('fs'); console.log(JSON.stringify(main(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
