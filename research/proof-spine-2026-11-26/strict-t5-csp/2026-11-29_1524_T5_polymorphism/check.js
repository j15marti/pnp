function audit(){
const A=[0,1,2,3,4], C=(a,b,c)=>new Set([a,b,c]).size===3&&A.some(i=>[a,b,c].every(x=>[i,(i+1)%5,(i+2)%5].includes(x))), beats=(a,b)=>[1,3].includes((b-a+5)%5), R=(a,b,c)=>new Set([a,b,c]).size===3&&beats(a,b)!==beats(a,c);
const ok=(x,msg)=>{if(!x)throw Error(msg)};
function perms(xs){return xs.length?xs.flatMap(x=>perms(xs.filter(y=>x!==y)).map(p=>[x,...p])):[[]]}
let ct=0,rt=0,anchors=0,extensions={};for(let a of A)for(let b of A){let k=0;for(let c of A){ct+=+C(a,b,c);rt+=+R(a,b,c);k+=+C(a,b,c);ok(C(a,b,c)===(R(a,b,c)&&R(b,a,c)),"C/R")}ok((k>0)===(a!==b),"projection");extensions[`${a},${b}`]=k}
for(let p of perms(A))if(A.every(i=>C(p[i],p[(i+1)%5],p[(i+2)%5])))anchors++;
const P=perms([0,1,2]), tri=(a,b,c)=>P.find(p=>p[0]!==a&&p[1]!==b&&p[2]!==c);
let triChecks=0,orChecks=0,xorChecks=0;
for(let w=0;w<8;w++){let [a,b,c]=[0,1,2].map(i=>(w>>i)&1);ok(!!tri(a,b,c)===(w!==0&&w!==7),"NAE");triChecks++;let z=[0,1].find(z=>tri(a,b,z)&&tri(1-z,c,0));ok((z!==undefined)===(w!==0),"OR");orChecks++;for(let b0 of [0,1]){let accepts=true;for(let f=0;f<8;f++)if(((f^(f>>1)^(f>>2))&1)!==b0){let l=[0,1,2].map(i=>((w>>i)^(f>>i))&1);accepts&&=l.some(Boolean)}ok(accepts===(((a^b^c)===b0)),"XOR");xorChecks++}}
function compile(n,rows,bits=null){
let v=5,F=A.map(i=>[i,(i+1)%5,(i+2)%5]),values=bits?A.slice():null,src=[];
function fresh(val){let i=v++;if(values)values[i]=val;return i}
function edge(a,b){let z=values?A.find(c=>C(values[a],values[b],c)):null; if(values)ok(z!==undefined,"edge section");F.push([a,b,fresh(z)])}
function boolPair(bit){let a=fresh(bit),b=fresh(bit===null?null:1-bit);for(let t of [a,b])for(let q of [2,3,4])edge(t,q);edge(a,b);return [a,b]}
function nae(ls){let p=values?tri(...ls.map(i=>values[i])):[null,null,null];if(values)ok(!!p,"NAE section");let t=p.map(fresh);for(let a of t)for(let q of [3,4])edge(a,q);edge(t[0],t[1]);edge(t[1],t[2]);edge(t[0],t[2]);for(let j=0;j<3;j++)edge(t[j],ls[j])}
for(let i=0;i<n;i++)src.push(boolPair(values?bits[i]:null));
for(let [a,b,c,r] of rows)for(let f=0;f<8;f++)if(((f^(f>>1)^(f>>2))&1)!==r){
let l=[a,b,c].map((x,i)=>src[x][(f>>i)&1]),z=values?[0,1].find(z=>tri(values[l[0]],values[l[1]],z)&&tri(1-z,values[l[2]],0)):null;
if(values)ok(z!==undefined,"OR section");let [t,u]=boolPair(z);nae([l[0],l[1],t]);nae([u,l[2],0])}
return {obj:{format:"STRICT-C5-XOR-v1",v,F},values};
}
function decode(obj){
if(obj.format!=="STRICT-C5-XOR-v1")return null;
let {v,F}=obj, n=(124*(v-5)-156*(F.length-5))/24,m=(F.length-5-7*n)/124;if(!Number.isInteger(n)||!Number.isInteger(m)||n<0||m<0)return null;
let rows=[];for(let i=0;i<m;i++){let j=5+7*n+124*i;let ids=[F[j+16]?.[1],F[j+17]?.[1],F[j+29]?.[1]];let p=ids.map(x=>[Math.floor((x-5)/9),(x-5)%9]);if(p.some(([x,s])=>!(x>=0&&x<n&&(s===0||s===1)))||new Set(p.map(x=>x[0])).size!==3)return null;rows.push([...p.map(x=>x[0]),1^p[0][1]^p[1][1]^p[2][1]])}
return JSON.stringify(compile(n,rows).obj)===JSON.stringify(obj)?{n,rows}:null;
}
function ge(n,rows){
let pivot=new Map(), scans=0;
for(let [a,b,c,r] of rows){let x=(1n<<BigInt(a))^(1n<<BigInt(b))^(1n<<BigInt(c)),y=r;
while(x){let j=x.toString(2).length-1;scans++;if(!pivot.has(j)){pivot.set(j,[x,y]);break}let [z,w]=pivot.get(j);x^=z;y^=w}
if(!x&&y)return {sat:false,scans}}
let bits=Array(n).fill(0);for(let [j,[x,y]] of [...pivot].sort((a,b)=>a[0]-b[0])){for(let i=0;i<j;i++)if((x>>BigInt(i))&1n)y^=bits[i];bits[j]=y}
return {sat:true,bits,scans}
}
let tests=[],witnessChecks=0,malformed=0,sourceChecks=0;
for(let n of [4,8,16,32,64,128,256]){
let rows=Array.from({length:n},(_,i)=>[i,(i+1)%n,(i+2)%n,0]);let planted=Array.from({length:n},(_,i)=>(i*7+Math.floor(i/3))%2);rows=rows.map(([a,b,c])=>[a,b,c,planted[a]^planted[b]^planted[c]]);
// Pair adds a duplicate or opposite copy of a source row; finite controls not random hard family.
for(let sat of [true,false]){let rr=[...rows,[...rows[0].slice(0,3),rows[0][3]^+!sat]],o=compile(n,rr).obj,d=decode(o);ok(!!d,"decode");let g=ge(d.n,d.rows);ok(g.sat===sat,"GE");if(n<=8){let found=false;for(let x=0;x<2**n;x++){sourceChecks++;if(rr.every(([a,b,c,r])=>(((x>>a)^(x>>b)^(x>>c))&1)===r))found=true}ok(found===sat,"brute source")}
if(sat){let z=compile(n,rr,g.bits);for(let t of z.obj.F){ok(C(...t.map(i=>z.values[i])),"source lift");ok(R(...t.map(i=>z.values[i]))&&R(z.values[t[1]],z.values[t[0]],z.values[t[2]]),"R lift");witnessChecks++}}
let bad=JSON.parse(JSON.stringify(o));bad.F[bad.F.length-1][2]=0;ok(decode(bad)===null,"malformed");malformed++;
tests.push({n,sat,Nbits:8*(JSON.stringify(o)+"\n").length,variables:o.v,constraints:o.F.length,gePivotProbes:g.scans})}}
return {ct,rt,anchors,extensions,triChecks,orChecks,xorChecks,witnessChecks,malformed,sourceChecks,tests};
}
console.log(JSON.stringify(audit(),null,2));
