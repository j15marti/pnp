function replay(R,T){let reads=0,nodes=0;const F=R.factors.map(q=>({v:q.v,rows:q.c.map((c,i)=>c===0?i:-1).filter(i=>i>=0)}));
function rec(T,guard){nodes++;let D=new Map(R.vars.map(v=>[v,3]));for(let [v,b] of guard)D.set(v,1<<b);let change=true;while(change){change=false;for(let i=F.length-1;i>=0;i--){let q=F[i],rows=q.rows.filter(r=>{reads++;return q.v.every((v,j)=>D.get(v)&(1<<((r>>j)&1)))});if(!rows.length)return true;for(let j=0;j<q.v.length;j++){let v=q.v[j],m=rows.reduce((s,r)=>s|(1<<((r>>j)&1)),0)&D.get(v);if(m!==D.get(v)){D.set(v,m);change=true}}}}
if(T.conflict!==undefined||T.cap||T.sat||!D.has(T.split))return false;
return rec(T.left,guard.concat([[T.split,0]]))&&rec(T.right,guard.concat([[T.split,1]]));}
return {ok:rec(T,[]),nodes,reads};}
const fs=require("node:fs"),A=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),B=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));for(let i=0;i<A.length;i++)if(B[i].native.status==="NO"){let r=replay(A[i].result,B[i].native.T);if(!r.ok)throw Error("replay failed");console.log(A[i].id,r);}
