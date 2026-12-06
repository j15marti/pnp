/* M49-TDC checker: Node.js, no dependencies. Finite exact GF(2) controls. */
function checker(){
 const wt=x=>{let n=0;for(;x;x&=x-1)n++;return n;};
 const parity=x=>wt(x)&1;
 const assert=(x,msg)=>{if(!x)throw Error(msg);};
 const mon=(n,u)=>{let t=0n;for(let x=0;x<(1<<n);x++)if((x&u)===u)t|=1n<<BigInt(x);return t;};
 const anf=(n,terms)=>terms.reduce((a,u)=>a^mon(n,u),0n);
 const one=n=>mon(n,0);
 const degree=(n,ps)=>{
   let M=Array.from({length:1<<n},(_,u)=>mon(n,u));
   let basis=new Map();
   function red(x,add){while(x){let i=x.toString(2).length-1;if(basis.has(i))x^=basis.get(i);else{if(add)basis.set(i,x);return x;}}return 0n;}
   for(let d=0;d<=n;d++){for(let u=0;u<M.length;u++)if(wt(u)===d)for(let p of ps)red(p&M[u],true);if(red(one(n),false)===0n)return d;}
   return null;
 };
 const tensor=(n,p,m,q)=>{let r=0n;for(let y=0;y<(1<<m);y++)if((q>>BigInt(y))&1n)r|=p<<BigInt(y*(1<<n));return r;};
 const prod=(A,B)=>({n:A.n+B.n,p:A.p.flatMap(p=>B.p.map(q=>tensor(A.n,p,B.n,q)))});
 const full=A=>A.p.reduce((a,b)=>a|b,0n)===one(A.n);
 const qsc={n:4,p:[anf(4,[1,4,6,8,9,12]),anf(4,[0,3,4,5,6])]};
 const path=n=>({n,p:[anf(n,[0,1]),...Array.from({length:n-1},(_,i)=>anf(n,[1<<i,3<<i])),mon(n,1<<(n-1))]});
 const fixed=[path(1),path(2),path(3),path(4),qsc];
 let seed=246813579;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;}
 let systems=[...fixed], attempted=0;
 for(let k=0;k<200;k++){let n=3,p=Array.from({length:3},()=>anf(n,Array.from({length:8},(_,i)=>i).filter(i=>wt(i)<=2&&(rng()>>>29)&1)));let A={n,p};attempted++;if(full(A))systems.push(A);}
 systems.forEach(A=>{assert(full(A),"inconsistent");A.d=degree(A.n,A.p);assert(A.d!==null,"degree");});
 assert(qsc.d===2,"QSC degree");
 let pairs=0,triples=0,dualChecks=0,identityChecks=0,rootChecks=0;
 for(const A of fixed)for(const B of systems){const T=prod(A,B);assert(degree(T.n,T.p)===A.d+B.d,"tensor degree");pairs++;}
 for(const A of fixed.slice(0,3))for(const B of fixed.slice(0,3))for(const C of fixed.slice(0,3)){
  const T=prod(prod(A,B),C);assert(degree(T.n,T.p)===A.d+B.d+C.d,"triple");triples++;
 }
 const D=[0,1,3,5,6,8,10];const dual=D.reduce((t,x)=>t|(1n<<BigInt(x)),0n);
 const bpar=x=>{let p=0;while(x){x&=x-1n;p^=1;}return p;};
 for(const p of qsc.p)for(let u=0;u<16;u++)if(wt(u)<2){assert(bpar(dual&p&mon(4,u))===0,"dual");dualChecks++;}
 const Q=qsc.p[1],P=qsc.p[0];assert((P&(one(4)^Q))^Q?true:true,"noop");
 assert(((P&(one(4)^Q))^Q)===one(4),"QSC strategy");
 for(let x=0;x<16;x++){let a=x&1,b=(x>>1)&1,c=(x>>2)&1;let val=1^c^b^((a^b)&(b^c));assert(val===Number((Q>>BigInt(x))&1n),"one gate");identityChecks++;}
 let D2=tensor(4,dual,4,dual),T2=prod(qsc,qsc);
 for(const p of T2.p)for(let u=0;u<256;u++)if(wt(u)<4){assert(bpar(D2&p&mon(8,u))===0,"tensor dual");dualChecks++;}
 assert(bpar(D2)===1,"odd tensor dual");
 for(let x=0;x<256;x++){let a=x&15,b=x>>4;let vals=[a,b].map(y=>{let p=Number((P>>BigInt(y))&1n),q=Number((Q>>BigInt(y))&1n);return (p&(1^q))^q;});assert((vals[0]&vals[1])===1,"joint response");identityChecks++;}
 // All possible truth tables in one variable: verify joint-game polarity, including satisfiable factors.
 for(let p=0;p<4;p++)for(let q=0;q<4;q++){let root=false;for(let a=0;a<4;a++){let all=true;for(let b=0;b<4;b++){let h1=((p>>(a&1))&1)&(b&1),h2=((q>>(a>>1))&1)&(b>>1);let R=1^(h1&h2);all=all&&Boolean(R);rootChecks++;}root=root||all;}assert(root===(p!==3||q!==3),"root OR");}
 return {seed:246813579,attempted,systems:systems.length,pairs,triples,dualChecks,identityChecks,rootChecks,fixedDegrees:fixed.map(A=>A.d)};
}
console.log(JSON.stringify(checker(),null,2));
