// M49-CID width-3 exact cover and minimal-UNSAT shift controls
function verifyWidthMinimal(){
 let seed=0x20261205,rand=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n},ok=(a,b)=>{if(!a)throw Error(b)};
 function coverCount(S,u){
   let rows=S.map(s=>s.reduce((a,i)=>a|(1n<<BigInt(i)),0n)),full=(1n<<BigInt(u))-1n,by=Array.from({length:u},(_,i)=>rows.filter(s=>s&(1n<<BigInt(i)))),memo=new Map();
   function f(c){if(c===full)return 1;if(memo.has(c))return memo.get(c);let i=0;while(c&(1n<<BigInt(i)))i++;let v=0;for(let r of by[i])if(!(r&c))v+=f(c|r);memo.set(c,v);return v}
   return f(0n)
 }
 function split4(S,u){let A=[];for(let s of S){if(s.length<=3)A.push(s);else{let a=u++,b=u++;A.push([s[0],s[1],a],[s[2],s[3],b],[a,b])}}return [A,u]}
 function minimal(S,u){
   let m=S.length,sel=i=>u+i+1,ys=i=>u+m+i+1,clauses=[],tags=[];
   for(let i=0;i<m;i++){clauses.push([-sel(i),...S[i].map(j=>-(j+1))]);tags.push(["guard",i]);for(let j of S[i]){clauses.push([-sel(i),j+1]);tags.push(["force",i,j])}}
   const first=clauses.length;
   if(m<=3)clauses.push(Array.from({length:m},(_,i)=>sel(i)));
   else {clauses.push([sel(0),sel(1),ys(0)]);for(let j=0;j<m-4;j++)clauses.push([-ys(j),sel(j+2),ys(j+1)]);clauses.push([-ys(m-4),sel(m-2),sel(m-1)])}
   let total=u+m+Math.max(0,m-3),checks=0;
   for(let k=0;k<clauses.length;k++){
      let a=Array(total+1).fill(0);
      if(k<first){let [kind,i,j]=tags[k];a[sel(i)]=1;for(let l of S[i])a[l+1]=+(kind!=="force"||l!==j);
        if(m>3){a[ys(0)]=+(a[sel(0)]===0&&a[sel(1)]===0);for(let t=0;t<m-4;t++)a[ys(t+1)]=+(a[ys(t)]===1&&a[sel(t+2)]===0)}}
      else if(m>3){for(let t=0;t<m-3;t++)a[ys(t)]=+(t<k-first)}
      let bad=[];for(let i=0;i<clauses.length;i++)if(!clauses[i].some(l=>Boolean(a[Math.abs(l)])===(l>0)))bad.push(i);
      ok(bad.length===1&&bad[0]===k,"minimal UNSAT witness");checks++
   }
   if(total<=18){let sat=0;for(let a=0;a<2**total;a++)if(clauses.every(c=>c.some(l=>Boolean((a>>(Math.abs(l)-1))&1)===(l>0))))sat++;ok(sat===0,"UNSAT exhaustive")}
   return checks
 }
 let splitChecks=0,minimalChecks=0,shiftChecks=0;
 for(let t=0;t<160;t++){
   let u=4+rand(3),m=1+rand(7),S=[];
   for(let i=0;i<m;i++){let z=new Set(),k=1+rand(4);while(z.size<k)z.add(rand(u));S.push([...z])}
   let [A,v]=split4(S,u);ok(A.every(a=>a.length<=3),"width3");ok(coverCount(S,u)===coverCount(A,v),"split exact count");splitChecks++;
   minimalChecks+=minimal(A,v);
   const one=Array(u).fill(0),p=new Set([one.join(",")]),q=new Set([one.join(",")]),shift=Array(u).fill(0);
   function multiply(P,s,ds){let out=new Set();for(let k of P)for(let d of ds){let e=k.split(",").map(Number);for(let j of s)e[j]+=d;let z=e.join(",");out.has(z)?out.delete(z):out.add(z)}return out}
   let P=p,Q=q;for(let s of S){P=multiply(P,s,[0,1]);Q=multiply(Q,s,[1,2]);for(let j of s)shift[j]++}
   ok(P.size===Q.size,"shift support size");for(let k of P){let z=k.split(",").map((x,j)=>Number(x)+shift[j]).join(",");ok(Q.has(z),"shift term");shiftChecks++}
   let target=Array(u).fill(1);ok(+P.has(target.join(","))===(coverCount(S,u)&1),"coefficient parity");ok(+Q.has(target.map((x,j)=>x+shift[j]).join(","))===(coverCount(S,u)&1),"specialized shift parity")
 }
 return {seed:"0x20261205",splitChecks,minimalChecks,shiftChecks}
}
console.log(JSON.stringify(verifyWidthMinimal(),null,2));
