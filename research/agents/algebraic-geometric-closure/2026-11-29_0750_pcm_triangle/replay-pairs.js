function sha256(s){
 const k=[],h=[]; for(let p=2;k.length<64;p++){let ok=true;for(let j=2;j*j<=p;j++)if(p%j===0){ok=false;break}if(ok){if(h.length<8)h.push((Math.sqrt(p)%1*4294967296)>>>0);k.push((Math.cbrt(p)%1*4294967296)>>>0)}}
 const r=(x,n)=>(x>>>n)|(x<<(32-n)); const len=s.length; const total=Math.ceil((len+9)/64)*64;
 const byte=i=>i<len?s.charCodeAt(i):i===len?128:i>=total-8?Math.floor(len*8/2**((total-1-i)*8))&255:0;
 for(let o=0;o<total;o+=64){let w=[];for(let i=0;i<16;i++){let j=o+4*i;w[i]=(byte(j)<<24)|(byte(j+1)<<16)|(byte(j+2)<<8)|byte(j+3)}for(let i=16;i<64;i++){let a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(r(a,7)^r(a,18)^(a>>>3))+w[i-7]+(r(b,17)^r(b,19)^(b>>>10)))|0}let [a,b,c,d,e,f,g,z]=h;for(let i=0;i<64;i++){let t=(z+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+k[i]+w[i])|0;let u=((r(a,2)^r(a,13)^r(a,22))+((a&b)^(a&c)^(b&c)))|0;z=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0} [a,b,c,d,e,f,g,z].forEach((v,i)=>h[i]=(h[i]+v)|0)}
 return h.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");
}

function compile(instance){
 const lines=instance.dimacs.trimEnd().split("\n");lines.shift();let next=instance.nvars;const F=[];
 for(const line of lines){const a=line.split(/\s+/).map(Number);a.pop();if(!a.length){let v=++next;F.push([v,v,v],[-v,-v,-v])}else if(a.length<=3){while(a.length<3)a.push(a[a.length-1]);F.push(a)}else{let prev=++next;F.push([a[0],a[1],prev]);for(let j=2;j<a.length-2;j++){let t=++next;F.push([-prev,a[j],t]);prev=t}F.push([-prev,a[a.length-2],a[a.length-1]])}}
 const types=[],used=[],edges=[],groups=new Map();
 const V=t=>{types.push(t);used.push(0);return types.length-1},P=v=>4*v+used[v]++,E=(a,b,s=0)=>edges.push([a,b,s]);
 const wire=(a,b,s)=>{const v=Array.from({length:5},()=>V("E"));for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(i!==0||j!==1)E(P(v[i]),P(v[j]));E(a,P(v[0]),s);E(b,P(v[1]),0)};
 const occ=(id,s,p)=>{if(!groups.has(id))groups.set(id,[]);groups.get(id).push([p,s])};
 F.forEach(([a,b,c],i)=>{const L=x=>["x"+Math.abs(x),Number(x<0)],z="z"+i,T=[[L(a),L(b),[z,0]],[[z,1],L(c),["f",0]]];for(let j=0;j<2;j++)for(let k=0;k<2;k++){let v=V("B");for(const [id,s] of T[j])occ(id,s,P(v));occ("w"+i+"_"+j,0,P(v))}});
 for(const O of groups.values()){if(O.length===2){wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue}const a=Array.from({length:(O.length-2)/2},()=>V("E"));for(let i=1;i<a.length;i++)wire(P(a[i-1]),P(a[i]),0);let k=0;for(const v of a)while(used[v]<4){const [p,s]=O[k++];wire(P(v),p,s)}if(k!==O.length)throw Error("fanout")}
 return {format:"STRICT-EB4-v1",types,edges};
}

function add(H,m,c){let v=(H.get(m)||0)+c;if(v)H.set(m,v);else H.delete(m)}

