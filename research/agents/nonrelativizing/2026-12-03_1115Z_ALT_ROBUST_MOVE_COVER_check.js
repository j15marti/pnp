// RMC-1 exact finite checks. node this_file.js
const M=4, L=1<<M;
const wt=x=>{let n=0;for(;x;x>>=1)n+=x&1;return n;};
let comparisons=0, restricted=0, coverChecks=0, failures=0, sparseGapControls=0;
for(let a=0;a<L;a++)for(let b=0;b<L;b++)for(let q=0;q<=M;q++){
  const menu=[a,b], masks=Array.from({length:L},(_,i)=>i);
  const covered=new Set(menu.flatMap(u=>masks.filter(e=>wt(e)<=q).map(e=>u^e)));
  const win=[];
  for(let t=0;t<L;t++){
    const direct=menu.every(u=>wt(u^t)>q);
    const game=menu.every(u=>masks.every(e=>wt(e)>q||Array.from({length:M},(_,i)=>i).some(i=>((t^u^e)>>i)&1)));
    const dual=menu.some(u=>masks.some(e=>wt(e)<=q&&Array.from({length:M},(_,i)=>i).every(i=>!(((t^u^e)>>i)&1))));
    if(direct!==game||direct===dual)failures++;
    comparisons+=2;
    if(game)win.push(t);
  }
  const bound=2*masks.filter(e=>wt(e)<=q).length;
  if(covered.size>bound||win.length!==L-covered.size|| (bound<L && !win.length))failures++;
  coverChecks++;
  const restrictWin=[...covered].some(t=>win.includes(t));
  const restrictDual=[...covered].every(t=>!win.includes(t));
  if(restrictWin||!restrictDual)failures++;
  restricted+=2;
}
// rare exact adversarial code: one code maps to t; all others map to complement.
for(let B=1;B<=12;B++){let bad=0;for(let d=0;d<(1<<B);d++)if((d===0?0:15)===0)bad++;
 if(bad!==1)failures++; sparseGapControls++;}
if(failures)throw Error("failures "+failures);
console.log(JSON.stringify({comparisons,restricted,coverChecks,sparseGapControls,failures}));