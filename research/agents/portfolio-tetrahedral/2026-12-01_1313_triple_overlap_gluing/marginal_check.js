const ev=[[0,0,0],[0,1,1],[1,0,1],[1,1,0]],od=[[1,1,1],[1,0,0],[0,1,0],[0,0,1]],F=[[1,2,2],[2,1,1]];
const H=[ev.concat(F),od.concat(F)];
function marginal(H,i,j){return Array.from({length:9},(_,k)=>H.filter(h=>h[i]===Math.floor(k/3)&&h[j]===k%3).length)}
function witnesses(H){let out=[];for(let m=0;m<2**H.length;m++){let s=H.filter((_,i)=>(m>>i)&1);if(s.length===3&&[0,1,2].every(i=>new Set(s.map(h=>h[i])).size===3))out.push(s)}return out}
const out={H,marginals:H.map(h=>[[0,1],[1,2],[2,0]].map(([i,j])=>marginal(h,i,j))),witnesses:H.map(witnesses)};
if(JSON.stringify(out.marginals[0])!==JSON.stringify(out.marginals[1])||out.witnesses[0].length!==1||out.witnesses[1].length!==0)throw Error("bad");console.log(JSON.stringify(out,null,2));