function normalize(G){
 const n=4*G.types.length,p=Array.from({length:n},(_,i)=>i),sg=new Uint8Array(n),sz=new Int32Array(n).fill(1);
 function find(i){let s=0;while(p[i]!==i){s^=sg[i];i=p[i]}return [i,s]}
 function join(i,j,s){let [a,u]=find(i),[b,v]=find(j);if(a===b){if((u^v)!==s)throw Error("parity contradiction");return}if(sz[a]<sz[b])[a,b]=[b,a];p[b]=a;sg[b]=u^v^s;sz[a]+=sz[b]}
 for(const [a,b,s] of G.edges)join(a,b,s);
 G.types.forEach((t,i)=>{if(t==="E")for(let j=1;j<4;j++)join(4*i,4*i+j,0)});
 const roots=new Map(),rows=[];G.types.forEach((t,i)=>{if(t==="B"){let row=[];for(let j=0;j<4;j++){let [r,s]=find(4*i+j);if(!roots.has(r))roots.set(r,roots.size);row.push([1n<<BigInt(roots.get(r)),s])}rows.push(row)}});
 const basis=new Map();let reductions=0;
 for(const row of rows){let m=0n,s=0;for(const [a,b] of row){m^=a;s^=b}while(m){let v=m.toString(2).length-1;if(!basis.has(v)){basis.set(v,[m,s]);break}let [a,b]=basis.get(v);m^=a;s^=b;reductions++}if(!m&&s)throw Error("balance parity contradiction")}
 const forms=[];for(let i=0;i<roots.size;i++){let m=1n<<BigInt(i),s=0;if(basis.has(i)){let [b,t]=basis.get(i);m=0n;s=t;for(let j=0;j<i;j++)if((b>>BigInt(j))&1n){m^=forms[j][0];s^=forms[j][1]}}forms.push([m,s])}
 const H=new Map();let checks=0;
 for(const row of rows){let Q=row.map(([m,s])=>{let [a,b]=forms[m.toString(2).length-1];return [a,s^b]});let m=0n,s=0;for(let [a,b] of Q){m^=a;s^=b}if(m||s)throw Error("projection");checks++;add(H,0n,4);for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)add(H,Q[i][0]^Q[j][0],Q[i][1]===Q[j][1]?2:-2)}
 return {H,free:Array.from({length:roots.size},(_,i)=>i).filter(i=>!basis.has(i)),roots:roots.size,rank:basis.size,checks,reductions};
}

function split(H,d){let A=new Map(),B=new Map();for(let [m,c] of H){if(m&d)add(B,m^d,c);else add(A,m,c)}return [A,B]}

function shift(B,m,s){let H=new Map();for(let [a,c] of B)add(H,a^m,s*c);return H}

function acquire(C,budget=4096){
 let R=new Map(C),tri=[],pairs=0;const keys=[...R.keys()].filter(x=>x!==0n);let l1=()=>[...R].reduce((a,[m,c])=>a+(m?Math.abs(c):0),0);
 let initial=(R.get(0n)||0)>=l1();
 if(initial)return {tri,margin:(R.get(0n)||0)-l1(),pairs,initial};
 outer:for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){if(++pairs>budget)break outer;let a=keys[i],b=keys[j],c=a^b,u=R.get(a)||0,v=R.get(b)||0,w=R.get(c)||0;if(!u||!v||!w||Math.sign(u)*Math.sign(v)!==Math.sign(w))continue;let z=Math.min(Math.abs(u),Math.abs(v),Math.abs(w)),s=Math.sign(u),t=Math.sign(v);tri.push([a,b,s,t,z]);add(R,0n,-z);add(R,a,-z*s);add(R,b,-z*t);add(R,c,-z*s*t);if((R.get(0n)||0)>=l1())break outer}
 let margin=(R.get(0n)||0)-l1();return {tri,margin,pairs,initial};
}

function check(C,cert){let expansion=new Map();for(const [a,b,s,t,z] of cert.tri){if(a===0n||b===0n||a===b||![1,-1].includes(s)||![1,-1].includes(t)||!Number.isSafeInteger(z)||z<=0)throw Error("bad certificate");for(const [m,c] of [[0n,z],[a,s*z],[b,t*z],[a^b,s*t*z]])add(expansion,m,c)}const remain=new Map(C);for(let [m,c] of expansion)add(remain,m,-c);let bound=remain.get(0n)||0;for(let [m,c] of remain)if(m)bound-=Math.abs(c);return bound===cert.margin&&bound>=0}

