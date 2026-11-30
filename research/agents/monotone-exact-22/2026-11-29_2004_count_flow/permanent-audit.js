function audit(){
const chk=(x,m)=>{if(!x)throw Error(m)};
let rows=[];
for(let h of [1,3]){let v=2*h,ed=[];for(let i=0;i<h;i++)for(let j=0;j<3;j++)ed.push([i,h+(i+j)%h]);let b=ed.length,inc=Array.from({length:v},()=>[]);ed.forEach(([i,j],e)=>{inc[i].push(e);inc[j].push(e)});let pm=0n,coeff=Array(v+1).fill(0n);
for(let mask=0;mask<2**b;mask++){let deg=inc.map(a=>a.reduce((s,i)=>s+((mask>>i)&1),0));if(deg.every(d=>d===1))pm++;if(deg.every(d=>d===0||d===2))coeff[deg.filter(d=>d===2).length]++}
let P=5n**BigInt(b),B=3n*P,U=(P+1n)/2n,V=(P-1n)/2n,states=Array(v).fill(0),Z=0n,words=0;
function walk(i){if(i===v){let prod=1n;for(let e=0;e<b;e++){let [a,c]=ed[e];prod*=((states[a]>>inc[a].indexOf(e)&1)===(states[c]>>inc[c].indexOf(e)&1))?U:V;}Z+=prod;words++;return;}for(let k=1;k<=6;k++){states[i]=k;walk(i+1)}}walk(0);
let num=Z*4n**BigInt(v)*B**BigInt(v),den=2n**BigInt(b)*P**BigInt(b)*3n**BigInt(v);chk(num%den===0n,"integrality");let q=num/den;let expected=coeff.reduce((s,x,i)=>s+x*(-1n)**BigInt(i)*B**BigInt(v-i),0n);chk(q===expected&&q%B===pm,"reduction");
rows.push({h,v,b,n:b*(3*b+1),perfectMatchings:String(pm),weightedZ:String(Z),q:String(q),B:String(B),words,subgraphs:2**b})}
return rows;
}
console.log(JSON.stringify(audit(),null,2));
