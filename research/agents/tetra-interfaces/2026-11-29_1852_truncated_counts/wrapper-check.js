function verify(){
 let cmp=0,threshold=0,prefixTests=0,queries=0,seed=7123;
 const rng=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 // Gate recurrence for strict lex order, MSB first.
 function less(a,b,n){let eq=1,lt=0;for(let i=n-1;i>=0;i--){let x=(a>>i)&1,y=(b>>i)&1;lt|=eq&(1^x)&y;eq&=1^(x^y)}return lt}
 for(let n=1;n<=8;n++)for(let a=0;a<(1<<n);a++)for(let b=0;b<(1<<n);b++){if(less(a,b,n)!==+(a<b))throw Error("cmp");cmp++}
 for(let trial=0;trial<500;trial++){
  let n=1+rng()%9,K=1+rng()%40,words=[];for(let w=0;w<(1<<n);w++)if((rng()>>>24)%5===0)words.push(w);
  let q=0,c=0;function dfs(p,d){if(c>=K)return;q++;if(!words.some(w=>(w>>(n-d))===p))return;if(d===n){c++;return}dfs(2*p,d+1);dfs(2*p+1,d+1)}
  dfs(0,0);if(c!==Math.min(K,words.length)||q>1+2*n*Math.max(1,c))throw Error("prefix");
  queries+=q;prefixTests++;
  let lo=0,hi=K;while(lo<hi){let t=Math.ceil((lo+hi)/2),a=words.slice(0,t);let yes=a.length===t&&a.every((w,i)=>i===0||less(a[i-1],w,n));if(yes!==(words.length>=t))throw Error("threshold");if(yes)lo=t;else hi=t-1;threshold++}
  if(lo!==c)throw Error("binary search");
 }
 return {cmp,threshold,prefixTests,queries};
}
console.log(JSON.stringify(verify(),null,2));
