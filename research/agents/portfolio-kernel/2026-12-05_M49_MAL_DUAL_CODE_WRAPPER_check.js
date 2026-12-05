// M49-MAL dual wrapper finite checks
function wrapperCheck(log){
 const pc=x=>{let n=0;while(x){x&=x-1;n++}return n},dot=(x,y)=>pc(x&y)&1;
 const check=(b)=>{if(!b)throw Error("wrapper assertion")};
 let root=0,positive=0,negative=0,approx=0;
 for(let k=2;k<=3;k++){
  const M=1<<k, h=M-1, E=Array.from({length:M},(_,i)=>i).filter(y=>dot(h,y)===0),O=Array.from({length:M},(_,i)=>i).filter(y=>dot(h,y)===1);
  // all nonzero linear tests: injective; distance at least half of nonzero rows.
  const rows=Array.from({length:M-1},(_,i)=>i+1);
  let dist=1;for(let v=1;v<M;v++)dist=Math.min(dist,rows.filter(r=>dot(r,v)).length/rows.length);
  for(let core=0;core<16;core++)for(const y of E){
   const R=(a,b)=>(core>>(2*a+b))&1, Q=[0,1].some(a=>[0,1].every(b=>R(a,b)));
   let win=false;
   for(const a of [0,1])for(let d=0;d<M;d++)for(const c of O){
    let good=0,all=0;
    for(const b of [0,1])for(const j of rows)for(const i of rows){
     const eq=(dot(i,c^y)===0), v=(R(a,b)&&dot(j,d^y)===0)||eq;
     if(v)good++;else{check(!eq);negative++} all++;
    }
    if(good===all){win=true;check(d===y&&Q);positive++}
    if(d!==y){check((all-good)/all+1e-12>=dist*dist);approx++}
   }
   check(win===Q);root++;
  }
 }
 log({root,positive,negative,approx,total:root+positive+negative+approx})
}
wrapperCheck(console.log);
