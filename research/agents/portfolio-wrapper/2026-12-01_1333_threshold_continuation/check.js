// Run: node check.js benchmarks.json
const assert=(p,msg="mismatch")=>{if(!p)throw Error(msg)};
let seed=0x43474c32;const R=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n};
const bit=(x,j)=>(x>>j)&1;
function qeval(q,fn,x=0,i=0){if(i===q.length)return +!!fn(x);let a=qeval(q,fn,x,i+1),b=qeval(q,fn,x|(1<<i),i+1);return q[i]==="E"?a|b:a&b}
function satClause(c,x){return c.some(l=>bit(x,Math.abs(l)-1)===(l>0?1:0))}
function cutoff(m,truth){if(!truth(0))return -1;let lo=0,hi=m+1;while(hi-lo>1){let t=(lo+hi)>>1;if(truth(t))lo=t;else hi=t}return lo}
function cert(m,c,truth){return !!(Number.isInteger(c)&&c>=-1&&c<=m&&(c<0||truth(c))&&(c===m||!truth(c+1)))}
class Tree{
 constructor(q,cs,g,op,m){this.q=q;this.cs=cs;this.g=g.slice();this.op=op;this.m=m;this.K=cs.length;this.a=Array(2*this.K);for(let x=0;x<this.K;x++)this.a[this.K+this.rev(x)]=this.leaf(x);for(let i=this.K-1;i;i--)this.pull(i)}
 rev(x){let r=0;for(let j=0;j<this.q.length;j++)r=(r<<1)|bit(x,j);return r}
 leaf(x){return this.op==="AND"?(this.g[x]?this.cs[x]:-1):(this.g[x]?this.m:this.cs[x])}
 pull(i){let depth=Math.floor(Math.log2(i));this.a[i]=this.q[depth]==="E"?Math.max(this.a[2*i],this.a[2*i+1]):Math.min(this.a[2*i],this.a[2*i+1])}
 flip(x){this.g[x]^=1;let i=this.K+this.rev(x);this.a[i]=this.leaf(x);for(i>>=1;i;i>>=1)this.pull(i)}
 answer(t){return +(this.a[1]>=t)}
}
function dpll(cs,ass=[]){let calls=0;function rec(a){calls++;for(;;){let change=false;for(const c of cs){let u=0,last=0,ok=false;for(const l of c){let v=a.get(Math.abs(l));if(v===undefined){u++;last=l}else if(v===(l>0)){ok=true;break}}if(ok)continue;if(!u)return false;if(u===1){a.set(Math.abs(last),last>0);change=true}}if(!change)break}let pick=0;for(const c of cs){if(c.some(l=>a.get(Math.abs(l))===(l>0)))continue;pick=c.find(l=>!a.has(Math.abs(l)));if(pick)break}if(!pick)return true;for(const v of [true,false]){let b=new Map(a);b.set(Math.abs(pick),v);if(rec(b))return true}return false}return [rec(new Map(ass)),calls]}
function run(corpus){let result={games:0,fiberChecks:0,certificateCandidates:0,streamChecks:0,changedAnswers:0,adaptiveGames:0,adaptiveClaims:0,benchmark:[]};
 for(let g=0;g<300;g++){let d=1+R(4),v=1+R(4),K=1<<d,m=1+R(7),q=Array.from({length:d},()=>R(2)?"A":"E"),r=Array.from({length:v},()=>R(2)?"E":"A"),op=R(2)?"AND":"OR";
 const clause=()=>Array.from({length:1+R(3)},()=> (R(2)?1:-1)*(1+R(d+v)));
 let base=Array.from({length:R(4)},clause),bank=Array.from({length:m},clause);
 const f=(x,t)=>qeval(r,z=>[...base,...bank.slice(0,t)].every(c=>satClause(c,x|(z<<d))));
 let cs=Array.from({length:K},(_,x)=>cutoff(m,t=>f(x,t)));
 for(let x=0;x<K;x++){for(let t=0;t<=m;t++){assert(f(x,t)===(+(t<=cs[x])),"fiber");result.fiberChecks++}for(let c=-1;c<=m;c++){assert(cert(m,c,t=>f(x,t))===(c===cs[x]),"cert");result.certificateCandidates++}}
 let guard=Array.from({length:K},()=>R(2)),tree=new Tree(q,cs,guard,op,m),last=null,t=0;
 for(let j=0;j<40;j++){if(R(2)){let x=R(K);guard[x]^=1;tree.flip(x)}t=(t+1+R(m+1)+(last??0))%(m+1);let direct=qeval(q,x=>op==="AND"?(guard[x]&&f(x,t)):(guard[x]||f(x,t)));assert(tree.answer(t)===direct,"tree");if(last!==null&&last!==direct)result.changedAnswers++;last=direct;result.streamChecks++}
 result.games++;
 }
 for(let i=0;i<64;i++){let m=2,cs=[i%4-1,(i>>2)%4-1],q=[i&16?"E":"A"],op=i&32?"OR":"AND";
 const play=(c)=>{let tr=new Tree(q,c,[1,0],op,m),t=i%3,a=tr.answer(t);tr.flip(a);let b=tr.answer((t+a+1)%3);return a*2+b};
 const target=play(cs);let good=0;for(let a=-1;a<=m;a++)for(let b=-1;b<=m;b++){let c=[a,b],ok=play(c)===target&&c.every((x,j)=>cert(m,x,t=>+(t<=cs[j])));if(ok)good++;assert(ok===(a===cs[0]&&b===cs[1]),"adaptive");result.adaptiveClaims++}assert(good===1);result.adaptiveGames++}
 const testBank=(name,cs,d,encodedBits=null,fnv=null)=>{let m=cs.length,csums=[],checks=0,calls=0;for(let x=0;x<(1<<d);x++){let ass=Array.from({length:d},(_,j)=>[j+1,!!bit(x,j)]);const truth=t=>{let [a,c]=dpll(cs.slice(0,t),ass);calls+=c;return a};let c=cutoff(m,truth);csums.push(c);for(let t=0;t<=m;t++){assert(truth(t)===(t<=c),"benchmark");checks++}}result.benchmark.push({name,encodedBits,fnv,m,cutoffs:csums,checks,calls})};
 for(const n of [4,6,8,12,24,48,96]){let cs=[];for(let i=0;i<n;i++){let a=i+1,b=(i+1)%n+1,c=(i+2)%n+1;cs.push([a,b,c],[-a,-b],[-a,-c],[-b,-c])}testBank("cyclic-exact-one-"+n,cs,2);let full=result.benchmark.at(-1).cutoffs.filter(c=>c===cs.length).length;assert(full===(n%3===0?3:0),"recurrence")}
 if(corpus){let item=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");assert(item);let raw=item.dimacs,fnv=2166136261;for(let i=0;i<raw.length;i++)fnv=Math.imul(fnv^raw.charCodeAt(i),16777619)>>>0;let hash=fnv.toString(16).padStart(8,"0");assert(hash===item.checksum_fnv1a32&&raw.length*8===item.encoded_bits_ascii,"checksum");let cs=raw.trim().split(/\n/).filter(l=>!l.startsWith("p")&&!l.startsWith("c")).map(l=>l.trim().split(/\s+/).map(Number).slice(0,-1));testBank(item.id,cs,3,raw.length*8,hash);assert(result.benchmark.at(-1).cutoffs.every(c=>c<cs.length),"unsat")}
 return result}
if(typeof module!=="undefined"&&require.main===module){const fs=require("fs");console.log(JSON.stringify(run(process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],"utf8")):null),null,2))}
