"use strict";
const result = (function checks(){
 let counts={affineRank:0,lowDensity:0,commonCover:0,parameters:0,quantifierOrder:0,field:0};
 function ok(cond,k){if(!cond)throw Error(k);counts[k]++}
 function pop(x){let k=0;while(x){x&=x-1;k++}return k}
 function rank(v,r){let b=Array(r).fill(0),k=0;for(let x of v){for(let i=r-1;i>=0;i--)if(x&(1<<i)){if(b[i])x^=b[i];else{b[i]=x;k++;break}}}return k}
 function elems(S,n){return Array.from({length:n},(_,i)=>i).filter(i=>S&(1<<i))}
 for(let r=1;r<=3;r++){let n=1<<r,full=(1<<n)-1;
   let subspaces=[];for(let Q=1;Q<=full;Q+=2){let q=elems(Q,n);if(q.every(a=>q.every(b=>Q&(1<<(a^b)))))subspaces.push({Q,d:rank(q,r)})}
   for(let S=1;S<=full;S++){let s=elems(S,n),a=rank(s.map(x=>x^s[0]),r);
     for(let d=0;d<r;d++){let failed=subspaces.some(({Q,d:e})=>e===d&&Array.from({length:n},(_,z)=>z).some(z=>s.every(x=>Q&(1<<(z^x)))));ok(failed===(a<=d),"affineRank")}
     for(let Q=0;Q<=full;Q++){if(pop(Q)*s.length>=n)continue;let covered=Array.from({length:n},(_,z)=>z).every(z=>s.some(x=>Q&(1<<(z^x))));ok(!covered,"lowDensity")}
   }
   let high=Array.from({length:full+1},(_,A)=>A).filter(A=>pop(A)>=Math.ceil(.75*n));
   let best=n;for(let S=1;S<=full;S++){let s=elems(S,n);let good=high.every(A=>Array.from({length:n},(_,z)=>z).every(z=>s.some(x=>A&(1<<(z^x)))));ok(good===(s.length>Math.floor(n/4)),"commonCover");if(good)best=Math.min(best,s.length)}
   ok(best===Math.floor(n/4)+1,"commonCover");
   for(let q=0;q<n;q++)ok((n-1)/n>=.5,"quantifierOrder");
   ok(!Array.from({length:n},(_,z)=>z).some(z=>Array.from({length:n},(_,q)=>q).every(q=>q!==z)),"quantifierOrder");
   ok(Array.from({length:n},(_,z)=>z).every(z=>Array.from({length:n},(_,q)=>q).every(q=>q!==z||q!==(z^1))),"quantifierOrder");
 }
 for(let r=1;r<=128;r++)for(let w=0;w<=256;w+=4){let t=18;while(Math.log2(2*(r*t+w+1))>=t/18)t*=2;let l=r*t+w+1;ok(Math.log2(2*l)<t/18&&r*t+w-l*t/18<0,"parameters")}
 function mul(a,b){let z=0;for(let j=0;j<4;j++){if(b&1)z^=a;b>>=1;a<<=1;if(a&16)a^=19}return z}
 function evalp(p,x){let z=0;for(let i=p.length-1;i>=0;i--)z=mul(z,x)^p[i];return z}
 for(let c=1;c<4096;c++){let p=[c&15,(c>>4)&15,(c>>8)&15];while(p.length&&!p.at(-1))p.pop();let roots=0;for(let x=0;x<16;x++)roots+=evalp(p,x)===0;ok(roots<=p.length-1,"field")}
 for(let x=0;x<16;x++)ok((mul(x,x)^x)===0?(x===0||x===1):(x!==0&&x!==1),"field");
 return {counts,total:Object.values(counts).reduce((a,b)=>a+b,0)}
})();
console.log(JSON.stringify(result,null,2));
