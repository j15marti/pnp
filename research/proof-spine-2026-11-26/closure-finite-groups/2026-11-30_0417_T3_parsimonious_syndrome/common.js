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
  for(let z of y?[w,y]:[w]){let E=energy(B,z),t=0;for(let r of B){let [a,b,c]=r.map(l=>truth(l,z));t+=Number(!(a^b))+Number(!(a^c))+Number(!(b^c))+Number(!(a^b^c))+1;blocks++}assert(E===(z===w?1:0)&&t===2*n+B.length+4*E)}
  let nv=7946*n,mv=31784*n/3,b=2*n+B.length;
  out.push({id:e.id,originalN:e.N,sourceSHA:e.sourceSha256,balancedSHA:e.sha256,nearWitnessSHA:e.nearWitnessSha256,satWitnessSHA:e.satWitnessSha256,n,expandedVariables:nv,expandedClauses:mv,expandedN:len(nv,mv),baseline:b,certifiedMin:b+4*Number(!sat),guard:"EMPTY",residual:"ROOT",expandedSHA:null,expandedMaterialized:false});
 }
 return {status:"PASS",common:out,sourceWords,localSoftBlocksChecked:blocks,scope:"Regenerated and authenticated original source and balanced inputs/witnesses; target encoded size computed exactly from balance, not serialized or hashed; large UNSAT optimum relies on prior certified adapter plus source replay; no new full native NO proof."}
};
const fs=require('fs');console.log(JSON.stringify(run(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
