function extract(F,ids,tree){
let used=new Set(),visits=0,nodes=0;
function go(t,a){nodes++;a=new Map(a);let changed=true;while(changed){changed=false;for(let k=ids.length-1;k>=0;k--){let i=ids[k],f=F[i],rows=f.rows.filter(w=>{visits++;return f.v.every((x,j)=>!a.has(x)||a.get(x)===((w>>j)&1))});if(!rows.length){used.add(i);return true}
for(let j=0;j<f.v.length;j++){let x=f.v[j];if(!a.has(x)){let b=(rows[0]>>j)&1;if(rows.every(w=>((w>>j)&1)===b)){a.set(x,b);changed=true;used.add(i)}}}}}if(t.x===undefined||a.has(t.x)){if(t.x===undefined)return false;return go(a.get(t.x)?t.right:t.left,a)}return go(t.left,[...a,[t.x,0]])&&go(t.right,[...a,[t.x,1]])}
if(!go(tree,[]))throw Error("extraction");return {ids:[...used].sort((a,b)=>a-b),visits,nodes}}

function adaptive(F,core,limit=60000000){
let all=F.map((_,i)=>i),intersection=all.slice(),cores=[],discovery=0,verification=0,nodes=0,upper=null,status="UNKNOWN";
while(intersection.length&&discovery+verification<limit){
let omit=cores.length?intersection[0]:null,ids=all.filter(i=>i!==omit),d=core.dpll(ids.map(i=>F[i]),2000);nodes+=d.nodes;discovery+=d.visits;
if(d.status==="SAT"){let a=new Map(d.tree.sat),e=F.reduce((s,f)=>s+Number(!f.rows.includes(f.v.reduce((r,x,j)=>r|((a.get(x)??0)<<j),0))),0);if(e>1)throw Error("upper");upper={energy:e,assignment:[...a]};status="UPPER_BOUND_1";break}
if(d.status!=="UNSAT")break;
let ex=extract(F,ids,d.tree);verification+=ex.visits;let v=core.verify(ex.ids.map(i=>F[i]),d.tree);verification+=v.visits;if(!v.ok)throw Error("core replay");intersection=intersection.filter(i=>ex.ids.includes(i));cores.push({omit,ids:ex.ids,owners:ex.ids.flatMap(i=>F[i].owners),tree:d.tree,discovery:d.visits,extraction:ex.visits,replay:v.visits,intersection:intersection.slice()});
}
if(intersection.length===0)status="LOWER_BOUND_2";
return {status,upper,intersection,cores,discovery,verification,nodes}}
module.exports={extract,adaptive};
