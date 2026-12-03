'use strict';
function run(){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 const parity=x=>{let p=0;while(x){p^=1;x&=x-1}return p};
 const pc=x=>{let p=0;while(x){p++;x&=x-1}return p};
 const sum=(rows,mask)=>rows.reduce((a,v,i)=>((mask>>i)&1)?a^v:a,0);
 const dual=(rows,target,mask)=>{for(let s=0;s<1<<rows.length;s++)if((sum(rows,s)&mask)===target)return s;return -1};
 const sat=(n,rows,cs)=>Array.from({length:1<<n},(_,x)=>x).filter(x=>rows.every(a=>parity(a&x)===((a>>n)&1))&&cs.every(([i,s,j,t])=>((x>>i)&1)===s||((x>>j)&1)===t));
 const stats={fixtures:0,cover_comparisons:0,leaf_checks:0,accepted:0,mutations:0,chain_cases:0,strict_selective_cases:0};
 function make(n,rows,cs,J){
  let mask=(1<<n)-1, bot=1<<n;
  let fail=dual(rows,bot,2*bot-1);
  if(fail>=0)return {base:fail};
  let A=rows.concat(J.map(i=>1<<i)), shared=[];
  for(let c of cs){
   let [i,s,j,t]=c, l=dual(A,1<<i,mask), o=0;
   if(l<0){l=dual(A,1<<j,mask);o=1}
   if(l<0)return null;
   shared.push([o,l]);
  }
  let finals=[];
  for(let a=0;a<1<<J.length;a++){
   let B=rows.concat(J.map((i,r)=>(1<<i)|(((a>>r)&1)<<n))), C=B.slice();
   for(let z=0;z<cs.length;z++){
    let [i,s,j,t]=cs[z], [o,l]=shared[z];
    if(o){[i,s,j,t]=[j,t,i,s]}
    if((sum(B,l)>>n)!==s)C.push((1<<j)|(t<<n));else C.push(0);
   }
   let f=dual(C,bot,2*bot-1);
   if(f<0)return null;
   finals.push(f);
  }
  return {shared,finals};
 }
 function verify(n,rows,cs,J,cert){
  if(!cert)return false;
  let mask=(1<<n)-1,bot=1<<n;
  if("base" in cert)return sum(rows,cert.base)===bot;
  let A=rows.concat(J.map(i=>1<<i));
  if(cert.shared.length!==cs.length||cert.finals.length!==(1<<J.length))return false;
  let offsets=[];
  for(let z=0;z<cs.length;z++){
   let [i,s,j,t]=cs[z], [o,l]=cert.shared[z];
   if(o!==0&&o!==1)return false;
   if(o){[i,s,j,t]=[j,t,i,s]}
   let v=sum(A,l);if((v&mask)!==(1<<i))return false;
   offsets.push([(v>>n)&1,l>>rows.length,s,j,t]);
  }
  for(let a=0;a<1<<J.length;a++){
   let B=rows.concat(J.map((i,r)=>(1<<i)|(((a>>r)&1)<<n)));
   for(let [alpha,gamma,s,j,t] of offsets)B.push((alpha^parity(gamma&a))!==s?(1<<j)|(t<<n):0);
   if(sum(B,cert.finals[a])!==bot)return false;
   stats.leaf_checks++;
  }
  return true;
 }
 function runFixture(n,rows,cs){
  stats.fixtures++;
  let base=sat(n,rows,[]), all=sat(n,rows,cs);
  for(let m=0;m<1<<n;m++){
   if(pc(m)>2)continue;
   let J=Array.from({length:n},(_,i)=>i).filter(i=>(m>>i)&1);
   let fixed=i=>base.every(x=>base.every(y=>((x^y)&m)!==0||((x^y)&(1<<i))===0));
   let covered=cs.every(([i,s,j,t])=>fixed(i)||fixed(j));
   let cert=make(n,rows,cs,J), ok=verify(n,rows,cs,J,cert);
   assert(ok===(!all.length&&(!base.length||covered)),"shared certificate equivalence");
   stats.cover_comparisons++;
   if(ok){
    stats.accepted++;
    if(!("base" in cert)){
     let bad={shared:cert.shared.map(a=>a.slice()),finals:cert.finals.slice()};
     // Toggle a dual RHS unit by appending a fake coefficient? Instead zero final: necessarily invalid.
     bad.finals[0]=0;assert(!verify(n,rows,cs,J,bad),"zero final dual accepted");stats.mutations++;
     if(bad.shared.length){bad={shared:cert.shared.map(a=>a.slice()),finals:cert.finals.slice()};bad.shared[0][1]=0;assert(!verify(n,rows,cs,J,bad),"zero shared dual accepted");stats.mutations++;}
    }
   }
  }
 }
 let cs=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)for(let s=0;s<2;s++)for(let t=0;t<2;t++)cs.push([i,s,j,t]);
 for(let r=0;r<16;r++)for(let i=0;i<cs.length;i++)for(let j=i;j<cs.length;j++)runFixture(3,[r],[cs[i],cs[j]]);
 let seed=123456789;const rand=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m};
 for(let z=0;z<350;z++){
  let n=4+rand(2), rows=Array.from({length:rand(4)},()=>rand(1<<(n+1))), cs=[];
  for(let j=0,k=1+rand(5);j<k;j++){let a=rand(n),b=(a+1+rand(n-1))%n;cs.push([a,rand(2),b,rand(2)])}
  runFixture(n,rows,cs);
 }
 // Selective core: 4 clauses on x0,x1 refute; many disjoint irrelevant clauses.
 for(let m=1;m<=6;m++){
  let n=2+2*m, core=[];for(let s=0;s<2;s++)for(let t=0;t<2;t++)core.push([0,s,1,t]);
  let cs=core.concat(Array.from({length:m},(_,i)=>[2+2*i,1,3+2*i,1]));
  let J=[0], c=make(n,[],core,J);assert(verify(n,[],core,J,c),"selective core");
  assert(!make(n,[],cs,J),"full rank-1 admission unexpectedly");stats.strict_selective_cases++;
 }
 // Chain: exhaustive deletion minimality and rank on small instances.
 for(let m=2;m<=9;m++){
  let n=m+1,rows=[1|(1<<n),1<<m],cs=Array.from({length:m},(_,i)=>[i,0,i+1,1]);
  assert(!sat(n,rows,cs).length,"chain sat");
  for(let i=0;i<m;i++)assert(sat(n,rows,cs.filter((_,j)=>j!==i)).length,"nonminimal chain");
  let best=n;for(let mask=0;mask<1<<n;mask++){
   if(cs.every(([i,s,j,t])=>i===0||j===m||(mask&(1<<i))||(mask&(1<<j))))best=Math.min(best,pc(mask));
  }
  assert(best===Math.floor((m-1)/2),"chain rank");stats.chain_cases++;
 }
 return stats;
}
console.log(JSON.stringify(run(),null,2));
