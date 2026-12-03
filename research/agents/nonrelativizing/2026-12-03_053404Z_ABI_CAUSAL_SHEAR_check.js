function checker(){
const rank=vs=>{let b=[];for(let x of vs){for(let i=31-Math.clz32(x);x;i=31-Math.clz32(x)){if(b[i])x^=b[i];else{b[i]=x;break}}}return b.filter(Boolean).length};
const n=4,a=2,pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push([i,j]);
let forms=0,cuts=0,games=0,points=0;
for(let code=0;code<4096;code++){
const coef=pairs.map((_,i)=>(code>>(2*i))&3);
const B=(u,v)=>pairs.reduce((z,[i,j],k)=>z^((((u>>i&1)*(v>>j&1))^((u>>j&1)*(v>>i&1)))?coef[k]:0),0);
const Y=Array.from({length:n+1},(_,i)=>Array.from({length:1<<(n-i)},(_,j)=>j<<i));
const Z=Y.map(ys=>Array.from({length:1<<n},(_,j)=>j).filter(u=>ys.every(v=>B(u,v)===0)));
const basis=[];const groups=[];
for(let i=n-1;i>=0;i--){
  let added=[];
  for(let j=0;j<=n;j++)for(let v of Y[i])if(Z[j].includes(v)&&rank([...basis,v])>basis.length){basis.push(v);added.push(v);}
  if(added.length!==1)throw Error("basis size");
  groups[i]=added[0];
}
if(rank(groups)!==n)throw Error("basis rank");
for(let i=1;i<n;i++){
 const flat=(u,ys)=>ys.reduce((z,v,j)=>z|(B(u,v)<<(a*j)),0);
 const old=Array.from({length:n},(_,j)=>1<<j);
 const yy=old.slice(i);
 const d=rank(old.map(u=>flat(u,yy)))-rank(yy.map(u=>flat(u,yy)));
 const r=rank(groups.slice(0,i).map(u=>flat(u,groups.slice(i))));
 if(d!==r)throw Error("rank mismatch");
 cuts++;
}
const q=v=>pairs.reduce((z,[i,j],k)=>z^(((v>>i&1)&&(v>>j&1))?coef[k]:0),v&3);
const trans=v=>groups.reduce((s,w,j)=>s^((v>>j&1)?w:0),0);
const qq=Array.from({length:16},(_,v)=>q(trans(v)));
for(let v=0;v<16;v++){let val=qq[0];for(let i=0;i<n;i++)if(v>>i&1)val^=qq[1<<i]^qq[0];for(const [i,j] of pairs)if((v>>i&1)&&(v>>j&1))val^=qq[(1<<i)|(1<<j)]^qq[1<<i]^qq[1<<j]^qq[0];if(val!==qq[v])throw Error("degree");points++;}
const fold=(pay,owners,i=0,x=0)=>i===n?pay(x):owners>>i&1?fold(pay,owners,i+1,x)&fold(pay,owners,i+1,x|(1<<i)):fold(pay,owners,i+1,x)|fold(pay,owners,i+1,x|(1<<i));
for(let owners=0;owners<16;owners++){const H=v=>v===3?1:0;if(fold(x=>H(q(x)),owners)!==fold(x=>H(qq[x]),owners))throw Error("causality");games++;}
forms++;
}
return {forms,cuts,games,points,discrepancies:0};
}
console.log(JSON.stringify(checker()));
