function forest(R,V){
 const adj=new Map(V.map(v=>["v"+v,[]]));for(let i=0;i<R.length;i++){let a="r"+i;adj.set(a,[]);for(const l of R[i].ls){let b="v"+Math.abs(l);if(adj.get(a).includes(b)||!adj.has(b))throw Error("row syntax");adj.get(a).push(b);adj.get(b).push(a)}}
 let order=[],roots=[],seen=new Set(),parent=new Map();for(const x of adj.keys()){if(seen.has(x))continue;roots.push(x);seen.add(x);let q=[x];for(let i=0;i<q.length;i++){let a=q[i];order.push(a);for(const b of adj.get(a)){if(b===parent.get(a))continue;if(seen.has(b))return {status:"UNKNOWN-cycle"};seen.add(b);parent.set(b,a);q.push(b)}}}
 let M=new Map(),lift=new Map(),ops=0;
 function row(a,b){let R0=R[+a.slice(1)],p=parent.get(a),min=0,max=0,terms=[];for(const l of R0.ls){ops++;let v="v"+Math.abs(l),s=l>0?1:-1;if(v===p){min+=s*b;max+=s*b;continue}let vals=[0,1].filter(b=>M.get(v)>>b&1).map(b=>s*b).sort((x,y)=>x-y);if(!vals.length)return null;min+=vals[0];max+=vals.at(-1);terms.push({v,s,vals})}let need=R0.rhs-min;if(need<0||need>max-min)return null;return terms.map(({v,s,vals})=>{let w=vals[0];if(need&&vals.length===2){w=vals[1];need--}return [v,s*w]})}
 for(const a of order.slice().reverse()){if(a[0]==="v"){let d=3;for(const b of adj.get(a))if(b!==parent.get(a)){d&=M.get(b);ops++}M.set(a,d)}else{let d=0;for(let b=0;b<2;b++){let x=row(a,b);if(x!==null){d|=1<<b;lift.set(a+":"+b,x)}}M.set(a,d)}}
 if(roots.some(a=>!M.get(a)))return {status:"UNSAT",ops,messages:[...M]};
 let x=new Map();for(const a of order){if(a[0]==="v"){if(!x.has(a))x.set(a,M.get(a)&1?0:1)}else{let p=parent.get(a),b=p?x.get(p):0;for(const [v,c] of lift.get(a+":"+b))x.set(v,c)}}let checks=0;for(const r of R){let s=r.ls.reduce((s,l)=>{checks++;return s+(l>0?1:-1)*x.get("v"+Math.abs(l))},0);if(s!==r.rhs)throw Error("witness")}
 return {status:"SAT",ops,checks,witness:V.map(v=>[v,x.get("v"+v)])}
}
function test(){
 let controls=[],seed=17,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed};
 for(let n of [8,32,128,512,2048]){let V=Array.from({length:n},(_,i)=>i+1),R=Array.from({length:n-1},(_,i)=>({ls:[i+1,i+2],rhs:1}));R.push({ls:[1],rhs:0},{ls:[n],rhs:1});let yes=forest(R,V);R.at(-1).rhs=0;let no=forest(R,V);if(yes.status!=="SAT"||no.status!=="UNSAT")throw Error("paired");controls.push({n,yes,no})}
 let exhaustive=0,sat=0,no=0;for(let i=0;i<128;i++){let n=8,V=Array.from({length:n},(_,i)=>i+1),R=[];for(let j=2;j<=n;j++){let k=1+rand()%(j-1),l=[k,j].map(v=>((rand()>>>15)&1)?v:-v);R.push({ls:l,rhs:(rand()>>>16)%3-1})}let result=forest(R,V),ok=false;for(let w=0;w<2**n;w++){exhaustive++;if(R.every(r=>r.ls.reduce((s,l)=>s+(l>0?1:-1)*(w>>(Math.abs(l)-1)&1),0)===r.rhs))ok=true}if(ok!==(result.status==="SAT"))throw Error("oracle mismatch");if(ok)sat++;else no++}
 return {controls,exhaustive,sat,no}
}
console.log(JSON.stringify(test(),null,2));
