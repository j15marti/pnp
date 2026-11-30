function run(){
const assert=(v,m)=>{if(!v)throw Error(m)};
const bits=(v,k)=>Array.from({length:k},(_,i)=>(v>>i)&1);
const groups=n=>[[0,1,3],[2,4,7],[5,6,8],...Array.from({length:n/3-3},(_,j)=>[9+3*j,10+3*j,11+3*j])];
const F=n=>[...Array.from({length:n},(_,i)=>[i+1,-((i+1)%n+1),-((i+2)%n+1)]),...groups(n).map(g=>g.map(i=>i+1))];
let ledger={transitions:0,additions:0,operandBitBudget:0,maxCountBits:0,peakTableEntries:0,bruteAssignments:0,bruteLiteralReads:0,rankXors:0};
const length=x=>x.toString(2).length;
const add=(map,key,v)=>{let a=map.get(key)||0n;ledger.additions++;ledger.operandBitBudget+=Math.max(length(a),length(v))+1;let b=a+v;ledger.maxCountBits=Math.max(ledger.maxCountBits,length(b));map.set(key,b);ledger.peakTableEntries=Math.max(ledger.peakTableEntries,map.size)};
const bad=(a,b,c)=>+(a===0&&b===1&&c===1);
function dp(n,guard,h=1){
 let M=new Map();
 for(let j=0;j<512;j++){let x=bits(j,9);if(guard.some(([i,v])=>x[i]!==v))continue;let e=groups(9).reduce((z,g)=>z+ +g.every(i=>x[i]===0),0);for(let i=0;i<7;i++)e+=bad(x[i],x[i+1],x[i+2]);if(e<=h)add(M,((x[0]+2*x[1])*4+x[7]+2*x[8])*(h+1)+e,1n)}
 for(let pos=9;pos<n;pos+=3){let U=new Map();for(const [key,w] of M){let e=key%(h+1),p=(key-e)/(h+1),f=p>>2,a=p&1,b=(p>>1)&1;for(let j=0;j<8;j++){ledger.transitions++;let [c,d,g]=bits(j,3),z=e+bad(a,b,c)+bad(b,c,d)+bad(c,d,g)+ +(j===0);if(z<=h)add(U,(f*4+d+2*g)*(h+1)+z,w)}}M=U}
 let out=new Map();for(const [key,w] of M){let e=key%(h+1),p=(key-e)/(h+1),f=p>>2,a=p&1,b=(p>>1)&1,z=e+bad(a,b,f&1)+bad(b,f&1,f>>1);if(z<=h)add(out,z,w)}return Array.from({length:h+1},(_,i)=>out.get(i)||0n)
}
function brute(n,guards){
 const C=F(n),out=guards.map(()=>[0n,0n]);let min=n+1;for(let j=0;j<2**n;j++){let x=bits(j,n),e=0;ledger.bruteAssignments++;for(const c of C){let sat=0;for(const l of c){ledger.bruteLiteralReads++;sat|=x[Math.abs(l)-1]^(l<0?1:0)}e+=1-sat}if(e===0&&j!==2**n-1)min=Math.min(min,x.filter(v=>v===0).length);if(e<=1)guards.forEach((g,k)=>{if(g.every(([i,v])=>x[i]===v))out[k][e]++})}return {out,min}
}
function rank(n,C){let basis=new Map();for(const c of C){let a=c.reduce((z,l)=>z^(1n<<BigInt(Math.abs(l)-1)),0n);while(a){let k=a.toString(2).length-1;if(!basis.has(k)){basis.set(k,a);break}a^=basis.get(k);ledger.rankXors++}}return basis.size}
let guards=[[],[[0,1],[1,1],[2,1]],[[0,1],[1,1],[2,0]]];
let rows=[];
for(const n of [9,12,15,18,24,48,96,192,384,768,1536,3072]){
 const C=F(n),deg=Array.from({length:n},()=>[0,0]),seen=new Set();for(const c of C){assert(new Set(c.map(Math.abs)).size===3,"proper");let k=c.slice().sort((a,b)=>a-b).join(",");assert(!seen.has(k),"unique");seen.add(k);for(const l of c)deg[Math.abs(l)-1][+(l<0)]++}assert(deg.every(x=>x[0]===2&&x[1]===2),"balance");
 assert(rank(n,C)===n,"rank");
 let out=guards.map(g=>dp(n,g));assert(out[1][0]===1n&&out[2][0]===0n&&out[2][1]>0n,"guard pair");
 assert(out[0][0]>=1n+(2n**BigInt(n/3-3)),"many");
 let min=null;if(n<=18){const b=brute(n,guards);assert(JSON.stringify(b.out.map(v=>v.map(String)))===JSON.stringify(out.map(v=>v.map(String))),"DP vs brute");min=b.min;assert(min>=Math.ceil(n/2),"distance")}
 let dimacs=`p cnf ${n} ${C.length}\n`+C.map(c=>c.join(" ")+" 0\n").join("");
 rows.push({n,m:C.length,N:dimacs.length*8,rank:n,minDistanceBrute:min,counts:out.map(v=>v.map(String))});
}
return {guards,rows,ledger}
}
console.log(JSON.stringify(run(),null,2));
