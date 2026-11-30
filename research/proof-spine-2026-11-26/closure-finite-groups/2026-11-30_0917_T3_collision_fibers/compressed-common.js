const compress=function(F,n){
 let groups=new Map;
 for(let r of F){let v=r.map(Math.abs).sort((a,b)=>a-b),k=v.join(","),z=groups.get(k);if(!z){z={v,c:[0,0]};groups.set(k,z)}
 z.c[1^(r.reduce((a,l)=>a^Number(l<0),0))]++;}
 let base=0,weights=[0,0,0,0,0],basis=new Map,contradictions=0,toggles=0,active=[];
 for(let {v,c} of groups.values()){
  base+=Math.min(...c);let w=Math.abs(c[0]-c[1]);weights[w]++;if(!w)continue;
  let rhs=Number(c[1]>c[0]),x=v.reduce((a,i)=>a^(1n<<BigInt(i-1)),0n);active.push({v,w,rhs});
  while(x){let p=x&-x;if(!basis.has(p)){basis.set(p,[x,rhs]);break}let [y,b]=basis.get(p);x^=y;rhs^=b;toggles++}
  if(!x&&rhs)contradictions++;
 }
 return {base,weights,groups:groups.size,active:active.length,rank:basis.size,nullity:n-basis.size,consistent:contradictions===0,contradictions,toggles,records:active};
};
const run=function run(expected){
 const assert=(b,m)=>{if(!b)throw Error(m||"assert")};
 function sha(s){
  let primes=[];for(let i=2;primes.length<64;i++)if(primes.every(p=>i%p!==0))primes.push(i);
  const K=primes.map(p=>(Math.cbrt(p)%1*2**32)|0),H=primes.slice(0,8).map(p=>(Math.sqrt(p)%1*2**32)|0);
  let n=s.length,blocks=Math.ceil((n+9)/64),buf=new Uint8Array(blocks*64);for(let i=0;i<n;i++)buf[i]=s.charCodeAt(i);buf[n]=128;let bits=n*8;for(let i=0;i<8;i++){buf[buf.length-1-i]=bits%256;bits=Math.floor(bits/256)}
  const rot=(x,k)=>(x>>>k)|(x<<(32-k));let w=new Int32Array(64);
  for(let p=0;p<buf.length;p+=64){for(let j=0;j<16;j++){let k=p+4*j;w[j]=(buf[k]<<24)|(buf[k+1]<<16)|(buf[k+2]<<8)|buf[k+3]}
   for(let j=16;j<64;j++){let a=w[j-15],b=w[j-2];w[j]=w[j-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[j-7]+(rot(b,17)^rot(b,19)^(b>>>10))}
   let [a,b,c,d,e,f,g,h]=H;
   for(let j=0;j<64;j++){let t1=(h+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c)))|0;[a,b,c,d,e,f,g,h]=[(t1+t2)|0,a,b,c,(d+t1)|0,e,f,g]}
   [a,b,c,d,e,f,g,h].forEach((v,i)=>H[i]=(H[i]+v)|0)
  }return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")
 }
 assert(sha("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 const P=(l,a,b,c)=>[[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]];
 function gen(extra,sat){
  let F=Array.from({length:8},(_,k)=>[1,2,3].map(v=>k>>(v-1)&1?-v:v));if(sat)F[7]=F[0].slice();
  let n=3;for(let i=0;i<extra;i++){F.push([1,n+1,n+2]);n+=2}
  let sn=n,s=n+1,p=n+2,q=n+3;n+=3;let C=[],ts=[];
  for(let [a,b,c] of F)for(let i=0;i<2;i++){n++;ts.push(n);C.push([s,a,n],[-n,b,c])}
  for(let u of [p,-p])for(let v of [q,-q])C.push([-s,u,v]);
  let B=[],sec=[null],groups=Array.from({length:n+1},()=>[]),ports=[];
  const fresh=v=>(sec.push(v),sec.length-1);
  for(let cl of C){let c=[];for(let l of cl){let a=fresh(Math.abs(l));groups[Math.abs(l)].push(a);c.push(l>0?a:-a);ports.push(l>0?-a:a)}B.push(c)}
  for(let g of groups)for(let j=0;j<g.length;j++){let u=g[j],v=g[(j+1)%g.length],a=fresh("1"),z=fresh("0");B.push([-u,v,-a]);ports.push(-a);for(let l of [[a,z,z],[a,-z,-z]])B.push(...S(l,fresh("1"),fresh("0"),fresh("0")))}
  for(let i=0;i<ports.length;i+=3)B.push(...P(ports.slice(i,i+3),fresh("1"),fresh("1"),fresh("1")));
  let x=Array(n+1).fill(0),y=x.slice();x[s]=1;for(let i=1;i<=sn;i++)y[i]=1;for(let j=0;j<ts.length;j++)y[ts[j]]=Number(F[Math.floor(j/2)][0]<0);
  const lift=v=>[0,...sec.slice(1).map(z=>typeof z==="string"?Number(z):v[z])];
  return {F,sn,B,n:sec.length-1,w:lift(x),y:sat?lift(y):null}
 }
 const dimacs=(F,n)=>`p cnf ${n} ${F.length}\n`+F.map(r=>r.join(" ")+" 0\n").join("");
 const truth=(l,x)=>x[Math.abs(l)]^(l<0?1:0);
 const energy=(F,x)=>F.reduce((s,r)=>s+Number(r.every(l=>!truth(l,x))),0);
 function len(n,m){let d=1,l=1,sum=0;while(l<=n){let u=Math.min(n,10*l-1);sum+=(u-l+1)*d;l*=10;d++}return 8*(`p cnf ${n} ${m}\n`.length+4*sum+2*n+5*m)}
 let out=[],blocks=0,sourceWords=0;
 for(let e of expected){let sat=e.id.endsWith("-SAT"),{F,sn,B,n,w,y}=gen(Number(e.id.split("-")[2]),sat);
  let raw=dimacs(B,n);assert(raw.length*8===e.N&&sha(raw)===e.sha256,"target hash");assert(sha(dimacs(F,sn))===e.sourceSha256,"source hash");assert(sha(w.slice(1).join(""))===e.nearWitnessSha256);
  let pos=new Int32Array(n+1),neg=new Int32Array(n+1),keys=new Set;
  for(let r of B){assert(new Set(r.map(Math.abs)).size===3);let k=r.slice().sort((a,b)=>a-b).join(",");assert(!keys.has(k));keys.add(k);for(let l of r)(l>0?pos:neg)[Math.abs(l)]++}
  for(let i=1;i<=n;i++)assert(pos[i]===2&&neg[i]===2);
  if(y){assert(sha(y.slice(1).join(""))===e.satWitnessSha256);assert(F.every(r=>r.some(l=>l>0)))}else for(let a=0;a<8;a++){let x=[0,a&1,(a>>1)&1,(a>>2)&1];assert(energy(F.slice(0,8),x)>0);sourceWords++}
  for(let z of y?[w,y]:[w]){let E=energy(B,z),t=0;for(let r of B){let [a,b,c]=r.map(l=>truth(l,z));t+=Number(!(a^b))+Number(!(a^c))+Number(!(b^c))+Number(!(a^b^c))+3;blocks++}assert(E===(z===w?1:0)&&t===6*n+4*E)}
  let C=compress(B,n),checkWord=z=>{let raw=B.reduce((a,r)=>a+(1^truth(r[0],z)^truth(r[1],z)^truth(r[2],z)),0);let exc=C.records.reduce((a,r)=>a+r.w*(r.rhs^z[r.v[0]]^z[r.v[1]]^z[r.v[2]]),0);assert(raw===C.base+exc);return {raw,excess:exc}}; let words=(y?[w,y]:[w]).map(checkWord);delete C.records; let nv=133*n,mv=532*n/3,b=6*n;
  out.push({id:e.id,originalN:e.N,sourceSHA:e.sourceSha256,balancedSHA:e.sha256,nearWitnessSHA:e.nearWitnessSha256,satWitnessSHA:e.satWitnessSha256,n,expandedVariables:nv,expandedClauses:mv,expandedN:len(nv,mv),baseline:b,certifiedMin:b+4*Number(!sat),guard:"EMPTY",residual:"ROOT",expandedSHA:null,expandedMaterialized:false,compression:C,wordSyndromes:words});
 }
 return {status:"PASS",common:out,sourceWords,localSoftBlocksChecked:blocks,scope:"Regenerated and authenticated original source and balanced inputs/witnesses; target encoded size computed exactly from balance, not serialized or hashed; large UNSAT optimum relies on prior certified adapter plus source replay; no new full native NO proof."}
};

const expected=[{"id":"BAL-NEAR-0-UNSAT","N":199136,"sha256":"6205503918035effc14cdbf77dbba2ec2f1d695b587e8bcdae38d7e4e4f2b872","sourceSha256":"83ef822c62746022fb52b0d52f6050c2f8a699e171512c9eb61356bda5d553d4","nearWitnessSha256":"bdaf4b734fe07a2289fefb76ace48b1d586be7057e5e628f30a350f1fa5d4329","satWitnessSha256":null},{"id":"BAL-NEAR-0-SAT","N":199136,"sha256":"4dd8a085c998b73c4f37db8d6e9428f93868b2d71e36a02a74bc84092e77db85","sourceSha256":"240fdc9a6b7d1c336e15146d90866b32db02df3251e6de53b40614829947ad26","nearWitnessSha256":"bdaf4b734fe07a2289fefb76ace48b1d586be7057e5e628f30a350f1fa5d4329","satWitnessSha256":"2512daa7a5e544fa5576e4f08be7f1654724d652966b5149aae57837f6ba0558"},{"id":"BAL-NEAR-4-UNSAT","N":303328,"sha256":"34e32e04e4db9c821d7dd82fa7108cd374c87a90c853981258b591e1fa8d2155","sourceSha256":"05f708537f572b3c6c1ca0fea1f8a404408115c56ec73906ebe79803df01a71e","nearWitnessSha256":"cdf9742d04c5a9fa05dae6e74c3d20447d13e1c0c4dc479875b657e4c970cbe0","satWitnessSha256":null},{"id":"BAL-NEAR-4-SAT","N":303328,"sha256":"8faf4c4b52ab9fc42c3adfca2fee496dddb0adec309d18c3cab951410c08ddbd","sourceSha256":"d0a58c40262dea0ecf02e58183c4db174e0ab1af0b1d18c4036087d1cb8e7f1c","nearWitnessSha256":"cdf9742d04c5a9fa05dae6e74c3d20447d13e1c0c4dc479875b657e4c970cbe0","satWitnessSha256":"d92d92e73cfd83e302477f50e2cff25b366331d493d69cad9ba1417c08f6b97a"},{"id":"BAL-NEAR-16-UNSAT","N":615904,"sha256":"f3e9e7d416273955aab48dc7fb92f3c4101d44499a66d9ebb5ec17de6cad19ed","sourceSha256":"b598264d3e851140cf2cab0da44aaccef7e69e01571b639ffb5f9a759a6da715","nearWitnessSha256":"b59d437dc8aa7d53b95eee8c4fb1034f96fb2ee2deb6574d8daedf1291bb8773","satWitnessSha256":null},{"id":"BAL-NEAR-16-SAT","N":615904,"sha256":"0322414a851c8c7e8937bd80c42e74e2c49317607c820f7a9de6ece41862d87d","sourceSha256":"9c9e1435e4d7f0ac23a14d2d63d7f4d42669acc71036ac56ad9d0d5412ba65fc","nearWitnessSha256":"b59d437dc8aa7d53b95eee8c4fb1034f96fb2ee2deb6574d8daedf1291bb8773","satWitnessSha256":"6660870fb3eb3e0e2a07563566a6849ea8c205201719e23db7d5fdd77a873723"},{"id":"BAL-NEAR-64-UNSAT","N":1866216,"sha256":"6ee164d673de7422f9f568bd75f5525e9ebca725f86bb8b8827516ab9c69a893","sourceSha256":"fa8448570e616db77406c214865c8bd1c15e0c366769840238943255c69d78cf","nearWitnessSha256":"c61f4fa29a5117ec7f53519b21a73ac1818fa0fc4f48524676de21abaa93b0ea","satWitnessSha256":null},{"id":"BAL-NEAR-64-SAT","N":1866216,"sha256":"133c4e050fa48227343d17837202427b707398d3e6963f1c692b135edbfd4239","sourceSha256":"2aaf2627fcd6465f7239a5c81061e692fdd4da3762cdd53e9b978964eccd8c0e","nearWitnessSha256":"c61f4fa29a5117ec7f53519b21a73ac1818fa0fc4f48524676de21abaa93b0ea","satWitnessSha256":"b6bfd51aaabac43f3e2043f20a6feb9e77eb10130f31b5f45d3ac1be306c14cb"},{"id":"BAL-NEAR-256-UNSAT","N":7666832,"sha256":"47ec769ed812fe4d371b04830ddd2493e288c4e5d90554d1895f514c7fac17da","sourceSha256":"5466f7e05749d64221bf2f490862e00bb5e0a85ce230dbb7926e802aea920ee7","nearWitnessSha256":"4baf04c9c7f6ec3e3b9436d122cc7d7c61883d2f3ace5af997a9652e8d07592d","satWitnessSha256":null},{"id":"BAL-NEAR-256-SAT","N":7666832,"sha256":"3a130f7f2fc70c7ab59c0c1d956caa7fe1f66220830689ffe1a1d26e3bc64ead","sourceSha256":"53c29dc54ef75123399e9b0499a41d34d9853fb7850b3462bc2259bc46574ca7","nearWitnessSha256":"4baf04c9c7f6ec3e3b9436d122cc7d7c61883d2f3ace5af997a9652e8d07592d","satWitnessSha256":"38878835c6770fbf01c40ab44cb534de2ea5759bd74718f00577537ce9d557ef"}];
console.log(JSON.stringify(run(expected),null,2));