function scan(H,free){
 let probes=0,pairTests=0,accepted=[],initialTerms=H.size,empty=0,dominance=0,triangles=0,fail=0;
 for(const i of free){let d=1n<<BigInt(i),[A,B]=split(H,d);if(!B.size){empty++;H=A;accepted.push({i,empty:true});continue}let cand=[...B].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])||(a[0]<b[0]?-1:1)).slice(0,8);let ok=false;
 for(const [m,c] of cand){probes++;let s=Math.sign(c),C=shift(B,m,s),cert=acquire(C);pairTests+=cert.pairs;if(cert.margin<0)continue;if(!check(C,cert))throw Error("independent identity check");let next=new Map(A);for(let [a,w] of C)add(next,a,-w);if([...next.keys()].some(a=>a&d))throw Error("elimination");if(cert.initial)dominance++;else triangles++;accepted.push({i,mask:m.toString(16),s,cert:cert.tri.map(([a,b,s,t,z])=>[a.toString(16),b.toString(16),s,t,z]),margin:cert.margin,termsBefore:H.size,termsAfter:next.size});H=next;ok=true;break}if(!ok)fail++;
 }
 return {H,initialTerms,finalTerms:H.size,probes,pairTests,empty,dominance,triangles,fail,accepted,constant:H.size===0?0:H.size===1&&H.has(0n)?H.get(0n):null};
}

function dpll(dimacs,cap=20000){let F=dimacs.trimEnd().split("\n").slice(1).map(l=>l.split(/\s+/).map(Number).slice(0,-1));let nodes=0;function go(F){if(++nodes>cap)return null;while(true){if(F.some(c=>!c.length))return false;if(!F.length)return true;let u=F.find(c=>c.length===1);if(!u)break;let x=u[0];F=F.filter(c=>!c.includes(x)).map(c=>c.filter(l=>l!==-x))}let x=F.reduce((a,b)=>a.length<=b.length?a:b)[0];let a=go(F.concat([[x]]));if(a===true)return true;let b=go(F.concat([[-x]]));return b===true?true:a===false&&b===false?false:null}return {answer:go(F),nodes}}

function controls(){let out=[];for(let m of [1,2,4,8,16,32,64,128]){let B=new Map([[0n,m]]);for(let i=0;i<m;i++){let a=1n<<BigInt(2*i),b=a<<1n;add(B,a,1);add(B,b,1);add(B,a^b,1)}let cert=acquire(B,1000000);if(!check(B,cert))throw Error("control");let d=1n<<BigInt(2*m),H=new Map(B);for(let [a,c] of B)add(H,a|d,c);for(let offset of [0,1]){let A=new Map(H);add(A,0n,offset);let [U,V]=split(A,d),C=shift(V,0n,1),P=acquire(C,1000000);if(!check(C,P))throw Error("paired");for(let [a,c] of C)add(U,a,-c);if((U.get(0n)||0)!==offset||[...U.keys()].some(a=>a!==0n))throw Error("terminal");out.push({m,rank:2*m,offset,triangles:P.tri.length,pairTests:P.pairs,dominance:P.initial,result:offset?"UNSAT":"SAT"})}}return out}

