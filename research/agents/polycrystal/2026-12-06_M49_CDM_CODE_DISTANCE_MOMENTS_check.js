"use strict";
function run(){
 "use strict";
 let seed=0x4d343944, counts={rank_fibers:0,rank_optima:0,sharpness:0,moment_zero:0,uniform_error_vectors:0,one_bit_bank:0,majority:0,game:0}, maxObserved=0;
 const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;};
 const assert=(ok,what)=>{if(!ok)throw Error(what)};
 const wt=x=>{let n=0;while(x){x&=x-1;n++}return n;};
 const parity=x=>wt(x)&1;
 const rank=xs=>{let b=[];for(let x of xs){while(x){let j=31-Math.clz32(x);if(b[j])x^=b[j];else{b[j]=x;break}}}return b.filter(Boolean).length};
 const syn=(rows,x)=>rows.reduce((v,w,j)=>v|(parity(w&x)<<j),0);
 const xorRows=(rows,a)=>rows.reduce((v,w,j)=>v^(((a>>j)&1)?w:0),0);
 const dist=rows=>Math.min(...Array.from({length:(1<<rows.length)-1},(_,j)=>wt(xorRows(rows,j+1))));
 const tree=(n,q)=>q===0||rnd(5)===0?{v:rnd(2)}:{i:rnd(n),l:tree(n,q-1),r:tree(n,q-1)};
 const ev=(t,x)=>t.i===undefined?t.v:ev(((x>>t.i)&1)?t.r:t.l,x);
 for(let n=2;n<=5;n++)for(let k=1;k<=Math.min(n,3);k++)for(let rep=0;rep<80;rep++){
   let rows;do{rows=Array.from({length:k},()=>rnd(1<<n));}while(rank(rows)!==k);
   let all=(1<<n)-1, N=1<<n, D=dist(rows);
   let best=Array(n+1).fill(k), bestP=Array(n+1).fill(0);
   for(let P=0;P<N;P++){
     let r=rank(rows.map(w=>w&(all^P))),Q=wt(P);
     for(let q=Q;q<=n;q++)if(r<best[q]){best[q]=r;bestP[q]=P;}
     let hist=Array(1<<k).fill(0);for(let x=0;x<N;x++)if((x&P)===0)hist[syn(rows,x)]++;
     assert(hist.filter(Boolean).length===(1<<r)&&hist.every(h=>h===0||h===(1<<(n-Q-r))),"uniform syndrome fiber");
     let dim=0;for(let a=0;a<(1<<k);a++)if((xorRows(rows,a)&(all^P))===0)dim++;
     assert(dim===(1<<(k-r)),"shortened code rank");counts.rank_fibers++;
   }
   for(let Q=0;Q<=n;Q++){
     assert(Q>=D||best[Q]===k,"distance threshold");
     let memo=new Map();
     function opt(P,v,q){let key=P+":"+v+":"+q;if(memo.has(key))return memo.get(key);let h=Array(1<<k).fill(0);for(let x=0;x<N;x++)if((x&P)===v)h[syn(rows,x)]++;let ans=Math.max(...h);if(q)for(let i=0;i<n;i++)if(!(P&(1<<i)))ans=Math.max(ans,opt(P|(1<<i),v,q-1)+opt(P|(1<<i),v|(1<<i),q-1));memo.set(key,ans);return ans}
     assert(opt(0,0,Q)===(1<<(n-best[Q])),"adaptive vector optimum");counts.rank_optima++;
     let P=bestP[Q],res=[...new Set(Array.from({length:N},(_,x)=>syn(rows,x&(all^P))))].sort((a,b)=>a-b);
     for(let s=0;s<=k;s++){let m=1<<Math.min(s,best[Q]),succ=0;for(let x=0;x<N;x++){let y=syn(rows,x&(all^P)),idx=res.indexOf(y),guess=res[idx%m]^syn(rows,x&P);succ+=+(guess===syn(rows,x))}
       assert(succ===(1<<(n-Math.max(0,best[Q]-s))),"cache achievability");counts.sharpness++;
     }
   }
 }
 for(let n=3;n<=8;n++)for(let rep=0;rep<150;rep++){
   let k=Math.min(n,1+rnd(5)),rows;do{rows=Array.from({length:k},()=>rnd(1<<n));}while(rank(rows)!==k);
   let q=rnd(4),N=1<<n,D=dist(rows),banks=[0,1].map(()=>rows.map(()=>tree(n,q)));
   let errs=banks.map(bank=>Array.from({length:N},(_,x)=>syn(rows,x)^bank.reduce((v,t,j)=>v|(ev(t,x)<<j),0)));
   for(let E of errs)for(let a=1;a<(1<<k);a++)if(wt(xorRows(rows,a))>wt(a)*q){assert(E.reduce((v,e)=>v+(parity(e&a)?-1:1),0)===0,"high-order Fourier cancellation");counts.moment_zero++;}
   if(k*q<D){
     for(let E of errs){let hist=Array(1<<k).fill(0);E.forEach(e=>hist[e]++);assert(hist.every(h=>h===N/(1<<k)),"full uniform errors");counts.uniform_error_vectors++;}
     let score=0,abs=0;for(let x=0;x<N;x++){score+=k-Math.min(wt(errs[0][x]),wt(errs[1][x]));abs+=Math.abs(k-2*wt(syn(rows,x)))}
     assert(2*score<=N*k+abs,"one bit optimal");counts.one_bit_bank++;
   }
 }
 // simplex rows: 3 independent rows, every nonzero combination has weight four; q=1 gives full 3-wise independence.
 let rows=[0,1,2].map(j=>Array.from({length:7},(_,i)=>(((i+1)>>j)&1)<<i).reduce((a,b)=>a|b,0));
 assert(dist(rows)===4&&rank(rows)===3,"simplex");
 for(let rep=0;rep<4096;rep++){
   let banks=[0,1].map(()=>rows.map(()=>tree(7,1))),score=0,hist=banks.map(()=>Array(8).fill(0));
   for(let x=0;x<128;x++){let errors=banks.map(bank=>syn(rows,x)^bank.reduce((v,t,j)=>v|(ev(t,x)<<j),0));errors.forEach((e,c)=>hist[c][e]++);score+=3-Math.min(...errors.map(wt))}
   assert(hist.every(h=>h.every(v=>v===16)),"simplex full uniform");
   assert(score<=288,"simplex one bit maximum");maxObserved=Math.max(maxObserved,score);counts.one_bit_bank++;counts.uniform_error_vectors+=2;
 }
 for(let k=1;k<=12;k++){let score=0,linear=0;for(let y=0;y<(1<<k);y++){score+=Math.max(wt(y),k-wt(y));linear+=1+(k-1)-wt(y>>1)}
   assert(score>=linear,"majority vs linear");
   if(k===3)assert(score===18&&linear===16,"three-bit sharp example");counts.majority+=1<<k;
 }
 // Pairwise-separated dependent masks do not give higher-order independence.
 let dep=[0b0011,0b1100,0b1111];assert(dep[0]^dep[1]^dep[2]===0,"dependency"); // separate check with parentheses below
 assert((dep[0]^dep[1]^dep[2])===0&&rank(dep)===2,"dependent code");
 for(let x=0;x<16;x++)assert(parity(syn(dep,x))===0,"dependent outputs");
 // fixed canonical saddle predicate (unique feasible row), invalid b wins for existential.
 for(let n=1;n<=4;n++)for(let w=0;w<(1<<n);w++)for(let z=0;z<(1<<n);z++){
   const R=(a,b)=>b!==w?true:a!==w?false:!!parity(w&z);
   let aWins=false;for(let a=0;a<(1<<n);a++){let win=true;for(let b=0;b<(1<<n);b++){win&&=R(a,b);counts.game++;}aWins||=win}
   assert(aWins===!!parity(w&z),"game");
 }
 return {seed:"0x4d343944",counts,simplex:{n:7,k:3,D:4,q:1,one_bit_upper_correct_of_384:288,max_random_bank_correct_of_384:maxObserved,majority_correct_of_384:288},status:"PASS"};
}
console.log(JSON.stringify(run(),null,2));
