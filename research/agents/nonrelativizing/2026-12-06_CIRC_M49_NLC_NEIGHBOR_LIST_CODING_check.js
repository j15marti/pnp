// CIRC-M49-NLC finite controls. Run: node <file>. No dependencies.
let checks=0;
function assert(x){checks++;if(!x)throw Error("assertion "+checks);}
function wt(x){let n=0;while(x){x&=x-1;n++;}return n;}
function parity(x){return wt(x)%2;}
function words(n,p){return Array.from({length:1<<n},(_,i)=>i).filter(i=>parity(i)===p);}
function possible(n,ell,Y,C){for(let mask=1;mask<(1<<n);mask++)if(wt(mask)<=ell&&Y.every(y=>((y^C)&mask)!==0))return true;return false;}
let maxima={};
for(const n of [2,4]){
 let O=words(n,1),E=words(n,0);
 for(let ell=1;ell<=n;ell++){
  let max=0;
  for(let b=0;b<(1<<O.length);b++){
   let Y=O.filter((_,i)=>(b>>i)&1);
   let valid=E.every(c=>possible(n,ell,Y,c));
   if(valid){assert(Y.length<=2**(n-n/ell)+1e-9);max=Math.max(max,Y.length);}
  }
  if(n%ell===0)assert(max===2**(n-n/ell));
  maxima[n+","+ell]=max;
  // All odd fibers after arbitrary raw reads.
  for(let mask=0;mask<(1<<n);mask++)for(let v=0;v<(1<<n);v++)if((v&mask)===v){
   const Y=O.filter(y=>(y&mask)===v);
   if(!Y.length)continue;
   const u=n-wt(mask);
   assert(E.every(c=>possible(n,ell,Y,c))===(u<=ell));
  }
 }
}
// Explicit clauses from block refuters; check short-seed PPZ compression and replay.
for(const n of [2,4,8]){
 const O=words(n,1),E=words(n,0);
 for(const y of O){
  const clauses=E.map(c=>{
   for(let j=0;j<n;j+=2){const mask=3<<j;if(parity((y^c)&mask))return {mask,c};}
   throw Error("no parity mismatch");
  });
  const run=(seed,input,target)=>{
   let known=0,val=0,out=[],r=0;
   for(let k=0;k<n;k++){
    let j=k^seed, bit=1<<j;
    const F=clauses.filter(({mask,c})=>(mask&bit)&&((mask&~bit&~known)===0)&&(((c^val)&mask&~bit)===0));
    let z;
    if(F.length){z=1-((F[0].c>>j)&1);assert(F.every(({c})=>z===1-((c>>j)&1)));}
    else if(target!==null){z=(target>>j)&1;out.push(z);}
    else{assert(r<input.length);z=input[r++];}
    if(z)val|=bit;known|=bit;
   }
   if(target===null)assert(r===input.length);
   return {val,out};
  };
  let sum=0;
  for(let seed=0;seed<n;seed++){
   const {val,out}=run(seed,[],y);
   assert(val===y);
   assert(run(seed,out,null).val===y);
   sum+=out.length;
  }
  assert(sum<=n*n/2);
 }
}
console.log(JSON.stringify({checks,maxima}));