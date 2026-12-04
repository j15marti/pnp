function checker(){
 let seed=114499;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};const sat=(C,v)=>C.every(([d,a,b,c])=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0);
 function game(n,C,Q,x,k,fix=null){let v=Array(n).fill(1);if(fix)for(let i=0;i<k;i++)v[i]=fix[i];function f(i){if(i===n)return sat(C,v);for(let j=1;j<=x;j++){v[i]=j;const z=f(i+1);if(z===(Q[i]==="E"))return z}return Q[i]==="A"}return f(fix?k:0)}
 function perms(a){if(!a.length)return [[]];return a.flatMap((v,i)=>perms(a.filter((_,j)=>i!==j)).map(p=>[v,...p]))}
 let domains=0,strict=0,cutoffs=0,controls=0;
 for(let t=0;t<100;t++){const n=3+rnd(2),k=1+rnd(2),C=[];for(let j=0;j<1+rnd(8);j++){let a=k===1||rnd(2)===0?rnd(k):k+rnd(n-k),b,c;if(a>=k){b=0;c=1}else{do{b=rnd(n)}while(b===a);do{c=rnd(n)}while(c===a||c===b)}C.push([rnd(2)?1:-1,a,b,c])}const Q=Array.from({length:n},()=>rnd(2)?"E":"A").join(""),E="E".repeat(n),h=2*k+1,cap=2**(k+1)-1;
 const unrestricted=game(n,C,E,n,k);const canonical=perms(Array.from({length:k},(_,i)=>2*i+2)).some(p=>game(n,C,E,h,k,p));if(unrestricted!==canonical)throw Error("strict order mismatch");strict++;
 for(let x=1;x<=n+2;x++){if(game(n,C,E,x,k)!==game(n,C,E,Math.min(x,h),k))throw Error("domain mismatch");domains++}
 for(const x of [cap+1,cap+2]){if(game(n,C,Q,x,k)!==game(n,C,Q,cap,k))throw Error("game cutoff mismatch");cutoffs++}
 }
 for(const q of [1,2,3,4]){const C=[];let n=q;for(let i=0;i<q;i++)for(let j=i+1;j<q;j++){C.push([1,n,i,j],[-1,n,i,j]);n++}for(let i=0;i<q;i++){C.push([1,i,n,n+1],[-1,i,n,n+1]);n+=2}for(const p of perms(Array.from({length:q},(_,i)=>2*i+2))){const v=p.slice();for(let i=0;i<q;i++)for(let j=i+1;j<q;j++)v.push(Math.min(p[i],p[j])+1);for(let i=0;i<q;i++)v.push(p[i]-1,p[i]+1);if(!sat(C,v))throw Error("tight witness");controls++}}
 return {domains,strict,cutoffs,controls,seed_initial:114499};
}
console.log(JSON.stringify(checker()));