function run(corpus){let native=[];for(let id of Object.keys(expected)){let x=corpus.instances.find(x=>x.id===id),G=compile(x),s=JSON.stringify(G)+"\n",hash=sha256(s),N=s.length*8,cnfHash=sha256(x.dimacs);if(hash!==expected[id][0]||N!==expected[id][1]||cnfHash!==expected[id][2])throw Error("authentication "+id+" "+hash+" "+N+" "+cnfHash);let {H,free,roots,rank,checks,reductions}=normalize(G);let initialChart=sha256(JSON.stringify([...H].map(([a,c])=>[a.toString(16),c])));let res=scan(H,free);let finalChart=sha256(JSON.stringify([...res.H].map(([a,c])=>[a.toString(16),c])));delete res.H;native.push({id,hash,N,cnfHash,guard:"EMPTY",residual:"ROOT",roots,rank,free:free.length,checks,reductions,initialChart,finalChart,...res,cnf:dpll(x.dimacs)})}return {native,controls:controls()}}
const expected={"JOINT-24":["e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209",5363624,"68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b"],"RANDOM-3CNF-40":["8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb",5027816,"cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67"]};
function pairScan(H,free){
 let checked=0,pairTests=0,success=null;const candidates=[],masks=[...H.keys()];const bits=free.map(i=>1n<<BigInt(i));const signatures=bits.map(d=>masks.reduce((a,m,j)=>m&d?a|(1n<<BigInt(j)):a,0n));
 const pop=x=>{let c=0;while(x){x&=x-1n;c++}return c};
 for(let i=0;i<bits.length;i++)for(let j=i+1;j<bits.length;j++)candidates.push([pop(signatures[i]^signatures[j]),free[i],free[j]]);
 candidates.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);let probes=0;
 for(let [odd,i,j] of candidates.slice(0,256)){let p=1n<<BigInt(i),q=1n<<BigInt(j),A=new Map(),B=new Map();checked++;
  for(let [m,c] of H){let b=Boolean(m&p)!==Boolean(m&q);add(b?B:A,m&~p,c)}
  let cand=B.size?[...B].sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])||(a[0]<b[0]?-1:1)).slice(0,8):[[0n,1]];
  for(let [m,c] of cand){probes++;let s=Math.sign(c),C=shift(B,m,s),cert=acquire(C);pairTests+=cert.pairs;if(cert.margin<0)continue;if(!check(C,cert))throw Error("check");let next=new Map(A);for(let [a,w] of C)add(next,a,-w);success={i,j,odd,s,mask:m.toString(16),margin:cert.margin,triangle:cert.tri.length,termsBefore:H.size,termsAfter:next.size,cert:cert.tri.map(([a,b,s,t,z])=>[a.toString(16),b.toString(16),s,t,z])};break}
  if(success)break
 }return {candidatePairs:candidates.length,checked,probes,pairTests,success};
}

function squareCheck(C,cert){
 let rest=new Map([...C].map(([a,c])=>[a,4*c]));for(let [a,b,s,t,z] of cert.tri){let terms=[[0n,1],[a,s],[b,t],[a^b,s*t]];for(let [u,c] of terms)for(let [v,d] of terms)add(rest,u^v,-z*c*d)}
 let bound=rest.get(0n)||0;for(let [m,c] of rest)if(m)bound-=Math.abs(c);return bound>=0&&bound===4*cert.margin
}

function replay(corpus,result){
 let rows=[];for(let r of result.native){let G=compile(corpus.instances.find(x=>x.id===r.id)),{H,free}=normalize(G),remaining=new Set(free),checks=0;
 for(let rec of r.accepted){let d=1n<<BigInt(rec.i),[A,B]=split(H,d);if(rec.empty){if(B.size)throw Error("empty");H=A}else{let C=shift(B,BigInt("0x"+rec.mask),rec.s),cert={margin:rec.margin,tri:rec.cert.map(([a,b,s,t,z])=>[BigInt("0x"+a),BigInt("0x"+b),s,t,z])};if(!squareCheck(C,cert))throw Error("square");for(let [m,c] of C)add(A,m,-c);H=A}remaining.delete(rec.i);checks++}
 let hash=sha256(JSON.stringify([...H].map(([a,c])=>[a.toString(16),c])));if(hash!==r.finalChart)throw Error("hash");
 rows.push({id:r.id,checks,hash,pairScan:pairScan(H,[...remaining])});
 }return rows
}
const fs=require('fs');console.log(JSON.stringify(replay(JSON.parse(fs.readFileSync(process.argv[2],'utf8')),JSON.parse(fs.readFileSync(process.argv[3],'utf8'))),null,2));
