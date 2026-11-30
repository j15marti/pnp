function check(){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 let local=0,words=0,tests=0,guards=0,entropyChecks=0,minRatio=Infinity;
 function S(l,p,q,r){return [[l[0],-p,q],[l[1],-q,r],[l[2],p,-r],[p,q,r],[-p,-q,-r]]}
 function build(b,a,bad){let F=[];for(let i=0;i<b;i++){let u=9*i+1,z=u+1,v=u+8,nv=9*((i+1)%b)+9, l=(a>>i&1)?u:-u;F.push(...S([l,z,z],u+2,u+3,u+4),...S([l,-z,-z],u+5,u+6,u+7));if(bad&&i===0)nv=-nv;F.push([-l,v,-nv],[-l,-v,nv]);}return F}
 function ok(x,F){for(let C of F){let sat=false;for(let l of C){tests++;if(((x>>(Math.abs(l)-1))&1)===(l>0?1:0)){sat=true;break}}if(!sat)return false}return true}
 for(let l=0;l<8;l++){let c=0;const F=S([1,2,3],4,5,6);for(let x=0;x<8;x++){local++;if(ok(l+8*x,F))c++}assert(c===2*((l&1)+((l>>1)&1)+((l>>2)&1)),"S weight")}
 let results=[];
 for(let a=0;a<4;a++)for(let bad=0;bad<2;bad++){let b=2,n=18,F=build(b,a,bad),p=Array(n).fill(0),q=p.slice(),keys=new Set();for(let C of F){assert(new Set(C.map(Math.abs)).size===3,"distinct");keys.add(C.slice().sort((a,b)=>a-b).join(","));for(let l of C)(l>0?p:q)[Math.abs(l)-1]++}assert(keys.size===F.length&&p.every(x=>x===2)&&q.every(x=>x===2),"balance");let counts=[0,0,0,0];for(let x=0;x<2**n;x++){words++;if(ok(x,F))counts[(x&1)+2*((x>>9)&1)]++}for(let t=0;t<4;t++){guards++;assert(counts[t]===(!bad&&t===a?2*24**b:0),"count")}results.push({a,bad,counts});}
 const h=p=>p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
 let seed=17;function rng(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 for(let b=3;b<=7;b++)for(let r=2;r<=Math.min(4,b);r++){
 let pool=[];for(let mask=1;mask<1<<b;mask++){let v=[];for(let i=0;i<b;i++)if(mask>>i&1)v.push(i);if(v.length!==r)continue;for(let a=0;a<1<<b;a++)if((a&mask)===a)pool.push([mask,a])}
 for(let trial=0;trial<20;trial++){let L=1+rng(pool.length),A=pool.slice();for(let i=0;i<L;i++){let j=i+rng(A.length-i);[A[i],A[j]]=[A[j],A[i]]}A=A.slice(0,L);let H=new Map();for(let a=0;a<1<<b;a++){let key=A.map(([m,v])=>(a&m)===v?1:0).join("");H.set(key,(H.get(key)||0)+1)}let E=0;for(let v of H.values())E-=v/(1<<b)*Math.log2(v/(1<<b));let c=2**(-r)*h(2**(-r))/(2*r);assert(E+1e-9>=c*L**(1/r),"entropy");entropyChecks++;minRatio=Math.min(minRatio,E/(L**(1/r)));}
 }
 return {local,words,tests,guards,entropyChecks,minRatio,results};
}
console.log(JSON.stringify(check(),null,2));
