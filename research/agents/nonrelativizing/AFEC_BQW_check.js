function check(){
 const eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]), norm=a=>[...new Set(a)].sort((x,y)=>x-y), assert=(x,msg)=>{if(!x)throw Error(msg)};
 let stats={formulas:0,unsat:0,qhornUnsat:0,trees:0,leaves:0,proofLines:0,widthChecks:0,guardChecks:0};
 function sat(F,b){for(let m=0;m<2**b;m++)if(F.every(c=>c.some(l=>!!(m&(1<<(Math.abs(l)-1)))===(l>0))))return true;return false}
 function roles(F,b){for(let m=0;m<3**b;m++){let k=m,r=[0];for(let i=1;i<=b;i++){r.push(k%3);k=Math.floor(k/3)}if(F.every(c=>c.reduce((a,l)=>a+(l>0?r[l]:2-r[-l]),0)<=2))return r}return null}
 function restrict(F,x,val){let t=val?x:-x;return F.filter(c=>!c.includes(t)).map(c=>c.filter(l=>l!==-t))}
 function proof(F,b,r){let P=[], unit=new Map(); const ax=c=>{P.push({c,ax:true});return P.length-1}; const res=(i,j,l)=>{assert(P[i].c.includes(l)&&P[j].c.includes(-l),"pivot");P.push({c:norm(P[i].c.filter(x=>x!==l).concat(P[j].c.filter(x=>x!==-l))),i,j,l});return P.length-1};
 const w=l=>l>0?r[l]:2-r[-l], half=c=>c.some(l=>w(l)===1), reduce=(id,ls)=>{for(let l of ls)id=res(id,unit.get(-l),l);return id};
 let ids=F.map(ax), change=true; while(change){change=false;for(let i=0;i<F.length;i++){let c=F[i];if(half(c))continue;let neg=c.filter(l=>w(l)===0), head=c.find(l=>w(l)===2);if(neg.every(l=>unit.has(-l))&&(head===undefined||!unit.has(head))){let id=reduce(ids[i],neg);if(head===undefined)return P.slice(0,id+1);unit.set(head,id);change=true}}}
 let edges=new Map();function edge(a,z,id){if(!edges.has(a))edges.set(a,[]);edges.get(a).push([z,id])}
 for(let i=0;i<F.length;i++){let c=F[i];if(!half(c))continue;let neg=c.filter(l=>w(l)===0);if(!neg.every(l=>unit.has(-l)))continue;let id=reduce(ids[i],neg), q=P[id].c;if(q.length===1){edge(-q[0],q[0],id)}else if(q.length===2){edge(-q[0],q[1],id);edge(-q[1],q[0],id)}else throw Error("bad Krom")}
 function path(a,z){let prev=new Map([[a,null]]), Q=[a];for(let u of Q){if(u===z)break;for(let [v,id] of edges.get(u)||[])if(!prev.has(v)){prev.set(v,[u,id]);Q.push(v)}}if(!prev.has(z))return null;let p=[];while(z!==a){let [u,id]=prev.get(z);p.unshift([u,z,id]);z=u}return p}
 function chain(p){let id=p[0][2];for(let j=1;j<p.length;j++){let [u,z,e]=p[j];if(P[id].c.includes(u))id=res(id,e,u);else if(P[id].c.length===1)break;else throw Error("chain")}return id}
 for(let x=1;x<=b;x++)if(r[x]===1){let a=path(x,-x),z=path(-x,x);if(a&&z){let i=chain(a),j=chain(z); // a unit can terminate early only when an edge is unit, then it is a valid unit at that step; continue via next edge when possible.
 assert(P[i].c.length===1&&P[j].c.length===1&&P[i].c[0]===-P[j].c[0],"path ends");let id=res(i,j,P[i].c[0]);return P.slice(0,id+1)}}
 return null
 }
 function verify(P,F,w){assert(P&&P[P.length-1].c.length===0,"end");for(let i=0;i<P.length;i++){let x=P[i];assert(x.c.length<=w,"width");stats.widthChecks++;if(x.ax){assert(F.some(c=>eq(c,x.c)),"axiom")}else if(x.weak!==undefined){assert(x.weak<i&&P[x.weak].c.every(l=>x.c.includes(l)),"weak")}else{assert(x.i<i&&x.j<i&&P[x.i].c.includes(x.l)&&P[x.j].c.includes(-x.l),"parents");assert(eq(x.c,norm(P[x.i].c.filter(l=>l!==x.l).concat(P[x.j].c.filter(l=>l!==-x.l)))),"resolvent")}}stats.proofLines+=P.length}
 function tree(F,b,used=[]){let r=roles(F,b);if(r){let p=proof(F,b,r);assert(p,"qhorn leaf must UNSAT");return {p}}let x=Array.from({length:b},(_,i)=>i+1).find(i=>!used.includes(i));assert(x,"no split");return {x,a:tree(restrict(F,x,0),b,used.concat(x)),z:tree(restrict(F,x,1),b,used.concat(x))}}
 function lift(t,F0,B,P){if(t.p){stats.leaves++;let map=[];for(let e of t.p){let c=norm(e.c.concat(B));if(e.ax){let f=F0.find(f=>f.every(l=>c.includes(l))&&eq(f.filter(l=>!B.includes(l)),e.c));assert(f,"lift ax");P.push({c:f,ax:true});P.push({c,weak:P.length-1})}else P.push({c,i:map[e.i],j:map[e.j],l:e.l});map.push(P.length-1)}return map[map.length-1]}let i=lift(t.a,F0,B.concat(t.x),P),j=lift(t.z,F0,B.concat(-t.x),P);P.push({c:norm(B),i,j,l:t.x});return P.length-1}
 function depth(t){return t.p?0:1+Math.max(depth(t.a),depth(t.z))}
 function run(F,b){stats.formulas++;let yes=sat(F,b),r=roles(F,b),w=Math.max(2,...F.map(c=>c.length));if(r){let p=proof(F,b,r);assert(!!p===!yes,"qhorn decision");if(p){stats.qhornUnsat++;verify(p,F,w)}}if(!yes){stats.unsat++;let t=tree(F,b),p=[];lift(t,F,[],p);verify(p,F,w+depth(t));stats.trees++}for(let m=0;m<2**b;m++){let bad=F.some(c=>c.every(l=>!!(m&(1<<(Math.abs(l)-1)))!==(l>0)));assert(bad===!F.every(c=>c.some(l=>!!(m&(1<<(Math.abs(l)-1)))===(l>0))),"guard");stats.guardChecks++}}
 let clauses=[];for(let i=0;i<9;i++){let k=i,c=[];for(let x=1;x<=2;x++){let a=k%3;k=Math.floor(k/3);if(a)c.push(a===1?x:-x)}clauses.push(norm(c))}
 for(let m=0;m<512;m++)run(clauses.filter((_,i)=>m&(1<<i)),2);
 let seed=912345;function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/2**32*n)}
 for(let i=0;i<1500;i++){let b=3+rand(2),F=[];for(let j=0,J=1+rand(22);j<J;j++){let c=[];for(let x=1;x<=b;x++){let a=rand(3);if(a)c.push(a===1?x:-x)}F.push(norm(c))}run(F,b)}
 return stats
}
console.log(JSON.stringify(check(),null,2));
