function greedyGroups(C,n){
 let rows=C.map((c,i)=>{let a=0n,b=1;for(let l of c){a^=1n<<BigInt(Math.abs(l)-1);if(l<0)b^=1}return {a,b,i}}),groups=[],ops=0;
 rows=rows.filter(r=>C[r.i].length===3);
 while(true){let piv=new Map(),found=null;for(const row of rows){let {a,b}=row,z=1n<<BigInt(row.i);while(a){let i=a.toString(2).length-1;if(!piv.has(i)){piv.set(i,{a,b,z});break}let q=piv.get(i);a^=q.a;b^=q.b;z^=q.z;ops++}if(!a&&b){found=rows.filter(r=>(z>>BigInt(r.i))&1n).map(r=>r.i+1);break}}
 if(!found)break;groups.push(found);let s=new Set(found);rows=rows.filter(r=>!s.has(r.i+1))}
 return {groups,ops};
}

function inequalities(C,n,groups){
 const used=new Set(),Q=[];for(let g of groups){let w=Array(n+1).fill(0),c=0;for(let i of g){if(used.has(i))throw Error("overlap");used.add(i);if(C[i-1].length!==3)throw Error("nonternary");for(let l of C[i-1]){if(l<0)c++;w[Math.abs(l)]+=l>0?1:-1}}
 if(w.some(x=>x%2)||((g.length-c)&1)!==1)throw Error("bad parity group");
 const coeff=w.map((x,i)=>[i,x]).filter(([i,x])=>x!==0),lo=g.length+1,hi=3*g.length-1;
 Q.push({g,c,coeff,lo,hi,min:c+coeff.reduce((s,[i,x])=>s+Math.min(x,0),0),max:c+coeff.reduce((s,[i,x])=>s+Math.max(x,0),0)});
 }return Q;
}

function search(C,n,Q){
 let literal=0,ineq=0,forced=0,nodes=0,conflicts=0,cap=2000000;
 function rec(a){nodes++;let change=true;while(change){change=false;
 for(const c of C){let sat=false,free=[];for(const l of c){if(++literal+ineq>cap)return {status:"UNKNOWN"};let v=a[Math.abs(l)];if(v===-1)free.push(l);else if(v===Number(l>0)){sat=true;break}}if(sat)continue;if(!free.length)return {status:"UNSAT",leaf:"clause"};if(free.length===1){a[Math.abs(free[0])]=Number(free[0]>0);change=true}}
 for(const q of Q){let lo=q.c,hi=q.c;for(const [i,x] of q.coeff){if(++ineq+literal>cap)return {status:"UNKNOWN"};if(a[i]===-1){lo+=Math.min(x,0);hi+=Math.max(x,0)}else{lo+=a[i]*x;hi+=a[i]*x}}
 if(hi<q.lo||lo>q.hi){conflicts++;return {status:"UNSAT",leaf:"inequality",group:q.g}}
 for(const [i,x] of q.coeff){if(a[i]!==-1)continue;if(++ineq+literal>cap)return {status:"UNKNOWN"};let l=lo-Math.min(x,0),h=hi-Math.max(x,0);let ok0=h>=q.lo&&l<=q.hi,ok1=h+x>=q.lo&&l+x<=q.hi;if(!ok0&&!ok1){conflicts++;return {status:"UNSAT",leaf:"inequality",group:q.g}}if(ok0!==ok1){a[i]=ok1?1:0;forced++;change=true;break}}
 }}
 let v=a.findIndex((x,i)=>i>0&&x===-1);if(v<0)return {status:"SAT",assignment:a};let b=a.slice();a[v]=0;b[v]=1;let l=rec(a);if(l.status!=="UNSAT")return l;let r=rec(b);return r.status==="UNSAT"?{status:"UNSAT",v,l,r}:r
 }let proof=rec(Array(n+1).fill(-1));return {decision:proof.status,nodes,literal,ineq,forced,conflicts,proof};
}
module.exports={greedyGroups,inequalities,search};
