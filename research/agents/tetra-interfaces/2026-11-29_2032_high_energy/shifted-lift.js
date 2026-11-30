// Min-plus shifted counting with cap K, two bins relative to local optimum.
function shifted(dimacs,K,cap=14,maximize=true,scalar=false,reverse=false){
const lines=dimacs.trim().split("\n"),[n,m]=lines.shift().split(" ").slice(2).map(Number),F=lines.map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));
if(!Number.isSafeInteger(K)||K<1||K>2**51)throw Error("cap range");
const occ=Array.from({length:n+1},()=>new Set()),fac=new Map(),alive=new Uint8Array(n+1).fill(1),buckets=Array.from({length:cap+1},()=>new Set()),width=new Int32Array(n+1).fill(-1);
let next=0,reads=0,ops=0,score=0,inc=0,live=0,peak=0,generated=0,drop=0,constant=[0,1,0],eliminated=0,maxWidth=0,support=0;
const pm=(a,b)=>a===0||b===0?0:a>Math.floor(K/b)?K:Math.min(K,a*b);
function mul(A,B){ops+=6;return [A[0]+B[0],pm(A[1],B[1]),Math.min(K,pm(A[1],B[2])+pm(A[2],B[1]))]}
function sum(A,B){ops+=5;if(A===null)return B;let l=Math.min(A[0],B[0]),p=0,q=0;for(let X of [A,B]){let d=X[0]-l;if(d===0){p=Math.min(K,p+X[1]);q=Math.min(K,q+X[2])}else if(d===1)q=Math.min(K,q+X[1])}return [l,p,q]}
function add(s,t){
for(let p=s.length-1;p>=0;p--){let bit=1<<p,eq=true;for(let i=0;i<(1<<s.length);i++)if(!(i&bit)){support++;for(let j=0;j<3;j++)if(t[3*i+j]!==t[3*(i|bit)+j]){eq=false;break}if(!eq)break}
if(eq){let nt=new Float64Array(t.length/2);for(let j=0;j<nt.length/3;j++){let i=(j&(bit-1))|((j&~(bit-1))<<1);for(let a=0;a<3;a++)nt[3*j+a]=t[3*i+a]}s=s.filter((_,j)=>j!==p);t=nt;drop++}}
if(!s.length){constant=mul(constant,Array.from(t));return}
let id=next++;fac.set(id,{s,t});live+=t.length;peak=Math.max(peak,live);for(let v of s)occ[v].add(id);
}
function remove(id){let f=fac.get(id);for(let v of f.s)occ[v].delete(id);live-=f.t.length;fac.delete(id)}
for(let c of F){let s=c.map(Math.abs).sort((a,b)=>a-b),t=new Float64Array(3*(1<<s.length));for(let j=0;j<t.length/3;j++){let sat=+c.some(l=>Boolean(j&(1<<s.indexOf(Math.abs(l))))===(l>0));t[3*j]=maximize?sat:1-sat;t[3*j+1]=1}add(s,t)}
function scope(v){score++;let S=new Set();for(let id of occ[v])for(let u of fac.get(id).s){inc++;if(u!==v)S.add(u)}return [...S].sort((a,b)=>a-b)}
function refresh(v){if(!alive[v])return;if(width[v]>=0&&width[v]<=cap)buckets[width[v]].delete(v);width[v]=scope(v).length;if(width[v]<=cap)buckets[width[v]].add(v)}
for(let v=1;v<=n;v++)refresh(v);
let history=[],y=scalar?new Uint8Array(n+1):null;
while(eliminated<n){let k=buckets.findIndex(b=>b.size);if(k<0)break;let v=buckets[k].values().next().value;if(reverse)for(let u of buckets[k])v=u;
let s=scope(v),ids=[...occ[v]],fs=ids.map(id=>fac.get(id)),u=[v,...s],maps=fs.map(f=>f.s.map(z=>u.indexOf(z))),t=new Float64Array(3*(1<<k));if(s.length!==k)throw Error("stale");let pick=new Uint8Array(1<<k);
for(let j=0;j<t.length/3;j++){let acc=null;for(let b=0;b<2;b++){let a=2*j+b,p=[0,1,0];if(scalar){y[v]=b;for(let z=0;z<k;z++)y[s[z]]=(j>>z)&1}
for(let z=0;z<fs.length;z++){let idx=0;if(scalar){let power=1;for(let w of fs[z].s){idx+=power*y[w];power*=2}}else for(let w=0;w<maps[z].length;w++)idx|=((a>>maps[z][w])&1)<<w;
let f=fs[z].t;p=mul(p,[f[3*idx],f[3*idx+1],f[3*idx+2]]);reads++}
if(acc===null||p[0]<acc[0])pick[j]=b;acc=sum(acc,p)}t.set(acc,3*j)}history.push({v,s,pick});
maxWidth=Math.max(maxWidth,k);generated+=t.length;buckets[k].delete(v);alive[v]=0;for(let id of ids)remove(id);add(s,t);for(let z of s)refresh(z);eliminated++;
}
let witness=null,witnessEnergy=null;if(eliminated===n){let x=new Uint8Array(n+1);for(let i=history.length-1;i>=0;i--){let {v,s,pick}=history[i],j=0;for(let p=0;p<s.length;p++)j|=x[s[p]]<<p;x[v]=pick[j]}witness=Array.from(x.slice(1)).join('');witnessEnergy=F.reduce((e,c)=>e+ +!c.some(l=>x[Math.abs(l)]^+(l<0)),0);if(witnessEnergy!==(maximize?m-constant[0]:constant[0]))throw Error('lift')}
return {witness,witnessEnergy,n,m,K,cap,eliminated,maxWidth,result:eliminated===n?[maximize?m-constant[0]:constant[0],constant[1],constant[2]]:null,reads,ops,score,inc,peakLiveCoefficients:peak,generated,drop,support};
}
if(typeof module!=="undefined")module.exports=shifted;
