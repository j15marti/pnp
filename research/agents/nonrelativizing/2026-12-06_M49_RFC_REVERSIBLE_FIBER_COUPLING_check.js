/* Exact finite coupling checks; no SAT solver or physical memory benchmark. */
function checker(){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg);};let maps=0,fibers=0,transitions=0,attackChecks=0,hitChecks=0,replayChecks=0;
 const pop=x=>{let c=0;while(x){x&=x-1;c++;}return c;};
 const choose=(n,k)=>{if(k<0||k>n)return 0;let a=1;for(let i=1;i<=k;i++)a=a*(n-i+1)/i;return Math.round(a);};
 const gcd=(a,b)=>b?gcd(b,a%b):a;let lcm=1n;for(let i=1n;i<=16n;i++)lcm=lcm*i/gcd(lcm,i);const scale=lcm*lcm;
 let seed=20261206;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 function run(D,r,cols,F,g){
  maps++;let N=1<<D,Q=1<<r,full=N-1,rankbasis=(1<<r)-1;
  const targets=Array.from({length:N},(_,y)=>cols.reduce((a,c,j)=>a^((y>>j&1)?c:0),0));
  const bit=(y,q)=>pop(targets[y]&q)&1;
  const path=(y,q,s)=>{let used=0,addr=(q+F[y])%D;for(let j=0;j<s;j++){while(used>>addr&1)addr=(addr+1)%D;used|=1<<addr;addr=(addr+1+((y>>addr)&1)+q)%D;}return used;};
  for(let k=1;k<=r;k++){
   const blocks=Array.from({length:1<<r},(_,i)=>i).filter(b=>pop(b)===k);
   let fail=0n;const den=BigInt(blocks.length*N*Q);const sums=Array.from({length:r+1},()=>({hit:0n,success:0n}));
   for(const B of blocks){
    const groups=new Map();for(let y=0;y<N;y++){let key=(y&(full^B))+":"+F[y];if(!groups.has(key))groups.set(key,[]);groups.get(key).push(y);}
    for(let q=0;q<Q;q++)for(const arr of groups.values()){
      fibers++;let n0=arr.filter(y=>!bit(y,q)).length,n1=arr.length-n0,m=Math.max(n0,n1),mi=Math.min(n0,n1);fail+=BigInt(m-mi);
      let row=new Array(arr.length).fill(0),col=new Array(arr.length).fill(0);
      for(let i=0;i<arr.length;i++)for(let j=0;j<arr.length;j++){
        let x=arr[i],y=arr[j],a=bit(x,q),b=bit(y,q);
        let w=a!==b?m:((a===0?n0:n1)===m?m-mi:0);
        row[i]+=w;col[j]+=w;transitions++;
        assert((x^y)==((x^y)&B),"outside block mismatch");assert(F[x]===F[y],"commit mismatch");
        if(w&&a!==b)for(let s=0;s<=r;s++)if(!(path(y,q,s)&B)){assert(path(x,q,s)===path(y,q,s),'adaptive replay mismatch');replayChecks++;sums[s].success+=BigInt(w)*(scale/BigInt(m*m));}
      }
      assert(row.every(v=>v===m*m)&&col.every(v=>v===m*m),"coupling not doubly stochastic");
      for(const y of arr)for(let s=0;s<=r;s++)if(path(y,q,s)&B)sums[s].hit++;
    }
   }
   if(k>=g)assert(fail*fail*BigInt(1<<(k-g))<=den*den,"Gram balance bound");
   for(let s=0;s<=r;s++){
    const {hit,success}=sums[s];const ways=BigInt(choose(r,k)),avoid=BigInt(choose(r-s,k));
    assert((den-hit)*ways>=den*avoid,"hypergeometric avoidance");hitChecks++;
    assert(success>=scale*(den-hit-fail),"coupling acceptance lower bound");attackChecks++;
   }
  }
 }
 for(let f=0;f<256;f++)run(3,3,[1,2,4],Array.from({length:8},(_,y)=>(f>>y)&1),1);
 for(let c=0;c<120;c++)run(4,3,[1,2,4,7],Array.from({length:16},()=>rand()>>>30),2);
 return {maps,fibers,transitions,attackChecks,hitChecks,replayChecks};
}
console.log(checker());
