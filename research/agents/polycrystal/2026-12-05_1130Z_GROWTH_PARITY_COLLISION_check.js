const check=function(){
let total=0;const out=[];
for(let h=2;h<=9;h++){
 const k=h+1,n=h+(2**h-1)+1,all=(1<<h)-1;const C=[],W=Array(n).fill(0);const b=i=>1n<<BigInt(i);
 for(let i=0;i<h;i++){W[i]=1<<i;for(let j=1;j<=all;j++)if(j&(1<<i))C.push([2*i,2*(h+j-1)+1]);C.push([2*i,2*(n-1)])}
 W[n-1]=1<<h;
 let W1=W.slice();for(let j=1;j<=all;j++)W1[h+j-1]=1<<h;
 const closures=Array.from({length:h},(_,i)=>{let v=b(i);for(let j=1;j<=all;j++)if(j&(1<<i))v|=b(h+j-1);return v});
 const syndrome=(s,w)=>{let x=0;for(let i=0;i<n;i++)if(s&b(i))x^=w[i];return x};
 let full=closures.reduce((a,b)=>a|b,0n);
 for(let j=1;j<=all;j++){
  let s=(1n<<BigInt(n))-1n;for(let i=0;i<h;i++)if(j&(1<<i))s&=closures[i];
  const diff=syndrome(s,W)^syndrome(s,W1);if(diff!==(j===all?1<<h:0))throw Error('profile');total++;
 }
 const valid=(s)=>C.every(([a,c])=>!!(s&b(a>>1))===!!(a&1)||!!(s&b(c>>1))===!!(c&1));
 if(!valid(full)||syndrome(full,W)!==all||syndrome(full,W1)!==((1<<(h+1))-1))throw Error('root');
 // Any solution to the target forces every leaf true, every nonempty-pattern core true, and the dummy false.
 // Independently check this forced assignment for small controls by exhaustive source enumeration.
 let brute=null;if(n<=20){let hits=[0,0];for(let q=0;q<2**n;q++){let s=BigInt(q);if(valid(s)){if(syndrome(s,W)===(1<<(h+1))-1)hits[0]++;if(syndrome(s,W1)===(1<<(h+1))-1)hits[1]++}}if(hits[0]!==0||hits[1]!==1)throw Error('source truth');brute=hits}
 out.push({h,n,clauses:C.length,rank:k,brute});
}
return {total,out};
};
console.log(JSON.stringify(check(),null,2));
