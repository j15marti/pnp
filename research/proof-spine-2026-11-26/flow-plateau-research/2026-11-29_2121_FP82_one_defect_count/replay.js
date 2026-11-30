// FP82 independent descent-count replay. Projected G only; does not authenticate raw target. Full Python target decoder used separately.
function replay(){
 const bits=Array.from({length:8},(_,i)=>[(i>>2)&1,(i>>1)&1,i&1]);
 const P=[[1,4,-5],[2,5,6],[3,-4,6],[4,-5,-6],[-4,5,-6]];
 const S=(l,a,b,c)=>[[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]];
 function energy(F,x){return F.filter(c=>c.every(l=>x[Math.abs(l)-1]!=(l>0?1:0))).length}
 let p={},s={};for(const v of bits){let h=[0,0,0,0];for(const z of bits)h[energy(P,[...v,...z])]++;p[v.join("")]=h}
 for(let a=0;a<2;a++){let h=[0,0,0,0];for(let j=0;j<128;j++){let z=Array.from({length:7},(_,i)=>(j>>i)&1);h[energy([...S([1,2,2],3,4,5),...S([1,-2,-2],6,7,8)],[a,...z])]++}s[a]=h}
 let W={};for(const v of bits){const h=p[v.map(x=>1-x).join("")],bad=Number(!v.some(Boolean));W[v.join("")]=[bad?0:h[0],bad?h[0]:h[1]]}
 const conv=(x,y)=>[x[0]*y[0],x[0]*y[1]+x[1]*y[0]];
 for(const d of bits){let a=[0,0];for(const aa of bits){let t=p[aa.map(x=>1-x).join("")].slice(0,2);for(let j=0;j<3;j++){let u=aa[j]*d[j];t=conv(t,[u?0:s[aa[j]][0],s[aa[j]][1-u]])}a=a.map((x,j)=>x+t[j])}let C=2*24**3,k=d.reduce((x,y)=>x+y,0),want=k===0?[C,24*C]:k===1?[0,5*C]:[0,0];if(a.join()!=want.join())throw Error("arc factor mismatch")}
 function source(extra,sat){let F=Array.from({length:8},(_,k)=>[1,2,3].map(v=>((k>>(v-1))&1)?-v:v));if(sat)F[7]=F[0];let n=3;for(let j=0;j<extra;j++){F.push([1,n+1,n+2]);n+=2}let a=n+1,p=n+2,q=n+3,t=q,G=[];for(const [x,y,z] of F)for(let rep=0;rep<2;rep++){++t;G.push([a,x,t],[-t,y,z])}for(const u of [p,-p])for(const v of [q,-q])G.push([-a,u,v]);return G}
 function dp(G){let last=new Map();G.forEach((c,i)=>c.forEach(l=>last.set(Math.abs(l),i)));let active=[],D=new Map([["|0|0",1n]]);
 for(let i=0;i<G.length;i++){let c=G[i],v=c.map(Math.abs),ix=new Map(active.map((a,j)=>[a,j])),next=[...new Set([...active,...v])].filter(a=>last.get(a)>i).sort((a,b)=>a-b),nd=new Map();
 for(const [key,count] of D){let [st,d0,e0]=key.split("|"),d=Number(d0),e=Number(e0);
 for(const b of bits){let dd=d,vals=new Map();for(let j=0;j<3;j++){let a=v[j],bit=b[j],old=ix.has(a)?Number(st[ix.get(a)]):2*bit+bit,f=old>>1,prev=old&1;dd+=Number(prev>bit);if(last.get(a)===i)dd+=Number(bit>f);vals.set(a,2*f+bit)}
 if(dd+e>1)continue;let ns=next.map(a=>vals.has(a)?vals.get(a):st[ix.get(a)]).join(""),w=W[b.map((x,j)=>x^Number(c[j]<0)).join("")];for(let j=0;j<=1-dd-e;j++){if(!w[j])continue;let k=ns+"|"+dd+"|"+(e+j);nd.set(k,(nd.get(k)||0n)+count*BigInt(w[j]))}
 }}D=nd;active=next}
 let a=D.get("|0|0")||0n,b=D.get("|0|1")||0n,d=D.get("|1|0")||0n,g=BigInt(G.length),C=24n**(3n*g)*2n**g;return [C*a,C*(b+24n*g*a+5n*d)]}
 let expected=[586547259,323481655,901033998,672707752,168083774,827052439,211035360,475624328,640228706,419679240],rows=[];for(const e of [0,4,16,64,256])for(const sat of [false,true]){let [a,b]=dp(source(e,sat));let mod=Number(b%1000000007n);if(mod!==expected[rows.length]||Boolean(a)!==sat)throw Error("common residue mismatch "+e+" "+sat+" "+mod);rows.push({extra:e,sat,bits0:a?a.toString(2).length:0,bits1:b.toString(2).length,residue0:Number(a%1000000007n),residue1:mod})}
 return rows
}
console.log(JSON.stringify(replay(),null,2));
