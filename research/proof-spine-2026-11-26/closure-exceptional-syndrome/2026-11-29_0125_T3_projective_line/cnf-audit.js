
function auditCNF(I,P){
 const F=I.dimacs.trim().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1));let visits=0,nodes=0;
 function rec(p,a){nodes++;while(true){let forced=[];for(let j=F.length-1;j>=0;j--){let C=F[j],alive=[],sat=false;for(const l of C){visits++;let v=a[Math.abs(l)];if(v<0)alive.push(l);else if(v===(l>0?1:0)){sat=true;break}}if(sat)continue;if(!alive.length)return true;if(alive.length===1)forced.push(alive[0]);}if(!forced.length)break;for(const l of forced){let i=Math.abs(l),v=Number(l>0);if(a[i]>=0&&a[i]!==v)return true;a[i]=v}}
 if(p.j===undefined)return false;if(a[p.j]>=0)return rec(a[p.j]?p.R:p.L,a);let b=a.slice(),c=a.slice();b[p.j]=0;c[p.j]=1;return rec(p.L,b)&&rec(p.R,c)}
 const checked=rec(P,new Int8Array(I.nvars+1).fill(-1));
 let T=[],F0=[],rail=[];for(const clause of F){T.push(clause.filter(l=>l>0).length);F0.push(clause.filter(l=>l<0).length);let pos=0n,neg=0n;for(const l of clause){if(l>0)pos|=1n<<BigInt(l-1);else neg|=1n<<BigInt(-l-1)}rail.push([pos.toString(16),neg.toString(16)])}
 function desc(a){let bad=0,residue0=0,rows=[];for(const C of F){let ss=C.map(l=>a[Math.abs(l)]===Number(l>0)?(l>0?1:-1):0),k=ss.reduce((u,v)=>u+v*v,0),s=ss.reduce((u,v)=>u+v,0);if(!k)bad++;else if((s%3+3)%3===0)residue0++;rows.push([k,k%3,(s%3+3)%3])}return {bad,residue0,rows}}
 function walk(start,residue){let a=start.slice(),cur=desc(a),steps=[],evals=0;for(let j=0;j<I.nvars;j++){let best=null;for(let i=1;i<=I.nvars;i++){a[i]^=1;let x=desc(a);evals++;a[i]^=1;if(x.bad>=cur.bad)continue;if(!best||x.bad<best.x.bad||(x.bad===best.x.bad&&residue&&x.residue0<best.x.residue0))best={i,x}}if(!best)break;a[best.i]^=1;cur=best.x;steps.push({i:best.i,bad:cur.bad,residue0:cur.residue0})}return {steps,bad:cur.bad,evals,assignment:[...a]}}
 const start=new Uint8Array(I.nvars+1);const table=walk(start,false),residue=walk(start,true);return {checked,nodes,visits,allTrueCounts:T,allFalseCounts:F0,rails:rail,table,residue};
}
module.exports=auditCNF;