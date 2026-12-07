// M49-RAC finite checks; run node this-file.js. Deterministic seed.
console.log((function checker(){
 let seed=0x1b37cafe;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
 const par=x=>{x^=x>>>16;x^=x>>>8;x^=x>>>4;return (0x6996>>>(x&15))&1};
 let counts={flat:0,row:0,rectangle:0,cheb:0,coeff:0,outer:0,hybrid:0};
 function ck(v,k){if(!v)throw Error("failure "+k+" "+JSON.stringify(counts));counts[k]++}
 function T(d,x){let a=1,b=x;if(!d)return a;for(let j=1;j<d;j++){let c=2*x*b-a;a=b;b=c}return b}
 function spec(s,eta){if(s===1)return {d:1,eval:u=>1-u,coeff:[1,-1]};let d=Math.ceil(Math.sqrt(s)/2*Math.log(2/eta)),A=(s+1)/(s-1),B=2*s/(s-1),D=T(d,A);
 let p=[1],q=[A,-B];for(let i=1;i<d;i++){let r=Array(q.length+1).fill(0);for(let j=0;j<q.length;j++){r[j]+=2*A*q[j];r[j+1]-=2*B*q[j]}for(let j=0;j<p.length;j++)r[j]-=p[j];p=q;q=r}
 return {d,eval:u=>T(d,A-B*u)/D,coeff:q.map(x=>x/D)}}
 for(let s=1;s<=128;s++)for(const eta of [1/12,.01,.001]){const P=spec(s,eta);ck(Math.abs(P.eval(0)-1)<1e-10,"cheb");for(let k=1;k<=s;k++)ck(Math.abs(P.eval(k/s))<=eta+1e-10,"cheb");
 ck(P.coeff.reduce((a,b)=>a+Math.abs(b),0)<=Math.pow(15,P.d)*(1+1e-12),"coeff")}
 for(const K of [2,4,8,16,32,64])for(const s of [1,2,3,8,16,64]){const eta=1/12,P=spec(K,eta/2),delta=Math.sqrt(Math.min(1/K,eta/(8*P.d*P.d))),J=spec(s,delta);for(let trial=0;trial<100;trial++){let n=Array.from({length:K},()=>1+rnd(s));if(trial%2===0)n[rnd(K)]=0;let val=1-P.eval(n.reduce((a,b)=>a+J.eval(b/s)**2,0)/K);ck(Math.abs(val-Number(n.includes(0)))<=eta+1e-9,"outer")}}
 for(let m=1;m<=6;m++){let M=1<<m,N=2*M*M;for(let trial=0;trial<120;trial++){let clauses=Array.from({length:rnd(2*m+2)},()=>[rnd(N),rnd(2)]), A=Array.from({length:M},()=>rnd(17)<8),B=Array.from({length:2*M},()=>rnd(19)<9);
 let total=0,row=0,rect=0;for(let x=0;x<M;x++)for(let y=0;y<M;y++)for(let z=0;z<2;z++){let p=x|(y<<m)|(z<<(2*m));if(clauses.every(([a,b])=>par(p&a)===b)){let q=(par(x&y)^z)?-1:1;total+=q;if(A[x])row+=q;if(A[x]&&B[2*y+z])rect+=q}}
 ck(Math.abs(total)<=M,"flat");ck(Math.abs(row)<=M,"row");let na=A.filter(Boolean).length,nb=B.filter(Boolean).length;ck(rect*rect<=2*M*na*nb,"rectangle")}
 for(let trial=0;trial<80;trial++){let g=rnd(3),G=rnd(3),s=1+rnd(3),tags=Array.from({length:M},()=>rnd(1<<g)),progs=Array.from({length:1<<g},()=>({gates:Array.from({length:G},(_,j)=>{let n=N<<j;return [rnd(n),rnd(2),rnd(n),rnd(2)]}),clauses:Array.from({length:s},()=>Array.from({length:1+rnd(4)},()=>[rnd(N<<G),rnd(2)]))}));let bias=0;for(let x=0;x<M;x++)for(let y=0;y<M;y++)for(let z=0;z<2;z++){let p=x|(y<<m)|(z<<(2*m));let v=progs[tags[x]];for(let j=0;j<G;j++){let [a,b,c,d]=v.gates[j];p|=((par(p&a)^b)&(par(p&c)^d))<<(2*m+1+j)}let accepted=v.clauses.every(cl=>cl.some(([a,b])=>(par(p&a)^b)===1));if(accepted)bias+=(par(x&y)^z)?-1:1}ck(Math.abs(bias)<=2**(g+G+s)*M,"hybrid")}
 }
 return counts;
})());
