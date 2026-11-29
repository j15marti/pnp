
function compress(T,ineq){
 let table=new Map(),taut=0,duplicates=0,ops=0;
 for(let j=0;j<ineq.length;j++){let {a,rhs}=ineq[j],m=new Map(T.H.map(x=>[x,0])),b=rhs;
 for(let i=0;i<a.length;i++)if(a[i]){b-=a[i]*T.sw[i]*T.b[i];for(let [x,k] of T.A[i]){ops++;if(m.has(x))m.set(x,m.get(x)-a[i]*T.sw[i]*k)}}
 let v=T.H.map(x=>m.get(x)),max=v.reduce((s,x)=>s+Math.max(x,0),0);if(max<=b){taut++;continue}
 let key=v.join(","),prev=table.get(key);if(prev)duplicates++;if(!prev||b<prev.b)table.set(key,{v,b,parent:j})}
 return {rows:[...table.values()],taut,duplicates,ops};
}
module.exports={compress};