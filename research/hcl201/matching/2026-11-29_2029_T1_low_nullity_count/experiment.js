function experiment(reg, sizes, depths) {
  const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
  function sha(s){
    const k=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2], h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const n=s.length, len=Math.ceil((n+9)/64)*64, b=new Uint8Array(len);for(let i=0;i<n;i++)b[i]=s.charCodeAt(i);b[n]=128;let z=n*8;for(let i=0;i<8;i++){b[len-1-i]=z%256;z=Math.floor(z/256)}
    const rr=(a,i)=>(a>>>i)|(a<<(32-i)), w=new Int32Array(64);
    for(let j=0;j<len;j+=64){for(let i=0;i<16;i++){const o=j+4*i;w[i]=(b[o]<<24)|(b[o+1]<<16)|(b[o+2]<<8)|b[o+3]}for(let i=16;i<64;i++){let a=w[i-15],c=w[i-2];w[i]=(w[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[i-7]+(rr(c,17)^rr(c,19)^(c>>>10)))|0}let [a,c,d,e,f,g,i,l]=h;for(let t=0;t<64;t++){let x=(l+(rr(f,6)^rr(f,11)^rr(f,25))+((f&g)^((~f)&i))+k[t]+w[t])|0,y=((rr(a,2)^rr(a,13)^rr(a,22))+((a&c)^(a&d)^(c&d)))|0;l=i;i=g;g=f;f=(e+x)|0;e=d;d=c;c=a;a=(x+y)|0}const v=[a,c,d,e,f,g,i,l];for(let i=0;i<8;i++)h[i]=(h[i]+v[i])|0}
    return h.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
  }
  function check(b,msg){if(!b)throw Error(msg)}
  check(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha self test");
  const enc=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
  function validate(F,n){let pos=new Int32Array(n+1),neg=new Int32Array(n+1),adj=Array.from({length:n+1},()=>[]);for(const c of F){check(c.length===3&&new Set(c.map(Math.abs)).size===3,"distinct");for(const l of c){(l>0?pos:neg)[Math.abs(l)]++;adj[Math.abs(l)].push(c)}}check(3*F.length===4*n,"balance");for(let v=1;v<=n;v++)check(pos[v]===2&&neg[v]===2,"sign balance");let seen=new Set([1]),todo=[1];for(let j=0;j<todo.length;j++)for(const c of adj[todo[j]])for(const l of c){const v=Math.abs(l);if(!seen.has(v)){seen.add(v);todo.push(v)}}return seen.size===n}
  function make(extra,sat){
    let F=Array.from({length:8},(_,k)=>[1,2,3].map((v,i)=>(k>>i)&1?-v:v));if(sat)F[7]=F[0].slice();let n=3;
    for(let i=0;i<extra;i++){F.push([1,n+1,n+2]);n+=2}
    const s=n+1,p=n+2,q=n+3;let gn=q,G=[];
    for(const [a,b,c] of F)for(let i=0;i<2;i++){gn++;G.push([s,a,gn],[-gn,b,c])}
    for(const u of [p,-p])for(const v of [q,-q])G.push([-s,u,v]);
    let H=[],ports=[],groups=Array.from({length:gn+1},()=>[]),h=0;
    for(const c of G){let row=[];for(const l of c){h++;groups[Math.abs(l)].push(h);row.push(l>0?h:-h);ports.push(-row.at(-1))}H.push(row)}
    for(const g of groups){if(!g.length)continue;check(g.length>=2,"wheel");for(let j=0;j<g.length;j++){const u=g[j],v=g[(j+1)%g.length],a=h+1,z=h+2;h+=2;H.push([-u,v,-a]);ports.push(-a);for(const l of [[a,z,z],[a,-z,-z]]){H.push(...S(l,h+1,h+2,h+3));h+=3}}}
    for(let i=0;i<ports.length;i+=3){const [u,v,w]=ports.slice(i,i+3),a=h+1,b=h+2,c=h+3;H.push([u,a,-b],[v,b,c],[w,-a,c],[a,-b,-c],[-a,b,-c]);h+=3}return {F,n,H,h}
  }
  function hostile(depth,sat){let F=[],n=3;for(const l of sat?[[1,2,2],[-1,-2,-2],[1,3,3],[-1,-3,-3]]:[[1,2,2],[1,-2,-2],[-1,3,3],[-1,-3,-3]]){F.push(...S(l,n+1,n+2,n+3));n+=3}for(let j=0;j<depth;j++){let H=[];for(const c of F){H.push(...S(c,n+1,n+2,n+3));n+=3}F=H}return {F,n}}
  function rank(F,n){let p=new Map(),xors=0;for(const c of F){let r=c.reduce((a,l)=>a^(1n<<BigInt(Math.abs(l)-1)),0n);while(r){const b=r&-r;if(p.has(b)){r^=p.get(b);xors++}else{p.set(b,r);break}}}return {rank:p.size,nullity:n-p.size,xors}}
  // Source-only exact bucket elimination over Z[z]/(z^2). Select min-degree with indexed heap.
  function solve(F,n,cap=16){
    const inc=Array.from({length:n+1},()=>new Set()),fs=new Map(),active=new Uint8Array(n+1);active.fill(1);active[0]=0;
    const heap=[], ver=new Int32Array(n+1);let next=0,entryCount=0,peakEntries=0,coefficientBits=0,peakBits=0,scans=0,rows=0,products=0,adds=0,heapPushes=0,heapPops=0,maxWidth=0,eliminated=0;
    const bits=x=>x===0n?1:x.toString(2).length;
    function add(s,t){const id=next++;let b=0;for(const x of t)b+=bits(x[0])+bits(x[1]);fs.set(id,{s,t,b});for(const v of s)inc[v].add(id);entryCount+=t.length;coefficientBits+=b;peakEntries=Math.max(peakEntries,entryCount);peakBits=Math.max(peakBits,coefficientBits);return id}
    function del(id){let f=fs.get(id);for(const v of f.s)inc[v].delete(id);entryCount-=f.t.length;coefficientBits-=f.b;fs.delete(id)}
    for(const c of F){const s=c.map(Math.abs).sort((a,b)=>a-b),t=[];for(let a=0;a<8;a++){let ok=c.some(l=>Boolean((a>>s.indexOf(Math.abs(l)))&1)===(l>0));t.push(ok?[1n,0n]:[0n,1n])}add(s,t)}
    function scope(v){let a=new Set([v]);for(const i of inc[v])for(const u of fs.get(i).s){a.add(u);scans++}return [...a].sort((a,b)=>a-b)}
    const less=(a,b)=>a[0]<b[0]||a[0]===b[0]&&a[1]<b[1];
    function push(v){if(!active[v])return;let a=[scope(v).length-1,v,++ver[v]],i=heap.length;heap.push(a);heapPushes++;while(i){let p=(i-1)>>1;if(!less(a,heap[p]))break;heap[i]=heap[p];i=p}heap[i]=a}
    function pop(){while(heap.length){heapPops++;let a=heap[0],b=heap.pop();if(heap.length){let i=0;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&less(heap[j+1],heap[j]))j++;if(!less(heap[j],b))break;heap[i]=heap[j];i=j}heap[i]=b}if(active[a[1]]&&ver[a[1]]===a[2])return a}return null}
    for(let v=1;v<=n;v++)push(v);
    let global=[1n,0n];const mul=(a,b)=>{products+=3;adds++;return [a[0]*b[0],a[0]*b[1]+a[1]*b[0]]};
    for(let j=0;j<n;j++){const item=pop();check(item!==null,"heap");const v=item[1],s=scope(v),out=s.filter(u=>u!==v);maxWidth=Math.max(maxWidth,out.length);if(out.length>cap)break;
      const ids=[...inc[v]],bucket=ids.map(i=>fs.get(i)),pos=bucket.map(f=>f.s.map(u=>s.indexOf(u))),vp=s.indexOf(v),low=(1<<vp)-1,tab=Array.from({length:1<<out.length},()=>[0n,0n]);
      for(let a=0;a<(1<<s.length);a++){rows++;let val=[1n,0n];for(let i=0;i<bucket.length;i++){let idx=0;for(let p=0;p<pos[i].length;p++)idx|=((a>>pos[i][p])&1)<<p;val=mul(val,bucket[i].t[idx]);if(val[0]===0n&&val[1]===0n)break}let k=(a&low)|((a>>(vp+1))<<vp);tab[k][0]+=val[0];tab[k][1]+=val[1];adds+=2}
      // count concurrent output and bucket storage before deleting parents
      let b=tab.reduce((a,x)=>a+bits(x[0])+bits(x[1]),0);peakBits=Math.max(peakBits,coefficientBits+b);peakEntries=Math.max(peakEntries,entryCount+tab.length);
      for(const id of ids)del(id);active[v]=0;eliminated++;if(out.length)add(out,tab);else global=mul(global,tab[0]);for(const u of out)push(u);
    }
    const done=eliminated===n;return {done,eliminated,maxWidth,rows,products,adds,scans,heapPushes,heapPops,peakEntries,peakTableCoefficientBits:peakBits,counts:done?global.map(x=>({bitLength:x===0n?0:bits(x),hexSha256:sha(x.toString(16)),mod1000000007:Number(x%1000000007n),trunc1:Number(x<BigInt(n)?x:BigInt(n)),trunc2:Number(x<BigInt(n)*BigInt(n)?x:BigInt(n)*BigInt(n)),small:x<1000000000000000000n?x.toString():null})):null}
  }
  function brute(F,n){let z=[0n,0n],deletion=new Uint8Array(F.length);for(let a=0;a<(1<<n);a++){let e=0,bad=-1;for(let j=0;j<F.length;j++){if(!F[j].some(l=>Boolean((a>>(Math.abs(l)-1))&1)===(l>0))){e++;bad=j;if(e>1)break}}if(e<2){z[e]++;if(e===1)deletion[bad]=1}}return {z:z.map(String),deletionWitnesses:deletion.reduce((a,b)=>a+b,0)}}
  let paired=[],common=[];
  for(const d of depths)for(const sat of [false,true]){let {F,n}=hostile(d,sat),connected=validate(F,n),encoded=enc(F,n),R=rank(F,n),result=solve(F,n);check(connected&&R.nullity===2,"hostile nullity");check(result.done&&Boolean(result.counts[0].bitLength)===sat,"hostile decision");let independent=d===0?brute(F,n):null;if(independent){check(independent.z[0]===result.counts[0].small&&independent.z[1]===result.counts[1].small,"brute counts");if(!sat)check(independent.deletionWitnesses===F.length,"minimal seed")}paired.push({depth:d,sat,n,m:F.length,N:encoded.length*8,sha256:sha(encoded),connected,...R,independent,...result})}
  for(const extra of sizes)for(const sat of [false,true]){const {F,n,H,h}=make(extra,sat),id=`BAL-NEAR-${extra}-${sat?"SAT":"UNSAT"}`,r=reg.rows.find(x=>x.id===id),src=enc(F,n),target=enc(H,h);validate(H,h);check(sha(src)===r.sourceSha256&&sha(target)===r.sha256&&target.length*8===r.N&&src.length*8===r.sourceN,"authentication "+id);const result=solve(H,h);if(result.done)check(Boolean(result.counts[0].bitLength)===sat,"common decision");common.push({id,n:h,m:H.length,N:r.N,sha256:r.sha256,sourceN:r.sourceN,sourceSha256:r.sourceSha256,...result})}
  return {paired,common};
}
if(typeof require!=='undefined'&&require.main===module){const fs=require('fs');console.log(JSON.stringify(experiment(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),[0,4,16,64,256],[0,1,2,3,4]),null,2));}
