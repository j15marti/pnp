// M49-PGC finite controls, not an asymptotic proof.
function check(){
 let counts={gaps:0,rank:0,characters:0}; let seed=123456789;
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function assert(x,k){if(!x)throw Error(k);counts[k]++}
 function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 function select(n,orders){let A=Array.from({length:n},(_,i)=>i),B=A.map(i=>i+n);
 for(const order of orders){let pos=[];order.forEach((v,i)=>pos[v]=i);A.sort((a,b)=>pos[a]-pos[b]);B.sort((a,b)=>pos[a]-pos[b]);let q=Math.floor(A.length/4);if(!q)throw Error("too few");
 if(pos[A[2*q-1]]<pos[B[2*q-1]]){A=A.slice(0,q);B=B.slice(-q)}else{A=A.slice(-q);B=B.slice(0,q)}}
 for(const order of orders){let pos=[];order.forEach((v,i)=>pos[v]=i);let a=A.map(v=>pos[v]),b=B.map(v=>pos[v]);let gap=Math.max(Math.min(...a)-Math.max(...b),Math.min(...b)-Math.max(...a));assert(gap>=A.length,"gaps")}
 assert(A.length===Math.floor(n/4**orders.length)&&A.length===B.length,"gaps")}
 function enumerate(a,i){if(i===a.length){select(4,[a]);return}for(let j=i;j<a.length;j++){[a[i],a[j]]=[a[j],a[i]];enumerate(a,i+1);[a[i],a[j]]=[a[j],a[i]]}}
 enumerate(Array.from({length:8},(_,i)=>i),0);
 for(let z=0;z<1500;z++){let p=1+rand(3),n=4**p*(1+rand(3));select(n,Array.from({length:p},()=>perm(2*n)))}
 function field(w,poly){let size=1<<w;function mul(a,b){let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&size)a^=poly}return r}function inv(a){for(let i=1;i<size;i++)if(mul(a,i)===1)return i;throw Error("zero")}return{mul,inv,size,w}}
 function rank(rows){let a=rows.slice(),r=0;for(let bit=0;bit<30;bit++){let j=a.findIndex((x,i)=>i>=r&&((x>>>bit)&1));if(j<0)continue;[a[r],a[j]]=[a[j],a[r]];for(let i=r+1;i<a.length;i++)if((a[i]>>>bit)&1)a[i]^=a[r];r++}return r}
 for(let [w,poly] of [[2,7],[3,11],[4,19],[5,37]]){let F=field(w,poly),n=F.size/2;for(let z=0;z<400;z++){let m=1+rand(Math.min(n,Math.floor(30/w))),a=perm(n).slice(0,m),b=perm(n).slice(0,m).map(i=>i+n),rows=[];for(let i of a)for(let k=0;k<w;k++){let row=0,pos=0;for(let j of b)for(let l=0;l<w;l++){row|=(F.mul(F.mul(1<<k,F.inv(i^j)),1<<l)&1)<<pos;pos++}rows.push(row)}assert(rank(rows)===m*w,"rank")}}
 let F=field(2,7),C=[[F.inv(0^2),F.inv(0^3)],[F.inv(1^2),F.inv(1^3)]];
 let H=Array.from({length:16},(_,a)=>Array.from({length:16},(_,b)=>{let s=0;for(let i=0;i<2;i++)for(let j=0;j<2;j++)s^=F.mul(F.mul((a>>(2*i))&3,C[i][j]),(b>>(2*j))&3);return (s&1)?-1:1}));
 for(let i=0;i<16;i++)for(let j=0;j<16;j++)assert(H[i].reduce((r,v,k)=>r+v*H[j][k],0)===(i===j?16:0),"characters");
 return counts
}
console.log(check());

function buffered(){
 let seed=372498,checks=0;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 function perm(n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 for(let z=0;z<1000;z++){let l=1+rnd(3),n=6**l*(1+rnd(2)),A=Array.from({length:n},(_,i)=>i),B=A.map(i=>i+n),orders=Array.from({length:l},()=>perm(2*n));
 for(let order of orders){let pos=[];order.forEach((v,i)=>pos[v]=i);let q=Math.floor(A.length/6);let keep=a=>a.filter(i=>pos[i]>=q&&pos[i]<2*n-q).sort((a,b)=>pos[a]-pos[b]).slice(0,4*q);A=keep(A);B=keep(B);if(A.length!==4*q||B.length!==4*q)throw Error("capacity");checks++;if(pos[A[2*q-1]]<pos[B[2*q-1]]){A=A.slice(0,q);B=B.slice(-q)}else{A=A.slice(-q);B=B.slice(0,q)}}
 let m=Math.floor(n/6**l);if(A.length!==m||B.length!==m)throw Error("size");checks++;
 for(let order of orders){let pos=[];order.forEach((v,i)=>pos[v]=i);let a=A.map(i=>pos[i]),b=B.map(i=>pos[i]);if(Math.min(...a,...b)<m||Math.max(...a,...b)>=2*n-m)throw Error("edge buffer");checks++;if(Math.max(Math.min(...a)-Math.max(...b),Math.min(...b)-Math.max(...a))<m)throw Error("middle buffer");checks++}}
 return checks
}
console.log({buffered:buffered()});
