function checker(){
 let counts={group:0,blocking:0,singleton:0,quadratic:0,rankprob:0};
 function ok(v){if(!v)throw Error("assertion")}
 function parity(x){let p=0;while(x){p^=1;x&=x-1}return p}
 function conv(f,g,n){let r=0;for(let a=0;a<1<<n;a++){let b=0;for(let z=0;z<1<<n;z++)b^=((g>>z)&1)*((f>>(a^z))&1);r|=b<<a}return r}
 for(let n=1;n<=3;n++){let K=1<<n;for(let f=0;f<1<<K;f++)if(parity(f))for(let g=0;g<1<<K;g++){ok((conv(f,g,n)===f)===(g===1));counts.group++}}
 function subs(n,b){let S=new Set([1]);for(let i=0;i<b;i++){let next=new Set;for(let u of S)for(let v=1;v<1<<n;v++)if(!((u>>v)&1)){let z=u;for(let x=0;x<1<<n;x++)if((u>>x)&1)z|=1<<(x^v);next.add(z)}S=next}return [...S].map(u=>u&~1)}
 for(let n=2;n<=4;n++)for(let b=2;b<=n;b++){let U=subs(n,b),K=1<<n,min=K;for(let m=0;m<1<<(K-1);m++){let C=m<<1;if(U.every(u=>u&C)){let size=0;for(let v=1;v<K;v++)size+=(C>>v)&1;min=Math.min(min,size)}counts.blocking++}ok(min===(1<<(n-b+1))-1)}
 for(let n=1;n<=3;n++){let K=1<<n;for(let D=0;D<1<<K;D++){let memo=new Map;function solve(A){if(!(A&1)||A===1)return 0;if(memo.has(A))return memo.get(A);let best=Infinity;for(let u=0;u<K;u++)if((D>>u&1)&&(A>>u&1)&&(A&~(1<<u)))best=Math.min(best,1+Math.max(solve(1<<u),solve(A&~(1<<u))));memo.set(A,best);return best}let expected=(D&1)?1:D===((1<<K)-2)?K-1:Infinity;ok(solve((1<<K)-1)===expected);counts.singleton++}}
 for(let n of [2,4,6]){let K=1<<n;function f(a){let v=0;for(let i=0;i<n;i+=2)v^=((a>>i)&1)*((a>>(i+1))&1);return v}for(let u=1;u<K;u++)for(let v=1;v<K;v++)if(u!==v)for(let a=0;a<K;a++){let B=f(u)^f(v)^f(u^v);ok((f(a^u)^f(a^v)^f(a^u^v)^B)===f(a));counts.quadratic++}}
 for(let n=2;n<=4;n++)for(let b=2;b<=n;b++){let K=1<<n,M=1<<b,full=0,freq=Array(K).fill(0);function rec(a){if(a.length===b){let span=new Set([0]);for(let v of a)for(let u of [...span])span.add(u^v);if(span.size===M){full++;freq[a[0]]++}return}for(let v=0;v<K;v++)rec([...a,v])}rec([]);let pred=1;for(let i=0;i<b;i++)pred*=K-(1<<i);ok(full===pred);for(let v=1;v<K;v++){ok(freq[v]*(K-1)===full);counts.rankprob++}}
 return counts
}
console.log(checker());
