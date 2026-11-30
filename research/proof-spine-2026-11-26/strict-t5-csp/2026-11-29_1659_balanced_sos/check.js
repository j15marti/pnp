function pilot(){
const A=(x,m)=>{if(!x)throw Error(m)},abs=Math.abs,sg=x=>x>0?1:-1;
let seed=1234567; const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function key(c){return [...c].sort((a,b)=>a-b).join(",")}
function sha(s){const p=[],h=[],K=[];for(let i=2;p.length<64;i++)if(p.every(j=>i%j)){p.push(i);if(h.length<8)h.push((Math.sqrt(i)%1*4294967296)|0);K.push((Math.cbrt(i)%1*4294967296)|0)}const b=Array.from(s,c=>c.charCodeAt(0));let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(len/256**i)&255);const rr=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){const w=[];for(let j=0;j<16;j++)w.push((b[i+4*j]<<24)|(b[i+4*j+1]<<16)|(b[i+4*j+2]<<8)|b[i+4*j+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w[j]=(w[j-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[j-7]+(rr(y,17)^rr(y,19)^(y>>>10)))|0}let [a,c,d,e,f,g,j,k]=h;for(let t=0;t<64;t++){let u=(k+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^(~f&j))+K[t]+w[t])|0,v=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,j,k]=[(u+v)|0,a,c,d,(e+u)|0,f,g,j]}[a,c,d,e,f,g,j,k].forEach((v,i)=>h[i]=(h[i]+v)|0)}return h.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
A(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
function cnf(E){return E.flatMap(([x,y,z,r])=>Array.from({length:8},(_,i)=>i).filter(i=>(((i&1)^((i>>1)&1)^((i>>2)&1))!==r)).map(i=>[x,y,z].map((v,j)=>((i>>j)&1)?-v:v)))}
function lift(F){let n=0,C=[],map=[null],fresh=(v)=>{map.push(v);return ++n},put=(...c)=>C.push(c),groups=new Map(),ports=[];
function S(l0,l1,l2,kind){let [a,b,c]=kind==="fill"?[0,0,1]:[1,0,0];a=fresh(a===1?"1":"0");b=fresh(b===1?"1":"0");c=fresh(c===1?"1":"0");put(l0,-a,b);put(l1,-b,c);put(l2,a,-c);put(a,b,c);put(-a,-b,-c)}
for(const c of F){put(...c.map(l=>{let v=fresh(abs(l));ports.push(v*sg(l));if(!groups.has(abs(l)))groups.set(abs(l),[]);groups.get(abs(l)).push(v);return v*sg(l)}))}
for(let i=0;i<ports.length;i+=2){let y=fresh("0");S(-ports[i],y,-y,"fill");S(-ports[i+1],y,-y,"fill")}
let arcs=[];for(const xs of groups.values()){A(xs.length>=2,"singleton");xs.forEach((x,i)=>arcs.push([x,xs[(i+1)%xs.length]]))}
for(let i=0;i<arcs.length;i+=2){let g=fresh("1"),z=fresh("0");for(let [x,y] of arcs.slice(i,i+2))put(-x,y,-g);S(g,z,z,"force");S(g,-z,-z,"force")}
return {n,C,map}}
function parse(n,C){let by=new Map(),inc=Array.from({length:n+1},()=>[]),pc=Array(n+1).fill(0),nc=pc.slice(),count=0;
for(let i=0;i<C.length;i++){let c=C[i];A(c.length===3&&new Set(c.map(abs)).size===3,"proper");A(!by.has(key(c)),"duplicate");by.set(key(c),i);for(let l of c){A(abs(l)>=1&&abs(l)<=n,"range");inc[abs(l)].push(i);(l>0?pc:nc)[abs(l)]++;count++}}
for(let i=1;i<=n;i++)A(pc[i]===2&&nc[i]===2,"balance");
let used=new Set(),priv=new Set(),gad=[],constants=new Map();
for(let i=0;i<C.length;i++){let c=C[i];if(!c.every(l=>l>0))continue;let j=by.get(key(c.map(l=>-l)));if(j===undefined)continue;
let ss=new Set(c.flatMap(v=>inc[v])),left=[...ss].filter(k=>k!==i&&k!==j);A(left.length===3,"private scope");let found=null;
for(let a of c)for(let b of c)if(b!==a){let d=c.find(v=>v!==a&&v!==b);let pairs=[[-a,b],[-b,d],[a,-d]];let ids=pairs.map(p=>left.find(k=>p.every(l=>C[k].includes(l))));if(ids.every(k=>k!==undefined)&&new Set(ids).size===3){let p=ids.map(k=>C[k].find(l=>!c.includes(abs(l))));if(abs(p[1])===abs(p[2])&&abs(p[0])!==abs(p[1]))found={p,ids,abc:[a,b,d]}}}
A(found,"S orientation");for(let v of c){A(!priv.has(v),"private overlap");priv.add(v)}for(let k of [i,j,...found.ids]){A(!used.has(k),"owner overlap");used.add(k)}gad.push(found)}
let buckets=new Map();for(let g of gad){A(g.p.every(l=>!priv.has(abs(l))),"external port");let y=abs(g.p[1]);if(!buckets.has(y))buckets.set(y,[]);buckets.get(y).push(g)}
let guards=new Set(),fill=new Map();for(let [y,gs] of buckets){A(gs.length===2,"pair");let [u,v]=gs.map(g=>g.p);constants.set(y,0);
if(u[1]===-u[2]&&v[1]===-v[2]){for(let g of gs){let p=g.p[0];A(!fill.has(abs(p)),"fill overlap");fill.set(abs(p),-p);let yy=g.p[1]>0?0:1; // choose private satisfying tuple by enumeration at opposite port unknown
let ok=null;for(let w=0;w<8;w++){let [a,b,c]=[w&1,(w>>1)&1,(w>>2)&1];if((!a||b)&&(yy||!b||c)&&(!yy||a||!c)&&(a||b||c)&&(!a||!b||!c)){ok=[a,b,c];break}}A(ok,"fill section");g.abc.forEach((x,j)=>constants.set(x,ok[j]))}}
else{A(u[1]===u[2]&&v[1]===v[2]&&u[1]===-v[1]&&u[0]===v[0]&&u[0]>0,"guard pair");let g=u[0];A(!guards.has(g),"guard overlap");guards.add(g);constants.set(g,1);for(let G of gs)G.abc.forEach((x,j)=>constants.set(x,j===0?1:0))}
}
let suc=new Map(),pred=new Map(),gc=new Map(),source=[];
for(let i=0;i<C.length;i++)if(!used.has(i)){let c=C[i],gg=c.filter(l=>guards.has(abs(l)));if(gg.length){A(gg.length===1&&gg[0]<0,"guard arc");let g=-gg[0],p=c.filter(l=>l!==gg[0]);let x=-p.find(l=>l<0),y=p.find(l=>l>0);A(fill.has(x)&&fill.has(y)&&!suc.has(x)&&!pred.has(y),"arc");suc.set(x,y);pred.set(y,x);gc.set(g,(gc.get(g)||0)+1)}else source.push(c)}
for(let g of guards)A(gc.get(g)===2,"guard count");
let seen=new Set();for(let c of source)for(let l of c){A(fill.get(abs(l))===l&&!seen.has(abs(l))&&!constants.has(abs(l)),"source port");seen.add(abs(l))}
A(seen.size===fill.size&&suc.size===fill.size&&pred.size===fill.size&&constants.size+seen.size===n,"partition");
let cl=new Map(),q=0;for(let x of seen)if(!cl.has(x)){let v=x;q++;do{A(!cl.has(v),"cycle");cl.set(v,q);v=suc.get(v)}while(v!==x)}
let F=source.map(c=>c.map(l=>sg(l)*cl.get(abs(l))));A(F.every(c=>new Set(c.map(abs)).size===3),"source proper");
let Fkeys=new Map();for(let c of F)Fkeys.set(key(c),(Fkeys.get(key(c))||0)+1);let cnt=new Map();
for(let c of C){let p=[];let good=false;for(let l of c){let v=abs(l);if(constants.has(v)){if(constants.get(v)===(l>0?1:0))good=true}else p.push(sg(l)*cl.get(v))}if(good||p.some(l=>p.includes(-l)))continue;let k=key(p);cnt.set(k,(cnt.get(k)||0)+1)}
A(cnt.size===Fkeys.size&&[...cnt].every(([k,v])=>Fkeys.get(k)===v),"section");
let packets=new Map();for(let c of F){let z=[...c].sort((a,b)=>abs(a)-abs(b)),k=z.map(abs).join(","),w=z.reduce((s,l,i)=>s+(l<0?1<<i:0),0);if(!packets.has(k))packets.set(k,Array(8).fill(0));packets.get(k)[w]++}
let E=[];for(let [k,counts] of packets){let v=k.split(",").map(Number);for(let b=0;b<2;b++){let words=Array.from({length:8},(_,i)=>i).filter(i=>((i&1)^((i>>1)&1)^((i>>2)&1))===b);let t=counts[words[0]];A(words.every(w=>counts[w]===t),"not parity");for(let j=0;j<t;j++)E.push([...v,1-b])}}
return {q,E,cl,constants,sourceCount:F.length,sectionChecks:C.length,count}}
function solve(q,E){let rows=new Map(),xor=0;for(let [a,b,c,r] of E){let w=(1n<<BigInt(a-1))^(1n<<BigInt(b-1))^(1n<<BigInt(c-1));while(w){let p=w.toString(2).length-1;if(!rows.has(p)){rows.set(p,[w,r]);break}let [v,t]=rows.get(p);w^=v;r^=t;xor++}if(!w&&r)return {sat:false,xor}}let x=0n;for(let p of [...rows.keys()].sort((a,b)=>a-b)){let [w,r]=rows.get(p);for(let i=0;i<p;i++)if((w>>BigInt(i)&1n)&&(x>>BigInt(i)&1n))r^=1;if(r)x|=1n<<BigInt(p)}return {sat:true,x,xor}}
const results=[];let time=Date.now();
for(let q of [4,8,16,32,64,128]){let truth=Array.from({length:q+1},()=>rand(2)),E=[];for(let j=0;j<8*q-1;j++){let v=[];while(v.length<3){let x=1+rand(q);if(!v.includes(x))v.push(x)}E.push([...v,truth[v[0]]^truth[v[1]]^truth[v[2]]])}for(let label of [true,false]){let ES=[...E,[...E[0].slice(0,3),E[0][3]^(label?0:1)]],F=cnf(ES),{n,C}=lift(F);let perm=[0,...shuffle(Array.from({length:n},(_,i)=>i+1))];C=shuffle(C.map(c=>shuffle(c.map(l=>sg(l)*perm[abs(l)]))));let D=parse(n,C),S=solve(D.q,D.E);A(S.sat===label,"decision");let witnessChecks=0;if(S.sat){let val=v=>D.constants.has(v)?D.constants.get(v):Number(S.x>>BigInt(D.cl.get(v)-1)&1n);for(let c of C){A(c.some(l=>val(abs(l))===(l>0?1:0)),"witness");witnessChecks++}}
let str=`p cnf ${n} ${C.length}\n`+C.map(c=>c.join(" ")+" 0\n").join("");results.push({q,label,n,m:C.length,N:8*str.length,sha256:sha(str),xor:S.xor,sectionChecks:D.sectionChecks,literalVisits:D.count,witnessChecks,decodedEquations:D.E.length})}}
return {results,wallMs:Date.now()-time}
}
console.log(JSON.stringify(pilot(),null,2));
