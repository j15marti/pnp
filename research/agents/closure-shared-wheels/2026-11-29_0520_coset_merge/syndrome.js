// Exact finite tests of syndrome-indexed min-plus projection. node syndrome.js
function run(){
function parity(x){let r=0;for(;x;x&=x-1n)r^=1;return r}
function dot(rows,x){return rows.reduce((r,a,i)=>r|(BigInt(parity(a&x))<<BigInt(i)),0n)}
function elimination(rows,rhs,n){
 let mask=(1n<<BigInt(n))-1n,bit=mask+1n,A=[],ops=0;
 for(let i=0;i<rows.length;i++){let v=rows[i]|(((rhs>>BigInt(i))&1n)*bit);
  for(let r of A){ops++;let p=(r&mask)&-(r&mask);if(v&p)v^=r}
  if(!(v&mask)){if(v)return {bad:true,ops};continue}
  let p=(v&mask)&-(v&mask);A=A.map(r=>{ops++;return r&p?r^v:r});A.push(v);
  A.sort((a,b)=>{let p=(a&mask)&-(a&mask),q=(b&mask)&-(b&mask);return p<q?-1:p>q?1:0});
 }
 let used=0n,part=0n;for(let r of A){let p=(r&mask)&-(r&mask);used|=p;if(r&bit)part|=p}
 let kernel=[];for(let i=0;i<n;i++){let v=1n<<BigInt(i);if(v&used)continue;let t=v;for(let r of A){ops++;if(r&v)t|=(r&mask)&-(r&mask)}kernel.push(t)}
 return {bad:false,part,kernel,rank:A.length,ops};
}
function compile(B,Q,d,weights,offset=0n,cap=18){
 let K=elimination(B,0n,d),W=K.kernel.map(x=>dot(Q,x)),R=elimination(W,0n,Q.length),H=R.kernel,r=H.length;
 if(r>cap)return {status:"UNKNOWN",r};
 let cols=Q.map((_,j)=>Number(dot(H,1n<<BigInt(j)))),D=new Array(2**r).fill(Infinity);D[0]=0;let layers=[],updates=0;
 for(let i=0;i<Q.length;i++){let F=new Array(D.length),choose=new Uint8Array(D.length);for(let s=0;s<D.length;s++){updates+=2;let a=D[s],b=D[s^cols[i]]+weights[i];if(b<a){F[s]=b;choose[s]=1}else F[s]=a}layers.push(choose);D=F}
 function query(b){let A=elimination(B,b,d);if(A.bad)return {status:"UNREACHABLE"};let q0=dot(Q,A.part)^offset,s=Number(dot(H,q0)),cost=D[s],q=0n;
  if(!Number.isFinite(cost))throw Error("unreachable syndrome");
  for(let i=Q.length-1;i>=0;i--)if(layers[i][s]){q|=1n<<BigInt(i);s^=cols[i]}if(s!==0)throw Error("syndrome path");
  let X=elimination([...B,...Q],b|((q^offset)<<BigInt(B.length)),d);if(X.bad||dot(B,X.part)!==b||(dot(Q,X.part)^offset)!==q)throw Error("lift");
  let actual=weights.reduce((s,w,i)=>s+(((q>>BigInt(i))&1n)?w:0),0);if(actual!==cost)throw Error("cost");
  return {status:"OK",cost,witness:X.part,ops:A.ops+X.ops};
 }
 return {status:"OK",r,rank:Q.length-r,updates,geOps:K.ops+R.ops,query};
}
let seed=392189,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16},random={instances:0,reachable:0,unreachable:0,bruteAssignments:0,errors:0,dpUpdates:0,maxCodim:0};
for(let z=0;z<200;z++){let d=1+rand()%9,b=rand()%5,k=1+rand()%8,B=Array.from({length:b},()=>BigInt(rand()%(2**d))),Q=Array.from({length:k},()=>BigInt(rand()%(2**d))),w=Array.from({length:k},()=>1+rand()%7),offset=BigInt(rand()%(2**k)),C=compile(B,Q,d,w,offset),truth=new Map();random.instances++;random.dpUpdates+=C.updates;random.maxCodim=Math.max(random.maxCodim,C.r);
 for(let x=0;x<2**d;x++){random.bruteAssignments++;let a=dot(B,BigInt(x)),q=dot(Q,BigInt(x))^offset,c=w.reduce((s,v,i)=>s+(((q>>BigInt(i))&1n)?v:0),0);truth.set(a,Math.min(truth.get(a)??Infinity,c))}
 for(let a=0;a<2**b;a++){let key=BigInt(a),r=C.query(key),expected=truth.get(key);if(expected===undefined){random.unreachable++;if(r.status!=="UNREACHABLE")random.errors++}else{random.reachable++;if(r.status!=="OK"||r.cost!==expected)random.errors++}}
}
let growing=[];for(let n of [16,32,64,128,256]){let B=[1n],Q=Array.from({length:n-1},(_,j)=>1n<<BigInt(j+1));Q.push((1n<<BigInt(n))-1n);let w=Q.map((_,j)=>j===0?1:2);for(let offset of [0n,1n<<BigInt(n-1)]){let C=compile(B,Q,n,w,offset),a=C.query(0n),b=C.query(1n);let flip=offset?1:0;if(a.cost!==flip||b.cost!==1-flip)throw Error("growth");
 growing.push({n,charges:Q.length,codim:C.r,chargeFiberRank:C.rank,dpUpdates:C.updates,geOps:C.geOps,queryGE:a.ops+b.ops,offset:offset.toString(),costs:[a.cost,b.cost]})}}
if(random.errors)throw Error("random mismatches");
return {random,growing};
}
console.log(JSON.stringify(run(),null,2));
