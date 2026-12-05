// QGC finite semantic controls; Node.js; no dependencies.
function check(){
 const rng=(()=>{let s=20261205;return n=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return Math.floor(s/4294967296*n)}})();
 const all=(n,k)=>Array.from({length:k**n},(_,j)=>Array.from({length:n},(_,i)=>Math.floor(j/k**i)%k));
 const clauses=n=>all(n,3).map(x=>x.flatMap((v,i)=>v===1?[]:[v===2?i+1:-i-1]));
 const wt=(w,l)=>l>0?w[l-1]:2-w[-l-1];
 const valid=(F,w)=>F.every(C=>C.reduce((a,l)=>a+wt(w,l),0)<=2);
 const role=(F,n)=>all(n,3).find(w=>valid(F,w));
 const sat=(F,n)=>all(n,2).some(a=>F.every(C=>C.some(l=>a[Math.abs(l)-1]===(l>0?1:0))));
 const canonical=(F,n)=>{let L=Array.from({length:2*n},(_,i)=>i%2?-(i+1)/2:i/2+1), idx=l=>L.indexOf(l),R=L.map((l,i)=>L.map((m,j)=>i===j));
 for(const C of F)for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){R[idx(C[i])][idx(-C[j])]=true;R[idx(C[j])][idx(-C[i])]=true;}
 for(let k=0;k<L.length;k++)for(let i=0;i<L.length;i++)for(let j=0;j<L.length;j++)R[i][j]||=R[i][k]&&R[k][j];
 let ids=L.map((l,i)=>L.findIndex((m,j)=>R[i][j]&&R[j][i])), rem=[...new Set(ids)],rank={};let t=0;
 while(rem.length){let x=rem.find(x=>!rem.some(y=>y!==x&&R[y][x]));if(x===undefined)throw Error('DAG');rank[x]=t++;rem=rem.filter(y=>y!==x);}
 let w=Array.from({length:n},(_,i)=>1+Math.sign(rank[ids[2*i]]-rank[ids[2*i+1]]));
 if(!valid(F,w)&&!F.some(C=>C.filter(l=>ids[idx(l)]===ids[idx(-l)]).length>=3))throw Error('no triple');
 return valid(F,w)?w:null;};
 let out={formulas:0,admitted:0,nonadmitted:0,unsatCores:0,recognitionCores:0};
 function test(F,n){out.formulas++;let w=role(F,n),u=canonical(F,n);if(!!w!==!!u)throw Error('recognition mismatch');
 if(w){out.admitted++;if(!sat(F,n)){let C=F.slice();for(let i=C.length-1;i>=0;i--){let D=C.filter((_,j)=>j!==i);if(!sat(D,n))C=D;}if(C.length>Math.max(1,2*n))throw Error('UNSAT core bound');out.unsatCores++;}}
 else {out.nonadmitted++;let C=F.slice();for(let i=C.length-1;i>=0;i--){let D=C.filter((_,j)=>j!==i);if(!role(D,n))C=D;}if(C.length>n+1)throw Error('Helly core bound');out.recognitionCores++;}}
 for(let n=0;n<=2;n++){let C=clauses(n);for(let i=0;i<2**C.length;i++)test(C.filter((_,j)=>i>>j&1),n);}
 for(let n=3;n<=4;n++){let C=clauses(n);for(let t=0;t<600;t++){let W=all(n,3)[rng(3**n)],D=t%2?C.filter(c=>valid([c],W)):C;let F=D.filter(()=>rng(5)===0);test(F,n);}}
 return out;
}
console.log(check());
