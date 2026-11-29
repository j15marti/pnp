function transformed(){
 const p=n=>{let r=0;while(n){r^=1;n&=n-1}return r},ck=(x,s)=>{if(!x)throw Error(s)};
 let stats={systems:0,assignments:0,coefficients:0,unsatDeletionWitnesses:0,pairedMomentChecks:0,rankChecks:0};
 for(let m=1;m<=5;m++)for(let a=1;a<2**m;a++){
  let D=2**m,U=2*D-1,V=U^a,counts=[];
  for(let b of [0,a&-a]){
   let hist=Array(2*D).fill(0),T=2*D*D;
   for(let w=0;w<2;w++)for(let x=0;x<D;x++)for(let y=0;y<D;y++){
    let h=x^(w?y:0)^b,last=1^(w*p(a&(x^y)))^p(h);
    hist[h|(last<<m)]++;stats.assignments++;
   }
   ck(hist[0]===(b?D:0),"count");
   if(!b)for(let j=0;j<=m;j++){ck(hist[1<<j]>0,"minimal UNSAT");stats.unsatDeletionWitnesses++}
   let f=hist.slice();for(let h=1;h<f.length;h*=2)for(let j=0;j<f.length;j+=2*h)for(let k=0;k<h;k++){let u=f[j+k],v=f[j+k+h];f[j+k]=u+v;f[j+k+h]=u-v}
   for(let j=0;j<f.length;j++){let z=j===0?T:j===U?-T/2:j===V?(b?T/2:-T/2):0;ck(f[j]===z,"spectrum");stats.coefficients++}
   for(let j=1;j<2*D;j++){let t=(j&D)?1:0;let c=(j&(D-1))^(t?D-1:0),u=t?a:0,v=c^u;ck((u|v)!==0,"nonzero quadratic part");stats.rankChecks++}
   counts.push(f);stats.systems++;
  }
  for(let j=0;j<2*D;j++)if(j!==V){ck(counts[0][j]===counts[1][j],"paired spectral agreement");stats.pairedMomentChecks++}
 }
 return stats;
}
console.log(JSON.stringify(transformed(),null,2));
