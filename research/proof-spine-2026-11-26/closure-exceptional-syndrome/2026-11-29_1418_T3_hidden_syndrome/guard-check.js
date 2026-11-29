function runGuard(){
 let seed=0x18641;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed},par=n=>{let p=0;while(n){p^=1;n&=n-1}return p};
 let stats={cases:0,sat:0,unsat:0,bruteAssignments:0,rank2Planes:0,guardAffineChecks:0,verifiedWitnesses:0,guardAcquisitionCandidates:0,negativeRecognitionControls:0};
 const assert=(x,msg)=>{if(!x)throw Error(msg)};
 function plane(q,n){let rows=[];for(let i=0;i<n;i++){let r=0;for(let j=0;j<n;j++)if(i!==j&&(q(0)^q(1<<i)^q(1<<j)^q((1<<i)|(1<<j))))r|=1<<j;if(r)rows.push(r)}let a=rows[0]??0,b=rows.find(v=>v!==a)??0;if(!a)return null;assert(b!==0&&rows.every(v=>v===a||v===b||v===(a^b)),"rank2");return [a,b,a^b]}
 function choose(Q,n){let common=null;for(let q of Q){let p=plane(q,n);if(p){stats.rank2Planes++;stats.guardAcquisitionCandidates+=3;common=common===null?p:common.filter(a=>p.includes(a))}}return common===null?1:common[0]??0}
 function solve(Q,n,w){
  let pivot=w&-w,dirs=[];for(let j=0;j<n;j++)if((1<<j)!==pivot)dirs.push((1<<j)^(w&(1<<j)?pivot:0));
  let k=dirs.length,total=0,witness=null;
  for(let t=0;t<2;t++){
   let a=t?pivot:0,rows=Q.map(q=>{let c=q(a),mask=c<<k;for(let j=0;j<k;j++)mask|=(q(a^dirs[j])^c)<<j;return mask});
   // Check exact affine substitution by exhaustive fiber independently (test only).
   for(let s=0;s<2**k;s++){let x=a;for(let j=0;j<k;j++)if(s>>j&1)x^=dirs[j];for(let i=0;i<Q.length;i++){stats.guardAffineChecks++;assert(Q[i](x)===par(rows[i]&(s|(1<<k))),"affine restriction")}}
   let B=Array(k).fill(0),bad=false,r=0;
   for(let u of rows){for(let j=0;j<k;j++)if(u>>j&1){if(B[j])u^=B[j];else{B[j]=u;r++;u=0;break}}if(u>>k&1){bad=true;break}}
   if(bad)continue;
   total+=2**(k-r);let s=0;for(let j=k-1;j>=0;j--)if(B[j]&&par(B[j]&(s|(1<<k))))s|=1<<j;
   let x=a;for(let j=0;j<k;j++)if(s>>j&1)x^=dirs[j];assert(Q.every(q=>!q(x)),"lift");stats.verifiedWitnesses++;witness=x;
  }return {total,witness}
 }
 for(let i=0;i<320;i++){
  let n=2+(rnd()%8),mask=(1<<n)-1,w=1+(rnd()%mask),m=1+(rnd()%12),Q=[];
  for(let j=0;j<m;j++){let u=(rnd()>>>5)&mask,l=(rnd()>>>7)&mask,b=(rnd()>>>10)&1;Q.push(x=>(par(w&x)&par(u&x))^par(l&x)^b)}
  let g=choose(Q,n);assert(g!==0,"missing common direction");
  let R=solve(Q,n,g),exact=0;for(let x=0;x<2**n;x++){stats.bruteAssignments++;if(Q.every(q=>!q(x)))exact++}
  assert(R.total===exact,"count");stats.cases++;stats[exact?"sat":"unsat"]++;
 }
 for(let n=4;n<=20;n++){let Q=[x=>((x&1)>0)&&((x&2)>0)?1:0,x=>((x&4)>0)&&((x&8)>0)?1:0];assert(choose(Q,n)===0,"disjoint polar planes");stats.negativeRecognitionControls++}
 return stats;
}
console.log(JSON.stringify(runGuard(),null,2));
