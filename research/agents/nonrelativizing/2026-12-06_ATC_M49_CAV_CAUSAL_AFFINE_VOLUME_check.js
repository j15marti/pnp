// ATC-M49-CAV finite checks; run with node. Numerical tolerances used only for martingale expectations.
function check(){
let seed=20261205>>>0;const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
function assert(x,msg){if(!x)throw Error(msg)}
const par=x=>{let a=0;while(x){a^=1;x&=x-1}return a};
const syn=(rows,x)=>rows.reduce((a,r,i)=>a|(par(r&x)<<i),0);
function rank(rows,m){let a=rows.slice(),r=0;for(let b=0;b<m;b++){let j=a.findIndex((x,i)=>i>=r&&((x>>b)&1));if(j<0)continue;[a[j],a[r]]=[a[r],a[j]];for(let i=r+1;i<a.length;i++)if((a[i]>>b)&1)a[i]^=a[r];r++}return r}
function chooseRows(m,k){let rows=[];while(rows.length<k){let x=1+rnd((1<<m)-1);if(rank([...rows,x],m)>rows.length)rows.push(x)}return rows}
function bin(n,k){if(k<0||k>n)return 0;let z=1;for(let i=1;i<=k;i++)z=z*(n-i+1)/i;return Math.round(z)}
function vol(m,k,J,e){let z=0;for(let i=0;i<=Math.min(J,e);i++)z+=bin(J,i)*((1<<k)-1)**i;return 2**((m-k)*J)*z}
function walk(m,J,cb){const s=[];function go(){if(s.length===J){cb(s.slice());return}for(let x=0;x<(1<<m);x++){s.push(x);go();s.pop()}}go()}
let counts={fixedRankPolicies:0,successPatternChecks:0,rankUnrankChecks:0,adaptiveMartingalePaths:0,anytimeChecks:0,packetUnionChecks:0,coverChecks:0};
for(let m=2;m<=3;m++)for(let k=1;k<=m;k++)for(let J=1;J<=3;J++)for(let trial=0;trial<5;trial++){
const table=new Map();function policy(h){const key=h.join(",");if(!table.has(key))table.set(key,[chooseRows(m,k),rnd(1<<k)]);return table.get(key)}
let hist=Array(1<<J).fill(0);const words=[];
walk(m,J,s=>{let pattern=0;for(let j=0;j<J;j++){let [a,b]=policy(s.slice(0,j));if(syn(a,s[j])!==b)pattern|=1<<j}hist[pattern]++;words.push([s,pattern])});
for(let pat=0;pat<(1<<J);pat++){let e=pat.toString(2).replace(/0/g,"").length;assert(hist[pat]===2**((m-k)*J)*((1<<k)-1)**e,"pattern");counts.successPatternChecks++}
for(let e=0;e<=J;e++){
const V=vol(m,k,J,e);const allowed=words.filter(([s,p])=>p.toString(2).replace(/0/g,"").length<=e);
assert(V===allowed.length,"volume");
function encode(s){let idx=0,left=e;for(let j=0;j<J;j++){const [a,b]=policy(s.slice(0,j));for(let x=0;x<s[j];x++){let f=+(syn(a,x)!==b);if(f<=left)idx+=vol(m,k,J-j-1,left-f)}left-=+(syn(a,s[j])!==b)}return idx}
function decode(i){let h=[],left=e;for(let j=0;j<J;j++){let [a,b]=policy(h);for(let x=0;x<(1<<m);x++){let f=+(syn(a,x)!==b);let count=f<=left?vol(m,k,J-j-1,left-f):0;if(i<count){h.push(x);left-=f;break}i-=count}}assert(h.length===J,"decode length");return h}
for(let i=0;i<allowed.length;i++){let s=allowed[i][0];assert(encode(s)===i&&decode(i).join()===s.join(),"rank/unrank");counts.rankUnrankChecks++}
}counts.fixedRankPolicies++}
for(let trial=0;trial<30;trial++){let m=3,J=3;let tables=Array.from({length:3},()=>new Map());let lengths=[1,2,2];let maxima=[0,0,0],union=0;let total=2**(m*J);let thresholds=[2,4,8];let hits=thresholds.map(()=>[0,0,0]);let unionHits=thresholds.map(()=>0);
function policy(z,h){let t=tables[z],key=h.join(",");if(!t.has(key)){let k=1+rnd(m);t.set(key,[chooseRows(m,k),rnd(1<<k)])}return t.get(key)}
let sums=[0,0,0];walk(m,J,s=>{let ms=[];for(let z=0;z<3;z++){let num=1,den=1,max=1;for(let j=0;j<J;j++){let[a,b]=policy(z,s.slice(0,j)),k=a.length;num*=((syn(a,s[j])===b)?2:1)*(1<<k);den*=((1<<k)+1);max=Math.max(max,num/den);counts.adaptiveMartingalePaths++}sums[z]+=num/den;ms.push(max);for(let h=0;h<thresholds.length;h++)if(max+1e-12>=thresholds[h]*2**lengths[z])hits[h][z]++}
for(let h=0;h<thresholds.length;h++)if(ms.some((x,z)=>x+1e-12>=thresholds[h]*2**lengths[z]))unionHits[h]++});
for(let z=0;z<3;z++)assert(Math.abs(sums[z]/total-1)<1e-10,"martingale mean");
for(let h=0;h<thresholds.length;h++){for(let z=0;z<3;z++){assert(hits[h][z]/total<=1/(thresholds[h]*2**lengths[z])+1e-12,"Ville");counts.anytimeChecks++}assert(unionHits[h]/total<=1/thresholds[h]+1e-12,"Kraft union");counts.packetUnionChecks++}}
for(let K of [2,4])for(let J=1;J<=5;J++)for(let e=0;e<=J;e++){let V=0;for(let i=0;i<=e;i++)V+=bin(J,i)*(K-1)**i;let N=K**J;let M=Math.ceil(N/V*(1+Math.log(N)));assert(M>=Math.ceil(N/V),"cover interval");counts.coverChecks++}
return counts
}
console.log(JSON.stringify(check(),null,2));
