// CLOCK-SOI-RPD finite checker. Run with node.
function check(){
 let permutation=0, subcube=0, decision=0, advice=0;
 function assert(ok,msg){if(!ok)throw Error(msg)}
 for(let m=1;m<=3;m++)for(let L=1;L<=3;L++){
  const N=m*L, all=(1<<N)-1;
  const pc=x=>{let c=0;while(x){x&=x-1;c++}return c};
  const parity=x=>{let z=0;for(let b=0;b<m;b++)z|=(pc((x>>(b*L))&((1<<L)-1))%2)<<b;return z};
  function f(r){let y=0;for(let i=0;i<N;i++)y|=(((r>>i)&1)^(i%L?((r>>(i-1))&1):0))<<i;return y}
  function inv(y){let r=0,v=0;for(let i=0;i<N;i++){if(i%L===0)v=0;v^=(y>>i)&1;r|=v<<i}return r}
  for(let y=0;y<=all;y++){
   const r=inv(y);
   let end=0;for(let b=0;b<m;b++)end|=((r>>(b*L+L-1))&1)<<b;
   assert(f(r)===y && inv(f(y))===y && end===parity(y),'permutation');permutation++;
  }
  const memo=new Map();
  function opt(mask,value,q){
   const key=[mask,value,q].join(',');
   if(memo.has(key))return memo.get(key);
   let counts=new Array(1<<m).fill(0);
   for(let y=0;y<=all;y++)if((y&mask)===value)counts[parity(y)]++;
   const complete=Array.from({length:m},(_,b)=>((mask>>(b*L))&((1<<L)-1))===((1<<L)-1)).filter(Boolean).length;
   const free=N-pc(mask), undetermined=m-complete;
   assert(Math.max(...counts)===(1<<(free-undetermined)),'subcube mass');subcube++;
   let best=Math.max(...counts);
   if(q>0)for(let i=0;i<N;i++)if(!(mask&(1<<i))){
    let nm=mask|(1<<i);best=Math.max(best,opt(nm,value,q-1)+opt(nm,value|(1<<i),q-1))
   }
   memo.set(key,best);return best
  }
  for(let q=0;q<=N;q++){
   const expected=1<<(N-m+Math.min(m,Math.floor(q/L)));
   assert(opt(0,0,q)===expected,'adaptive tree optimum');decision++;
   for(let h=0;h<=m;h++){
    const covered=Math.min(m,Math.floor(q/L)+h);let successes=0;
    for(let y=0;y<=all;y++){
     // Read first floor(q/L) blocks, advice supplies next h parities, guess remaining zero.
     const truth=parity(y), predicted=truth&((1<<covered)-1);
     if(predicted===truth)successes++;
    }
    assert(successes===(1<<(N-m+covered)),'advice sharpness');advice++;
   }
  }
 }
 return {permutation,subcube,decision,advice,total:permutation+subcube+decision+advice}
}
if(typeof module!=='undefined'&&require.main===module)console.log(check());