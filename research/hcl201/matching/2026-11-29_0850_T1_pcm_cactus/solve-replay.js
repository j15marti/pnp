
function solve(clauses,cap=20000000){
 let visits=0,nodes=0;
 function prop(a){let changed=true;while(changed){changed=false;for(let C of clauses){let sat=false,u=0,last=0;for(let l of C){if(++visits>cap)throw Error("CAP");let v=a.get(Math.abs(l));if(v===undefined){u++;last=l}else if(v===(l>0?1:0)){sat=true;break}}if(sat)continue;if(!u)return false;if(u===1){a.set(Math.abs(last),Number(last>0));changed=true}}}return true}
 function search(a){nodes++;if(!prop(a))return {leaf:true};let cnt=new Map();for(let C of clauses){if(C.some(l=>a.get(Math.abs(l))===(l>0?1:0)))continue;for(let l of C)if(!a.has(Math.abs(l)))cnt.set(Math.abs(l),(cnt.get(Math.abs(l))||0)+1)}if(!cnt.size)return {sat:[...a]};let v=[...cnt].sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0],l=search(new Map([...a,[v,0]]));if(l.sat)return l;let h=search(new Map([...a,[v,1]]));if(h.sat)return h;return {v,l,h}}
 try{let proof=search(new Map());return {status:proof.sat?"SAT":"UNSAT",visits,nodes,proof}}catch(e){if(e.message!=="CAP")throw e;return {status:"UNKNOWN",visits,nodes}}
}
function replay(clauses,p){
 let scans=0,nodes=0;function check(a,t){nodes++;let changed=true,conf=false;while(changed&&!conf){changed=false;for(let C of clauses){scans+=C.length;let sat=C.some(l=>a.has(Math.abs(l))&&a.get(Math.abs(l))===Number(l>0));if(sat)continue;let left=C.filter(l=>!a.has(Math.abs(l)));if(!left.length){conf=true;break}if(left.length===1){let l=left[0];a.set(Math.abs(l),Number(l>0));changed=true}}}if(t.leaf){if(!conf)throw Error("leaf not refuted");return}if(conf)return;if(a.has(t.v)){check(a,a.get(t.v)?t.h:t.l);return}check(new Map([...a,[t.v,0]]),t.l);check(new Map([...a,[t.v,1]]),t.h)}
 check(new Map(),p);return {scans,nodes}
}
function tableCNF(H,allowed){let A=new Set(allowed),out=[];for(let w=0;w<2**H.length;w++)if(!A.has(w))out.push(H.map((x,i)=>((w>>i)&1)?-(x+1):x+1));return out}
module.exports={solve,replay,tableCNF};