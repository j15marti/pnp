function run(){
let stats={products:0,entries:0,scanTests:0};
function cyclic(q){let F=[],b=[1,3,0,2];for(let i=0;i<q;i++)for(let j=0;j<4;j++){let s=j<2?1:-1;F.push([s*(i+1),s*(q+(i+j)%q+1),s*(2*q+(i+b[j])%q+1)])}return F}
function count(F,n){
let factors=F.map(c=>{let v=c.map(Math.abs).sort((a,b)=>a-b);let t=Array.from({length:8},(_,x)=>BigInt(c.some(l=>((x>>v.indexOf(Math.abs(l)))&1)===Number(l>0))));return {v,t}});
let alive=new Set(Array.from({length:n},(_,i)=>i+1)),width=0,peakEntries=factors.length*8;
while(alive.size){let v=null,bag=null;
for(let x of alive){let fs=factors.filter(f=>{stats.scanTests++;return f.v.includes(x)});let u=[...new Set(fs.flatMap(f=>f.v))];if(v===null||u.length<bag.length){v=x;bag=u}}
let fs=factors.filter(f=>f.v.includes(v));factors=factors.filter(f=>!f.v.includes(v));let u=bag.filter(x=>x!==v).sort((a,b)=>a-b);width=Math.max(width,u.length);if(u.length>15)return {width,unknown:true};
let t=Array(2**u.length).fill(0n);
let maps=fs.map(f=>f.v.map(x=>x===v?-1:u.indexOf(x)));
for(let a=0;a<t.length;a++)for(let b=0;b<2;b++){let prod=1n;for(let i=0;i<fs.length;i++){let k=0;for(let j=0;j<maps[i].length;j++){let x=maps[i][j];k|=(x<0?b:(a>>x)&1)<<j}prod*=fs[i].t[k];stats.products++}t[a]+=prod}
stats.entries+=t.length;peakEntries=Math.max(peakEntries,factors.reduce((s,f)=>s+f.t.length,0)+t.length+fs.reduce((s,f)=>s+f.t.length,0));factors.push({v:u,t});alive.delete(v)}
return {count:factors.reduce((s,f)=>s*f.t[0],1n).toString(),width,peakEntries}}
let rows=[];for(let q of [5,8,16,32,64]){let F=cyclic(q),n=3*q,C=count(F,n);if(C.unknown)throw Error('cap');if(BigInt(C.count)<2n**BigInt(q))throw Error('lower');if(q===5){let brute=0;for(let a=0;a<2**n;a++)if(F.every(c=>c.some(l=>((a>>(Math.abs(l)-1))&1)===Number(l>0))))brute++;if(BigInt(C.count)!==BigInt(brute))throw Error('brute')}rows.push({q,n,...C})}return {rows,stats}}
if(typeof module!=='undefined')module.exports=run;
if(typeof require!=='undefined'&&require.main===module)console.log(JSON.stringify(run(),null,2));
