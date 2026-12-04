// META6-AQC-1 checker; independent finite enumeration of affine restrictions.
function pop(x){let n=0;while(x){n++;x&=x-1}return n}
function subs(n){const all=[[0]],seen=new Set(["0"]);for(let i=0;i<all.length;i++){let L=all[i];for(let v=1;v<(1<<n);v++){if(L.includes(v))continue;let Q=L.concat(L.map(x=>x^v)).sort((a,b)=>a-b),k=Q.join(",");if(!seen.has(k)){seen.add(k);all.push(Q)}}}return all}
function check(){let graphs=0,subspaceChecks=0,cosetChecks=0,quadraticChecks=0;
for(let n=1;n<=4;n++){let es=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)es.push([i,j]);let Ls=subs(n);
for(let mask=0;mask<(1<<es.length);mask++){graphs++;let E=es.filter((_,i)=>mask>>i&1),alpha=0,best=0;for(let x=0;x<(1<<n);x++)if(E.every(([i,j])=>!(x>>i&1)||!(x>>j&1)))alpha=Math.max(alpha,pop(x));
let W=x=>E.reduce((s,[i,j],k)=>s|(((x>>i&1)&(x>>j&1))<<k),0);
for(let L of Ls){let ok=true;for(let u of L)for(let v of L)if((W(u)^W(v)^W(u^v)^W(0))!==0)ok=false;let rankok=E.every(([i,j])=>new Set(L.map(x=>((x>>i&1)<<1)|(x>>j&1))).size<=2);if(ok!==rankok)throw Error("polar/projection");subspaceChecks++;if(ok){best=Math.max(best,Math.log2(L.length));for(let a=0;a<(1<<n);a++){for(let u of L)for(let v of L)if((W(a)^W(a^u)^W(a^v)^W(a^u^v))!==0)throw Error("coset");cosetChecks++}}}
if(best!==alpha)throw Error("independence");
}
// Every pair of scalar quadratic forms on n=3; check translation invariance of affine restrictions.
if(n===3){for(let a=0;a<8;a++)for(let b=0;b<8;b++){let W=x=>[a,b].reduce((s,mask,k)=>s|((es.reduce((r,[i,j],e)=>r^((mask>>e&1)&(x>>i&1)&(x>>j&1)),0))<<k),0);for(let L of Ls){let polar=L.every(u=>L.every(v=>(W(u)^W(v)^W(u^v)^W(0))===0));for(let t=0;t<8;t++){let aff=L.every(u=>L.every(v=>(W(t)^W(t^u)^W(t^v)^W(t^u^v))===0));if(aff!==polar)throw Error("quadratic");quadraticChecks++}}}}
}return {graphs,subspaceChecks,cosetChecks,quadraticChecks,failures:0}}
const result=check(); if(typeof console!=="undefined")console.log(JSON.stringify(result));