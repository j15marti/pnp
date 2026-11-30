"use strict";
function parityControl(){
 const A=(b,m)=>{if(!b)throw Error(m)};
 const val=(x,l)=>x[Math.abs(l)]===+(l>0), ok=(x,c)=>c.some(l=>val(x,l));
 const nae=(x,c)=>{let t=c.filter(l=>val(x,l)).length;return t===1||t===2};
 const S=(l,[a,b,c])=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 let ew;for(let a=0;a<256;a++){let x=[0,...Array.from({length:8},(_,i)=>(a>>i)&1)];if(x[1]&&[...S([1,2,2],[3,4,5]),...S([1,-2,-2],[6,7,8])].every(c=>ok(x,c)))ew=x}
 A(ew,"witness");
 function BKS(n,F){
 let G=[],o=[0],wheels=Array.from({length:n+1},()=>[]),v=0,pairs=[];
 for(let r=0;r<2;r++)for(let c of F){let d=c.map(l=>{o[++v]=Math.abs(l);wheels[Math.abs(l)].push(v);return Math.sign(l)*v});G.push(d,d.map(l=>-l))}
 const L=v,es=[];for(let w of wheels)for(let i=0;i<w.length;i++)es.push([-w[i],w[(i+1)%w.length]]);
 for(let i=0;i<L;i+=2){let ids=Array.from({length:8},()=>++v),[g,y,a,b,c,d,e,f]=ids;G.push([...es[i],-g],[...es[i+1],-g],...S([g,y,y],[a,b,c]),...S([g,-y,-y],[d,e,f]));pairs.push(ids)}
 return {v,L,G,o,pairs};
 }
 function srcGraph(n,b){
 let edges=[];for(let i=0;i<n;i++)edges.push([i,(i+1)%n]);for(let i=0;i<n/2;i++)edges.push([i,i+n/2]);
 let inc=Array.from({length:n},()=>[]);edges.forEach(([i,j],k)=>{inc[i].push(k+1);inc[j].push(k+1)});
 let F=[];for(let i=0;i<n;i++)for(let t=0;t<8;t++){let p=((t&1)+((t>>1)&1)+((t>>2)&1))%2;if(p===(i===0?b:0))continue;F.push(inc[i].map((v,j)=>((t>>j)&1)?-v:v))}
 return {edges,F};
 }
 function naeLift(n,F){let G=[],z=n+1;for(let i=0;i<F.length;i++){let [a,b,c]=F[i],y=z+i+1;G.push([a,b,y],[-y,c,z])}return {n:z+F.length,G,z}}
 function digest(s){
 let K=[],H=[];for(let p=2;K.length<64;p++){let prime=true;for(let q=2;q*q<=p;q++)if(p%q===0){prime=false;break}if(prime){if(H.length<8)H.push((Math.sqrt(p)%1*4294967296)|0);K.push((Math.cbrt(p)%1*4294967296)|0)}}
 let a=Array.from(s,c=>c.charCodeAt(0)),len=a.length*8;a.push(128);while(a.length%64!==56)a.push(0);for(let i=7;i>=0;i--)a.push(Math.floor(len/2**(8*i))&255);
 const r=(x,n)=>(x>>>n)|(x<<(32-n));for(let i=0;i<a.length;i+=64){let w=[];for(let j=0;j<16;j++)w.push((a[i+4*j]<<24)|(a[i+4*j+1]<<16)|(a[i+4*j+2]<<8)|a[i+4*j+3]);for(let j=16;j<64;j++){let x=w[j-15],y=w[j-2];w.push((w[j-16]+(r(x,7)^r(x,18)^(x>>>3))+w[j-7]+(r(y,17)^r(y,19)^(y>>>10)))|0)}
 let [a0,b,c,d,e,f,g,h]=H;for(let j=0;j<64;j++){let t=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[j]+w[j])|0,u=((r(a0,2)^r(a0,13)^r(a0,22))+((a0&b)^(a0&c)^(b&c)))|0;[a0,b,c,d,e,f,g,h]=[(t+u)|0,a0,b,c,(d+t)|0,e,f,g]}[a0,b,c,d,e,f,g,h].forEach((v,j)=>H[j]=(H[j]+v)|0)}
 return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
 }
 A(digest("abc")==="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad","sha");
 const dim=(n,F)=>`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("");
 let local=0,projChecks=0,decChecks=0,rows=[];
 // Check the bounded-local substitution at each truth value, including all four image CNF clauses.
 for(let t=0;t<8;t++){let x=[0,t&1,(t>>1)&1,(t>>2)&1,0,0];x[4]=+(x[1]===0&&x[2]===0); // y=not(a or b); z=0
 let C=[[1,2,4],[-1,-2,-4],[-4,3,5],[4,-3,-5]];
 A(ok(x,C[0])&&ok(x,C[1])&&ok(x,C[3]),"taut images");
 A(ok(x,C[2])===ok(x,[1,2,3]),"source image");local+=4;
 // independent existential check
 let extend=false;for(let y=0;y<2;y++){x[4]=y;extend ||= nae(x,[1,2,4])&&nae(x,[-4,3,5]);local++}A(extend===ok(x,[1,2,3]),"NAE relation");
 }
 // Decode BKS plain canonical stream: no supplied owner map. The ordered wheel records identify classes.
 function decode(v,G){
 A(v%30===0,"v count");let m=v/30,L=6*m;A(G.length===40*m,"m count");
 let o=Array(L+1).fill(0),es=[];
 for(let i=0;i<L/2;i++){let k=4*m+12*i;es.push(G[k].slice(0,2),G[k+1].slice(0,2))}
 let group=0;
 for(let i=0;i<es.length;){let first=-es[i][0],cur=first;group++;do{A(i<es.length&&-es[i][0]===cur&&o[cur]===0,"wheel");o[cur]=group;cur=es[i++][1]}while(cur!==first)}
 let F=[];for(let i=0;i<m;i++)F.push(G[2*i].map(l=>Math.sign(l)*o[Math.abs(l)]));
 let re=BKS(group,F);A(re.v===v&&JSON.stringify(re.G)===JSON.stringify(G),"canonical regeneration");
 return {F,group};
 }
 for(let n of [6,12,24,48,96])for(let b of [0,1]){
 let {edges,F}=srcGraph(n,b),R=naeLift(edges.length,F),B=BKS(R.n,R.G);
 let oc=Array.from({length:B.v+1},()=>[0,0]),seen=new Set();
 for(let c of B.G){A(c.length===3&&new Set(c.map(Math.abs)).size===3,"proper");let s=c.slice().sort((a,b)=>a-b).join(",");A(!seen.has(s),"unique");seen.add(s);for(let l of c)oc[Math.abs(l)][+(l<0)]++}
 A(oc.slice(1).every(p=>p[0]===2&&p[1]===2),"balance");
 let d=decode(B.v,B.G);A(JSON.stringify(d.F)===JSON.stringify(R.G),"decode");
 let back=[],anchor=d.F[1][2];for(let i=0;i<d.F.length;i+=2){let [a,c,y]=d.F[i],[ny,e,z]=d.F[i+1];A(ny===-y&&z===anchor,"source adapter");back.push([a,c,e]);decChecks++}
 A(JSON.stringify(back)===JSON.stringify(F),"back");
 // Check parity rows from actual recovered CNF, XOR all recovered row charges and each edge incidence.
 let total=0,edgeCounts=Array(edges.length+1).fill(0);
 for(let i=0;i<back.length;i+=4){let block=back.slice(i,i+4),vs=block[0].map(Math.abs);A(vs.every((v,j)=>block.every(c=>Math.abs(c[j])===v)),"row scope");let forbidden=new Set(block.map(c=>c.reduce((s,l)=>s+ +(l<0),0)%2));A(forbidden.size===1&&new Set(block.map(c=>c.join(","))).size===4,"row parity");total^=(1-[...forbidden][0]);for(let v of vs)edgeCounts[v]++;decChecks+=4}
 A(total===b&&edgeCounts.slice(1).every(c=>c===2),"charge");
 // Validate target literal-to-constant/Boolean local substitution on sampled source assignments,
 // plus exact lifting of zero assignment on the even charge pair.
 for(let t=0;t<8;t++){let x=Array.from({length:edges.length+1},(_,i)=>i===0?0:+((i*7+t*13+i*t)%11<5));if(t===0)x.fill(0);
 let a=Array(R.n+1).fill(0);for(let i=1;i<=edges.length;i++)a[i]=x[i];for(let i=0;i<F.length;i++){let [u,v]=F[i];a[R.z+i+1]=+(!val(x,u)&&!val(x,v))}
 let z=Array(B.v+1).fill(0);for(let i=1;i<=B.L;i++)z[i]=a[B.o[i]];for(let ids of B.pairs)ids.forEach((v,j)=>z[v]=ew[j+1]);
 let E=B.G.filter(c=>!ok(z,c)).length,Ef=F.filter(c=>!ok(x,c)).length;
 A(E===2*Ef,"projected energy");if(b===0&&t===0)A(E===0,"SAT lift");projChecks+=B.G.length;
 }
 let data=dim(B.v,B.G),src=dim(edges.length,F);
 rows.push({vertices:n,charge:b,sourceVariables:edges.length,sourceClauses:F.length,sourceN:8*src.length,sourceSha256:digest(src),targetVariables:B.v,targetClauses:B.G.length,N:8*data.length,sha256:digest(data),decision:b?"UNSAT":"SAT",proof:b?"XOR all decoded vertex parity equations":"all source edge bits zero; verified BKS extension"});
 }
 return {rows,local,projChecks,decChecks,scope:"Cubic cycle plus diametric matching finite controls, not certified expanders. No physical CM or full bit time instrumentation."};
}
console.log(JSON.stringify(parityControl(),null,2));
