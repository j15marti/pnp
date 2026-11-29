function run(){
 const parity=n=>{let p=0;while(n){p^=1;n&=n-1}return p}, check=(c,msg)=>{if(!c)throw Error(msg)};
 let systems=0,words=0,coeffs=0,deletions=0,pairs=0,rankchecks=0;
 for(let m=1;m<=5;m++)for(let a=1;a<2**m;a++){
  let spectra=[];
  const bit=a&-a;
  for(const b of [0,bit]){
   let hist=Array(2**(m+1)).fill(0), D=2**m;
   for(let w=0;w<2;w++)for(let x=0;x<D;x++)for(let y=0;y<D;y++){
    const z=x^(w?y:0), s=(z^b)|((1^(w*parity(a&(x^y))))<<m);hist[s]++;words++;
   }
   systems++;
   check(hist[0]===(b?D:0),"count");
   if(!b)for(let i=0;i<=m;i++)if(i===m||(a>>i&1)){check(hist[1<<i]>0,"minimal core");deletions++;}
   // independent full Walsh transform by butterfly
   let f=hist.slice();
   for(let h=1;h<f.length;h*=2)for(let i=0;i<f.length;i+=2*h)for(let j=0;j<h;j++){let u=f[i+j],v=f[i+j+h];f[i+j]=u+v;f[i+j+h]=u-v;}
   const total=2*D*D;
   for(let j=0;j<f.length;j++){let e=j===0?total:j===D?-total/2:j===(D|a)?(b?total/2:-total/2):0;check(f[j]===e,"spectrum");coeffs++}
   // quadratic part of every nonzero combination is w times a nonzero linear form.
   for(let j=1;j<2*D;j++){let u=j&D?a:0,v=(j&(D-1))^u;check((u|v)!==0,"polar rank");rankchecks++}
   spectra.push(f);
  }
  check(spectra[0].every((x,i)=>i===(2**m|a)||x===spectra[1][i]),"single discrepancy");pairs++;
 }
 // Growing exact source-level direct solver, including minimal core deletion witnesses.
 let growth=[];
 for(let m of [8,16,32,64,128,256,512,1024]){
  const a=Array(m).fill(1);let reads=0, checked=0;
  for(let sat of [0,1]){
   let b=Array(m).fill(0);b[0]=sat;
   let p=0;for(let i=0;i<m;i++){p^=a[i]&b[i];reads+=2}check(p===sat,"growth label");
   // witness or deletion witness: z=b except the one removed equation, w=1 unless last removed.
   for(let missing of sat?[-1]:Array.from({length:m+1},(_,i)=>i)){
    const w=+(missing!==m),x=b.slice();if(missing>=0&&missing<m)x[missing]^=1;
    for(let i=0;i<m;i++)if(i!==missing){check((x[i]^b[i])===0,"witness q_i");checked++}
    if(missing!==m){let h=0;for(let i=0;i<m;i++)h^=a[i]&x[i];check(w*h===1,"witness last");checked++}
   }
  }
  growth.push({m,decisionCoefficientReads:reads,checkedWitnessEquations:checked,oracleWorstQueries:(2n**BigInt(m)-1n).toString()})
 }
 return {systems,words,coeffs,deletions,pairs,rankchecks,growth};
}
console.log(JSON.stringify(run(),null,2));
