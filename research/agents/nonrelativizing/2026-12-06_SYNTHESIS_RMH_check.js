// M49-RMH finite controls. Run: node RMH_check.js
function check(){
let spacesChecked=0, agreementMasks=0, selectorChecks=0, starChecks=0, sharp=0;
function span(gens){let a=[0];for(let v of gens)if(!a.includes(v))a=a.concat(a.map(x=>x^v));return a;}
function masks(N,max){let out=[];function rec(start,k,v){if(!k){out.push(v);return;}for(let i=start;i<=N-k;i++)rec(i+1,k-1,v|(1<<i));}for(let k=0;k<=max;k++)rec(0,k,0);return out;}
for(let m=2;m<=4;m++){
 let N=1<<m, all=(1<<N)-1, X=Array.from({length:m},(_,i)=>Array.from({length:N},(_,x)=>((x>>i)&1)<<x).reduce((a,b)=>a|b,0)), A=span([all,...X]);
 let seen=new Map();for(let a of A)for(let b of A){let v=a&b;if(A.includes(v))continue;let B=span([all,...X,v]).sort((a,b)=>a-b);seen.set(B.join(","),B);}
 for(let g=0;g<=Math.min(1,m-2);g++){
  let E=2**(m-g-1)-1;
  for(let B of (g===0?[A]:[A,...seen.values()])){
   spacesChecked++;
   for(let bad of masks(N,E-1)){
    agreementMasks++;let good=all^bad, restrictions=new Set(B.map(v=>v&good));
    for(let f of B){if(f===0||f===all)continue;selectorChecks++;
     if(X.every(x=>restrictions.has((x&f)&good)))throw Error("multiplier counterexample");
    }
   }
   for(let D=g+1;D<m;D++){
    let EStar=N/2-2**(m-(D-g+1));
    for(let bad of masks(N,EStar-1)){
     starChecks++;let good=all^bad, restrictions=new Set(B.map(v=>v&good));
     if(X.slice(1,D+1).every(x=>restrictions.has((X[0]&x)&good)))throw Error("star counterexample");
    }
   }
  }
 }
}
for(let m=2;m<=12;m++)for(let g=0;g<=m-2;g++){
 let count=0;for(let x=0;x<2**m;x++){let f=(x&((1<<(g+1))-1))===((1<<(g+1))-1);if(f&&(x>>(g+1)))count++;}
 if(count!==2**(m-g-1)-1)throw Error("sharpness");sharp++;
}
return {spacesChecked,agreementMasks,selectorChecks,starChecks,sharp,failures:0};
}
console.log(JSON.stringify(check()));