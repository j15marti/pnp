// Node.js: exhaustive semantic check of the forced first response reduction.
"use strict";
function val(table,n,x){return (table >>> x)&1;} // used only for n<=4
function evaluate(blocks,leaf){
  function go(i,x,y){
    if(i===blocks.length)return leaf(x,y);
    const [owner,side,j]=blocks[i];
    const a=go(i+1,x,y);
    if(a===owner)return a; // existential=1, universal=0
    return go(i+1,x+(side===0?2**j:0),y+(side===1?2**j:0));
  }
  return go(0,0,0);
}
function compositions(n){
  const a=[];for(let mask=0;mask<2**(n-1);mask++){let w=[1];for(let j=0;j<n-1;j++)if(mask&(1<<j))w.push(1);else w[w.length-1]++;a.push(w);}return a;
}
let matrices=0, branches=0, roots=0, partitions=0;
for(let n=1;n<=4;n++){
 for(const widths of (n===4?[[1,1,1,1]]:compositions(n))){
  partitions++;
  let original=[],merged=Array.from({length:widths.length+1},()=>[]), j=0;
  for(let i=0;i<widths.length;i++){
    const owner=1-i%2;
    for(let z=0;z<widths[i];z++,j++){
      original.push([owner,0,j]);merged[i].push([owner,0,j]);merged[i+1].push([1-owner,1,j]);
    }
  }
  let flat=merged.flat();
  for(let t=0;t<2**(2**n);t++){
    const f=evaluate(original,x=>val(t,n,x));
    const a=evaluate(flat,(x,y)=>val(t,n,x));
    const b=evaluate(flat,(x,y)=>1-val(t,n,y));
    if(a!==f||b!==1-f)throw Error(JSON.stringify({n,widths,t,a,b,f}));
    if((a|b)!==1 || (a&b)!==0)throw Error("not uniquely forced");
    matrices++;branches+=2;roots++;
  }
 }
}
console.log(JSON.stringify({matrices,branches,roots,partitions,discrepancies:0}));
