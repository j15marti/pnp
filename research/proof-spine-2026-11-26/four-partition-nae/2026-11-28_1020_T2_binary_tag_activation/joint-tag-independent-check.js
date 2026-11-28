function check(c){let I=c.input,R=c.joint,n=I.rows.length,events=0;
if(n%2||n!==4*I.q)throw Error("family size");
let D=[];for(let i=0;i<n;i+=2){let u=I.rows[i],v=I.rows[i+1];if(u.some(([j])=>j<i)||v.some(([j])=>j<i)||u.some(([j])=>j>=n)||v.some(([j])=>j>=n))throw Error("Hall prefix");let S=[];for(let [j,x] of u.filter(([j])=>j===i||j===i+1))for(let [k,y] of v.filter(([k])=>k===i||k===i+1)){events++;if(j!==k)S.push(BigInt("0x"+x)^BigInt("0x"+y))}if(!S.length)throw Error("no matching");D.push(S)}
let B=[],trace=[];let red=x=>{for(let [k,p] of B){events++;if(x&k)x^=p}return x};
for(let row of R.records){if(row.basisBefore!==B.length||new Set(row.ids).size!==row.ids.length||row.ids.some(i=>!D[i])||row.ids.length<1||row.ids.length>2)throw Error("owner map");let S=[0n];for(let i of row.ids)S=[...new Set(S.flatMap(x=>D[i].map(y=>red(x^y))))];let p=BigInt("0x"+row.p);if(!p||red(p)!==p)throw Error("dependent period");let S2=S.map(x=>x^p);if(S2.some(y=>{events++;return !S.includes(y)}))throw Error("invalid period");B.push([1n<<BigInt(p.toString(2).length-1),p]);trace.push({ids:row.ids,rank:B.length,support:S.length})}
let offset=0n;for(let A of D){let u=red(A[0]);if(A.some(x=>red(x)!==u))throw Error("not singleton");offset^=u}
let t=red(BigInt("0x"+I.target)),yes=t===offset;if(yes!== (R.status==="SAT"))throw Error("status");if(yes){let seen=new Set(),v=0n;if(R.witness.length!==n)throw Error("length");for(let i=0;i<n;i++){let [j,x]=R.witness[i];if(seen.has(j)||!I.rows[i].some(y=>y[0]===j&&y[1]===x))throw Error("witness");seen.add(j);v^=BigInt("0x"+x)}if(v!==BigInt("0x"+I.target))throw Error("consumer tags")}
return{rank:B.length,events,status:R.status,trace}}
module.exports=check;
