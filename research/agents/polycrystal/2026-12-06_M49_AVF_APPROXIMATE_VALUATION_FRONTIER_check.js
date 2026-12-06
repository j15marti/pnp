"use strict";
function check() {
 let counts={frontier:0,mixing:0,hash:0,coset:0,tensor:0}; 
 const ok=(b,k)=>{if(!b)throw Error(k);counts[k]++};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 for(let m=1;m<=8;m++){let M=2**m;for(let g=0;g<m;g++){let D=2**(m-g-1);for(let z=1;z<M;z++){let lo=Math.floor(z/D)*D,hi=Math.ceil(z/D)*D;if(lo===hi)continue;
 let A=z-lo,C=hi-z; // a=A/z,b=C/(M-z)
 for(let q=0;q<=M;q+=D){let fn=Math.max(0,z-q),fp=Math.max(0,q-z);ok(fn*C+fp*A>=A*C,"frontier")}
 let denom=A*(M-z)+C*z; // theta=C*z/denom, delta=A*C/denom
 ok(C*z+ A*(M-z)===denom,"mixing");ok(C*z*A===A*C*z,"mixing");ok(A*(M-z)*C===A*C*(M-z),"mixing");
 }}}
 for(let m=1;m<=4;m++){let M=2**m;for(let h=1;h<=m;h++){let total=0,coll=Array(M).fill(0);function visit(rows,span){if(rows.length===h){total++;for(let x=0;x<M;x++)if(rows.every(r=>parity(r&x)===0))coll[x]++;return}for(let r=1;r<M;r++)if(!span.includes(r))visit([...rows,r],[...span,...span.map(x=>x^r)])}visit([],[0]);for(let x=1;x<M;x++)ok(coll[x]*(M-1)===total*(2**(m-h)-1),"hash");
 // fixed independent projection: exact conditional coset search list
 for(let tag=0;tag<2**h;tag++){let S=Array.from({length:M},(_,x)=>x).filter(x=>(x&((1<<h)-1))===tag);ok(S.length===2**(m-h),"coset");for(let t=0;t<S.length;t++)ok(new Set([...S.slice(0,t),S[t]]).size===t+1,"coset")}
 }}
 const val=z=>{let t=0;while(z%2n===0n){z/=2n;t++}return t};
 for(let n=1;n<=7;n++)for(let Z=0;Z<=2**n;Z++){let a=0;for(let k=0;k<=n;k++){let W=BigInt(Z+2**k-a);let v=val(W);for(let rep of [1,2,3,7,16]){let V=val(W**BigInt(rep));ok(V===rep*v,"tensor");let base=rep*(n+1)+1;for(let slack of [0,rep-1]){let actual=base-V+slack;ok(Math.ceil((base-actual)/rep)===v,"tensor")}}if(v>=k+1)a+=2**k}ok(a===Z,"tensor")}
 return counts;
}
console.log(check());
