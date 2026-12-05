function check(){
const perms=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)if(new Set([i,j,k]).size===3)perms.push([i,j,k]);
const mul=(a,b)=>perms.findIndex(p=>p.every((x,i)=>x===perms[a][perms[b][i]]));
let seed=32881; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const bit=(a,i)=>(a>>i)&1;
let counts={layouts:0,tableEntries:0,frontiers:0,frontierTuples:0,mutationDuels:0,upperControls:0};
for(let trial=0;trial<300;trial++){
const n=4,m=trial%2?8:4, leaves=Array.from({length:m},()=>({vars:[rnd(n),rnd(n)],g:Array.from({length:4},()=>rnd(6))}));
const nodes=[];
function tree(l,r){let v={l,r,id:nodes.length};nodes.push(v);v.vars=[...new Set(leaves.slice(l,r).flatMap(x=>x.vars))].sort();const outside=new Set(leaves.filter((_,i)=>i<l||i>=r).flatMap(x=>x.vars));v.b=v.vars.filter(x=>outside.has(x));if(r-l>1){let s=(l+r)>>1;v.left=tree(l,s);v.right=tree(s,r)}return v}
let root=tree(0,m);
const mask=(v,a)=>v.b.reduce((s,x,i)=>s|(bit(a,x)<<i),0);
const val=(v,a)=>{let p=0;for(let i=v.l;i<v.r;i++){let f=leaves[i];p=mul(p,f.g[bit(a,f.vars[0])+2*bit(a,f.vars[1])])}return p};
const key=(s,g)=>s*6+g;
const exact=nodes.map(v=>new Set(Array.from({length:1<<n},(_,a)=>key(mask(v,a),val(v,a)))));
const rows=(v,t)=>[...t[v.id]].map(k=>({s:Math.floor(k/6),g:k%6}));
function merge(v,a,b){const values=new Map;for(const [child,row] of [[v.left,a],[v.right,b]])for(let i=0;i<child.b.length;i++){let x=child.b[i],z=bit(row.s,i);if(values.has(x)&&values.get(x)!==z)return null;values.set(x,z)}return key(v.b.reduce((s,x,i)=>s|(values.get(x)<<i),0),mul(a.g,b.g))}
function derive(v,t){if(!v.left)return exact[v.id];let out=new Set;for(const a of rows(v.left,t))for(const b of rows(v.right,t)){const k=merge(v,a,b);if(k!==null)out.add(k)}return out}
const dp=nodes.map(()=>new Set);for(const v of [...nodes].reverse()){dp[v.id]=derive(v,dp);let e=exact[v.id];if(e.size!==dp[v.id].size||[...e].some(k=>!dp[v.id].has(k)))throw Error("DP mismatch");counts.tableEntries+=(1<<v.b.length)*6}
counts.layouts++;
// arbitrary frontier, glue boundary assignments from all selected nodes
for(let rep=0;rep<4;rep++){const front=[];function cut(v){if(v.left&&rnd(3)!==0){cut(v.left);cut(v.right)}else front.push(v)}cut(root);
const truth=new Set(Array.from({length:1<<n},(_,a)=>front.map(v=>key(mask(v,a),val(v,a))).join(",")));
const got=new Set;
function rec(i,vs,ks){if(i===front.length){got.add(ks.join(","));return}let v=front[i];for(const row of rows(v,dp)){let nv=new Map(vs),ok=true;for(let j=0;j<v.b.length;j++){let x=v.b[j],z=bit(row.s,j);if(nv.has(x)&&nv.get(x)!==z){ok=false;break}nv.set(x,z)}if(ok)rec(i+1,nv,[...ks,key(row.s,row.g)])}}rec(0,new Map,[]);
if(got.size!==truth.size||[...got].some(x=>!truth.has(x)))throw Error("frontier mismatch");counts.frontiers++;counts.frontierTuples+=got.size}
function auditUpper(t){return nodes.every(v=>[...derive(v,t)].every(k=>t[v.id].has(k)))}
function duel(v,k,pos,neg){if(!pos[v.id].has(k)||neg[v.id].has(k))throw Error("bad duel start");while(v.left){let witness=null;for(const a of rows(v.left,pos))for(const b of rows(v.right,pos))if(merge(v,a,b)===k)witness=[a,b];if(!witness)return "pos";let [a,b]=witness;let ka=key(a.s,a.g),kb=key(b.s,b.g);if(!neg[v.left.id].has(ka)){v=v.left;k=ka;continue}if(!neg[v.right.id].has(kb)){v=v.right;k=kb;continue}return "neg"}return exact[v.id].has(k)?"neg":"pos"}
for(let rep=0;rep<20;rep++){let pos=exact.map(s=>new Set(s)),neg=exact.map(s=>new Set(s));let v=nodes[rnd(nodes.length)],k=rnd((1<<v.b.length)*6);pos[v.id].add(k);neg[v.id].delete(k);for(let r=0;r<5;r++){let t=rnd(2)?pos:neg,u=nodes[rnd(nodes.length)],j=rnd((1<<u.b.length)*6);if(u===v&&j===k)continue;if(t[u.id].has(j))t[u.id].delete(j);else t[u.id].add(j)}
let loser=duel(v,k,pos,neg);let t=loser==="pos"?pos:neg;if(nodes.every(u=>t[u.id].size===exact[u.id].size&&[...t[u.id]].every(x=>exact[u.id].has(x))))throw Error("duel blamed exact table");counts.mutationDuels++;
for(const t of [pos,neg]){if(auditUpper(t)&&nodes.some(u=>[...exact[u.id]].some(x=>!t[u.id].has(x))))throw Error("unsound upper table");counts.upperControls++}}
const all=nodes.map(v=>new Set(Array.from({length:(1<<v.b.length)*6},(_,i)=>i)));if(!auditUpper(all))throw Error("all-one upper failed");counts.upperControls++;
}
return counts
}
console.log(JSON.stringify(check(),null,2));
