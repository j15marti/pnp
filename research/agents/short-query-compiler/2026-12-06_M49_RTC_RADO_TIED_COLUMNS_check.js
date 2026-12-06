(function checker(){
const assert=(x,m)=>{if(!x)throw Error(m)};
let seed=349113;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
function rank(cols){let b=Array(30).fill(0),r=0;for(let x of cols){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;r++;break}}}return r}
function wt(x){let c=0;while(x){x&=x-1;c++}return c}
function mat(A,U,V,z){return A.map((a,j)=>U.reduce((v,u,i)=>v^((((z>>i)&1)&&((V[i]>>j)&1))?u:0),a))}
function lift(A,U,V,z){const n=A.length;return [...A.map((a,j)=>V.reduce((v,row,i)=>v^(((row>>j)&1)<<(n+i)),a)),...U.map((u,i)=>(1<<(n+i))^(((z>>i)&1)?u:0))]}
let rankChecks=0,minmaxChecks=0,roundChecks=0,parityChecks=0,gapChecks=0,cacheChecks=0;
for(let trial=0;trial<600;trial++){
 let n=1+rnd(5),r=1+rnd(6),g=1+rnd(r), A=Array.from({length:n},()=>rnd(1<<n)),U=Array.from({length:r},()=>rnd(1<<n)),V=Array.from({length:r},()=>rnd(1<<n)),group=Array.from({length:r},(_,i)=>i<g?i:rnd(g));
 let F=lift(A,U,V,0).slice(0,n),f=rank(F),best=-1,bestT=-1,par=0,def=0;
 for(let z=0;z<(1<<r);z++){let rr=rank(mat(A,U,V,z));assert(rank(lift(A,U,V,z))===r+rr,"rank lift");rankChecks++;best=Math.max(best,rr);par^=+(rr===n);let t=0;for(let j=0;j<g;j++){let ix=group.map((x,i)=>x===j?i:-1).filter(i=>i>=0),ones=ix.filter(i=>(z>>i)&1).length;if(ones*2>ix.length)for(let i of ix)t|=1<<i}assert(rank(mat(A,U,V,t))>=rr-wt(t^z),"rounding");roundChecks++}
 for(let mask=0;mask<(1<<r);mask++){let C=[...F];for(let i=0;i<r;i++)if((mask>>i)&1)C.push(1<<(n+i),(1<<(n+i))^U[i]);def=Math.max(def,wt(mask)-(rank(C)-f))}
 assert(best===f-def,"Rado rank");minmaxChecks++;
 assert(par===+(rank([...F,...U])===n+r),"split parity via differences");parityChecks++;
 for(let z=0;z<(1<<g);z++){let t=group.reduce((a,j,i)=>a|(((z>>j)&1)<<i),0);bestT=Math.max(bestT,rank(mat(A,U,V,t)))}
 let budget=Array.from({length:g},(_,j)=>Math.floor(group.filter(x=>x===j).length/2)).reduce((a,b)=>a+b,0);
 assert(bestT<=best&&bestT>=best-budget,"tie gap");gapChecks++;
}
for(let d=1;d<=5;d++){let A=Array(2*d).fill(0),U=[],V=[];for(let j=0;j<d;j++){A[2*j+1]=1<<(2*j+1);for(let i=0;i<2;i++){U.push(1<<(2*j+i));V.push(1<<(2*j+i))}}let split=0,tied=0;for(let z=0;z<(1<<(2*d));z++)split=Math.max(split,rank(mat(A,U,V,z)));for(let z=0;z<(1<<d);z++){let t=0;for(let j=0;j<d;j++)if((z>>j)&1)t|=3<<(2*j);tied=Math.max(tied,rank(mat(A,U,V,t)))}assert(split===2*d&&tied===d,"tight gap");gapChecks++}
const hb=p=>p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
for(let mask=0;mask<256;mask++){let sizes=[0,0],ones=Array.from({length:2},()=>[0,0,0]);for(let u=0;u<8;u++){let s=(mask>>u)&1;sizes[s]++;for(let j=0;j<3;j++)ones[s][j]+=(u>>j)&1}let cond=0,amb=0;for(let s=0;s<2;s++)if(sizes[s])for(let j=0;j<3;j++){let p=ones[s][j]/sizes[s];cond+=sizes[s]/8*hb(p);amb+=sizes[s]/8*+(p>0&&p<1)}assert(cond+1e-10>=3-hb(sizes[1]/8)&&amb+1e-10>=cond,"cache entropy and ambiguity");cacheChecks++}
return {rankChecks,minmaxChecks,roundChecks,parityChecks,gapChecks,cacheChecks,total:rankChecks+minmaxChecks+roundChecks+parityChecks+gapChecks+cacheChecks}
})();
