/* M49-LRA finite controls; run with node. */
console.log((function check(){
 let cnt={tree:0,negative:0,positive:0,algebra:0,opaque:0};
 function ok(x,k){if(!x)throw Error(k);cnt[k]++}
 for(let n=1;n<=3;n++){
  let m=1<<n, nodes=2*m-1, labels=n===3?512:1<<nodes;
  for(let f=0;f<(1<<m);f++){
   let witness=Array.from({length:m},(_,i)=>i).find(i=>(f>>i)&1);
   for(let z=0;z<labels;z++){
    let a=n===3?((z*4051+f*1877)&((1<<nodes)-1)):z;
    let c=i=>(a>>(i-1))&1, leaf=i=>(f>>(i-m))&1;
    let good=(i,b)=> (i!==1||c(1)===b)&&(i<m?c(i)===(c(2*i)|c(2*i+1)):c(i)===leaf(i));
    let all0=Array.from({length:nodes},(_,i)=>i+1).every(i=>good(i,0));
    ok(!all0||(f===0&&a===0),"tree");
    if(f!==0){
      let u=1;
      if(!c(1)){for(let j=n-1;j>=0;j--){let v=2*u+((witness>>j)&1);if(c(v))break;u=v}}
      ok(!good(u,0),"negative");
    }else{
      let u=1;
      if(c(1)){while(u<m){if(c(2*u))u*=2;else if(c(2*u+1))u=2*u+1;else break}}
      ok(!good(u,1),"positive");
    }
   }
  }
 }
 for(let n=1;n<=5;n++)for(let p of [2,3,5])for(let a=0;a<p**(n+1);a++){
   let c=Array.from({length:n+1},(_,i)=>Math.floor(a/p**i)%p);
   for(let f=0;f<p;f++){
    let pre=1,sum=0;
    for(let j=0;j<n;j++){sum=(sum+f*pre*(1-c[j])*c[j+1])%p;pre=pre*(1-c[j])%p}
    sum=(sum+pre*(1-c[n])*f)%p;
    ok(((sum-f*(1-c[0]))%p+p)%p===0,"algebra");
   }
 }
 for(let m of [2,4,8,16,32,64])for(let q=0;q<m;q++){
  let successes=0;for(let x=0;x<m;x++){let seen=x<q;let guess=q; if(seen||x===guess)successes++}
  ok(successes===q+1,"opaque");
 }
 return cnt;
})());
