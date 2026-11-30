const assert=(x,m)=>{if(!x)throw Error(m)};
function sha256(s){const K=[],H=[];let p=2;while(K.length<64){let prime=true;for(let i=2;i*i<=p;i++)if(p%i===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}p++}let b=Array.from(s,c=>c.charCodeAt(0));assert(b.every(x=>x<128),"ASCII");let len=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let j=7;j>=0;j--)b.push(Math.floor(len/256**j)&255);const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<b.length;i+=64){let w=[];for(let j=0;j<16;j++){let k=i+4*j;w.push((b[k]<<24)|(b[k+1]<<16)|(b[k+2]<<8)|b[k+3])}for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}let [a,c,d,e,f,g,h,k]=H;for(let j=0;j<64;j++){let t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[j]+w[j])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;[a,c,d,e,f,g,h,k]=[(t+u)|0,a,c,d,(e+t)|0,f,g,h]}[a,c,d,e,f,g,h,k].forEach((x,j)=>H[j]=(H[j]+x)|0)}return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("")}

function replay(sha256){
const A=(b,m)=>{if(!b)throw Error(m)};
function run(mask,on){
 let S=[];for(let v=0;v<8;v++)if(v!==1)S.push([2,3,4].map((i,j)=>(v>>j)&1?-i:i));
 S.push(...(mask?[[1,5,4],[-1,-5,4]]:[[-1,5,4],[1,-5,4]]),[-5,2,on?-3:3],[5,-2,on?3:-3]);
 let F=[],soft=[],ref=S.map((_,i)=>6+i),cnt=Array.from({length:6},()=>[0,0]),first=Array(6).fill(-1),B=3*S.length;
 S.forEach(([a,b,c],i)=>{let v=ref[i];soft.push([a,b,v],[a,c,v],[b,c,v],[a,b,c],[a,v,v],[b,v,v],[c,v,v]);for(let j=0;j<4;j++)soft.push([-v,-v,-v]);for(let j=0;j<3;j++)soft.push([-v,v,v]);for(let l of [a,b,c]){let u=Math.abs(l);cnt[u][+(l>0)]++;if(first[u]<0)first[u]=i}});
 for(let u=1;u<=5;u++){let z=cnt[u][1]-cnt[u][0],v=ref[first[u]];for(let i=0;i<Math.abs(z);i++){let l=z>0?-u:u;soft.push([l,l,v],[l,l,-v]);B++}}
 let rp=Array(ref.length).fill(0);for(let row of soft)for(let l of row)if(l>5)rp[l-6]++;
 for(let i=0;i<ref.length;i++)if(rp[i]%2){let v=ref[i];soft.push([v,v,v],[-v,-v,-v]);B++}
 let n=0,group=Array.from({length:6+ref.length},()=>[]),owner=[0];
 function newv(g=0){owner.push(g);return ++n}
 for(let row of soft)F.push(row.map(l=>{let g=Math.abs(l),v=newv(g);group[g].push(l>0?v:-v);return l>0?v:-v}));
 function wire(u,v,s){A(u!==v,"wire loop");let a=newv(),b=newv(),c=newv(),d=newv();F.push([-a,s*u,s*v],[-b,c,d],[b,-c,d],[a,c,-d],[a,b,-d],[-a,-b,-c])}
 for(let g=1;g<group.length;g++){
  let ports=group[g].slice().sort((a,b)=>Math.sign(a)-Math.sign(b)||Math.abs(a)-Math.abs(b)),q=ports.length;
  A(q%4===0&&q>=4&&ports.slice(0,q/2).every(x=>x<0)&&ports.slice(q/2).every(x=>x>0),"port supply");
  let h=Math.ceil(Math.log2(q)),M=2**h,stages=[];
  for(let s=0;s<2*h-1;s++){let bit=s<h?s:2*h-2-s,stage=Array(M);for(let j=0;j<M;j++)if(!(j&(1<<bit))){let v=newv(g);stage[j]=stage[j^(1<<bit)]=v}stages.push(stage)}
  for(let j=0;j<q;j++)wire(Math.abs(ports[j]),stages[0][j],1);
  for(let j=q;j<q+(M-q)/2;j++)wire(stages[0][j],stages[0][j+(M-q)/2],1);
  for(let s=0;s<stages.length-1;s++)for(let j=0;j<M;j++)wire(stages[s][j],stages[s+1][j],s%2?1:-1);
  for(let j=0;j<M/2;j++)wire(stages.at(-1)[j],stages.at(-1)[j+M/2],-1);
  for(let j=0;j<q;j++)wire(Math.abs(ports[j]),Math.abs(ports[(j+1)%q]),j<q/2&&j%2===0?1:-1);
 }
 let P=Array(n+1).fill(0),Q=P.slice(),keys=new Set();
 for(let c of F){A(new Set(c.map(Math.abs)).size===3,"proper");let key=c.slice().sort((a,b)=>a-b).join(",");A(!keys.has(key),"unique");keys.add(key);for(let l of c)(l>0?P:Q)[Math.abs(l)]++}
 A(3*F.length===4*n&&P.slice(1).every((v,i)=>v===2&&Q[i+1]===2),"strict");
 let dim=(f,n)=>`p cnf ${n} ${f.length}\n`+f.map(c=>c.join(" ")+" 0\n").join(""),D=dim(F,n),source=dim(S,5),ts=[],witnessHashes=[];
 for(let bit=0;bit<=1;bit++){let x=[0,bit,1,0,0,bit^mask],y=owner.map(g=>g>0&&g<=5?x[g]:0),t=F.reduce((s,c)=>s+ +((c.filter(l=>y[Math.abs(l)]===+(l>0)).length%2)===0),0);A(t===B+4*+(on&&bit===mask),"lift");ts.push(t);witnessHashes.push(sha256(y.slice(1).join("")))}
 return {mask,on,n,m:F.length,N:8*D.length,sourceN:8*source.length,B,targetSha256:sha256(D),sourceSha256:sha256(source),ts,witnessHashes,projectedCoordinate:Math.abs(group[1][0])};
}
const rows=[run(0,false),run(0,true),run(1,true)];
A(rows.every(r=>r.n===rows[0].n&&r.N===rows[0].N&&r.B===rows[0].B&&r.projectedCoordinate===rows[0].projectedCoordinate),"same metadata");
return rows;
}
console.log(JSON.stringify(replay(sha256),null,2));
