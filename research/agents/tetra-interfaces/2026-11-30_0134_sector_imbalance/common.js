function runCommon(manifest){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}
 assert(sha256("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","SHA self test");
 const dim=(f,n)=>`p cnf ${n} ${f.length}\n`+f.map(c=>c.join(" ")+" 0\n").join("");
 const truth=(l,x)=>l>0?x[l]:1-x[-l];
 function prof(f,x){let e=0,t=0;for(let c of f){let u=c.reduce((a,l)=>a+truth(l,x),0);e+=+(u===0);t+=+(u%2===0);}return [e,t]}
 const receipts=[];
 for(const row of manifest.rows){
  const extra=Number(row.id.split("-")[2]),sat=row.label==="SAT",ns=3+2*extra;
  let F=[];for(let k=0;k<8;k++)F.push([1,2,3].map((v,i)=>k&(1<<i)?-v:v));if(sat)F[7]=[1,2,3];for(let i=0;i<extra;i++)F.push([1,4+2*i,5+2*i]);
  let s=ns+1,p=ns+2,q=ns+3,next=ns+3,G=[],ts=[];for(const [a,b,c] of F)for(let j=0;j<2;j++){let t=++next;ts.push(t);G.push([s,a,t],[-t,b,c]);}G.push([-s,p,q],[-s,p,-q],[-s,-p,q],[-s,-p,-q]);
  let groups=Array.from({length:next+1},()=>[]),B=[],ports=[],section=[0],counter=0;
  const add=v=>{section.push(v);return ++counter};
  for(const c of G){let cc=[];for(let l of c){let v=add(Math.abs(l));groups[Math.abs(l)].push(v);let a=l>0?v:-v;cc.push(a);ports.push(-a);}B.push(cc);}
  for(let i=1;i<groups.length;i++){const a=groups[i];for(let j=0;j<a.length;j++){let u=a[j],v=a[(j+1)%a.length],r=add("1"),z=add("0");B.push([-u,v,-r]);ports.push(-r);for(const sg of [1,-1]){let x=add("1"),y=add("0"),w=add("0");B.push([r,-x,y],[sg*z,-y,w],[sg*z,x,-w],[x,y,w],[-x,-y,-w]);}}}
  for(let i=0;i<ports.length;i+=3){let a=add("1"),b=add("1"),c=add("1");B.push([ports[i],a,-b],[ports[i+1],b,c],[ports[i+2],-a,c],[a,-b,-c],[-a,b,-c]);}
  let src=dim(F,ns),tar=dim(B,counter);assert(src.length*8===row.sourceN&&tar.length*8===row.N&&sha256(src)===row.sourceSha256&&sha256(tar)===row.sha256,"hash "+row.id);
  let gx=Array(next+1).fill(0);gx[s]=1;let nx=section.map(v=>typeof v==="string"?Number(v):gx[v]);let near=prof(B,nx);assert(near[0]===1&&sha256(nx.slice(1).join(""))===row.nearWitnessSha256,"near");
  let sy=null;if(sat){let x=Array(next+1).fill(0);for(let i=1;i<=ns;i++)x[i]=1;for(let j=0;j<ts.length;j++)x[ts[j]]=1-truth(F[Math.floor(j/2)][0],x);let y=section.map(v=>typeof v==="string"?Number(v):x[v]);sy=prof(B,y);assert(sy[0]===0&&sha256(y.slice(1).join(""))===row.satWitnessSha256,"sat");}else{for(let k=0;k<8;k++){let x=[0,k&1,(k>>1)&1,(k>>2)&1];assert(prof(F.slice(0,8),x)[0]===1,"NO core");}}
  let groups2=new Map();for(let c of B){let key=c.map(Math.abs).sort((a,b)=>a-b).join(","),rhs=1^(c.filter(x=>x<0).length%2);let a=groups2.get(key)||[0,0];a[rhs]++;groups2.set(key,a);}let beta=0;for(let a of groups2.values())beta+=Math.min(...a);beta+=beta%2;assert(beta>4,"outside cutoff");
  let d=Array(counter+1).fill(0),t=0,e=0,positive=Array(counter+1).fill(0),negative=Array(counter+1).fill(0);for(let c of B){let k=c.reduce((z,l)=>z+truth(l,nx),0);e+=+(k===0);for(let l of c)(l>0?positive:negative)[Math.abs(l)]++;if(k%2===0){t++;for(let l of c)d[Math.abs(l)]+=Math.sign(l)}}assert(positive.slice(1).every((p,i)=>p===2&&negative[i+1]===2)&&B.every(c=>new Set(c.map(Math.abs)).size===3),"strict");let dot=d.reduce((z,v,i)=>z+v*(2*(nx[i]||0)-1),0);assert(t-dot===4*e,"sector identity");let active=d.filter(Boolean).length,l1=d.reduce((z,v)=>z+Math.abs(v),0);receipts.push({active,l1,t,dot,e,id:row.id,N:row.N,sourceN:row.sourceN,sha256:row.sha256,sourceSha256:row.sourceSha256,nearSha:row.nearWitnessSha256,satSha:row.satWitnessSha256,near,sy,beta,paritySparseT4:0});
 }
 return receipts;
}

const manifest=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(runCommon(manifest),null,2));
