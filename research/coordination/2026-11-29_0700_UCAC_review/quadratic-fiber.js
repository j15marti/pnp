function experiment(){
 let seed=97341;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16};const bit=(x,i)=>Number((x>>BigInt(i))&1n);
 const parity=x=>{let a=0;while(x){a^=1;x&=x-1n}return a};
 // A polynomial is a set of monomial masks; duplicate terms cancel.
 const xor=(a,b)=>{let q=new Set(a);for(let x of b)q.has(x)?q.delete(x):q.add(x);return [...q]};
 const ev=(q,x)=>q.reduce((a,m)=>a^Number((x&m)===m),0);
 let costs={polar:0,term:0,descriptor:0,eval:0,brute:0};
 function acquire(Q,b,p){
  let D=[];for(let alpha=0;alpha<2**Q.length;alpha++){
   let q=[];for(let i=0;i<Q.length;i++)if((alpha>>i)&1)q=xor(q,Q[i]);
   const low=(1n<<BigInt(b))-1n,C=q.filter(m=>(m&~low)===0n);
   function L(v){let z=v<<BigInt(b),a=[];for(let m of q){costs.term++;let priv=m&~low;if(priv!==0n&&(priv&z)===priv){let t=m&low;if(a.includes(t))a=a.filter(x=>x!==t);else a.push(t)}}return a}
   const B=(u,v)=>{costs.polar++;let a=u<<BigInt(b),d=v<<BigInt(b);return ev(q,a^d)^ev(q,a)^ev(q,d)^ev(q,0n)};
   let basis=Array.from({length:p},(_,i)=>1n<<BigInt(i)),pairs=[];
   for(;;){let ij=null;outer:for(let i=0;i<basis.length;i++)for(let j=i+1;j<basis.length;j++)if(B(basis[i],basis[j])){ij=[i,j];break outer}if(!ij)break;
    let [i,j]=ij,u=basis[i],v=basis[j];basis=basis.filter((_,k)=>k!==i&&k!==j).map(w=>w^(B(w,v)?u:0n)^(B(w,u)?v:0n));pairs.push([L(u),L(v)])
   }
   let rad=basis.map(L);costs.descriptor+=C.length+pairs.reduce((n,[u,v])=>n+u.length+v.length,0)+rad.reduce((n,x)=>n+x.length,0);
   D.push({C,pairs,rad,weight:1n<<BigInt(p-pairs.length)})
  }return D
 }
 function count(D,y,r){let s=0n;for(let d of D){costs.eval++;if(d.rad.some(q=>ev(q,y)))continue;let phase=ev(d.C,y);for(let [u,v] of d.pairs)phase^=ev(u,y)&ev(v,y);s+=phase?-d.weight:d.weight}let den=1n<<BigInt(r);if(s<0n||s%den)throw Error("count");return s/den}
 let controls={systems:0,queries:0,sat:0,unsat:0,checks:0};
 for(let a=0;a<240;a++){let b=1+rand()%4,p=1+rand()%5,r=1+rand()%4,n=b+p,mon=[0n];for(let i=0;i<n;i++){mon.push(1n<<BigInt(i));for(let j=i+1;j<n;j++)mon.push((1n<<BigInt(i))|(1n<<BigInt(j)))}let Q=Array.from({length:r},()=>mon.filter(()=>rand()%5===0)),D=acquire(Q,b,p);controls.systems++;for(let y=0;y<2**b;y++){let z=0n;for(let x=0;x<2**p;x++){costs.brute++;if(Q.every(q=>!ev(q,BigInt(y)|(BigInt(x)<<BigInt(b)))))z++}let got=count(D,BigInt(y),r);if(got!==z)throw Error("mismatch");controls.queries++;controls[z?"sat":"unsat"]++;}}
 let growing=[];for(let k of [2,4,8,16,32,64]){let b=1,p=4;let q=[1n,2n|4n,8n|16n],D=acquire([q],b,p),bad=acquire([q,xor(q,[0n])],b,p);let c0=count(D,0n,1),c1=count(D,1n,1);if(c0!==10n||c1!==6n||count(bad,0n,2)||count(bad,1n,2))throw Error("paired");growing.push({blocks:k,private:4*k,flatCoverOnY1:(3n**BigInt(k)).toString(),factorizedTerms:2*k,counts:[(c0**BigInt(k)).toString(),(c1**BigInt(k)).toString()],unsatCount:"0"})}
 return {controls,growing,costs}
}
console.log(JSON.stringify(experiment(),null,2));
