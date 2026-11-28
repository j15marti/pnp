// Usage: node batch.js results.json
const E=JSON.parse(require("fs").readFileSync(process.argv[2],"utf8")).results;
function experiment(F,n,mode,limit=400000){
 let db=F.map(c=>c.slice()),seen=new Set(db.map(c=>c.join(","))),learn=[],visits=0,graphOps=0,probes=0,passes=0,rank0=null,maxRank=0,verdict="UNKNOWN",first=null,order=[];
 const key=c=>c.slice().sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b).join(",");
 seen=new Set(db.map(key));
 const I=l=>2*(Math.abs(l)-1)+(l<0?1:0),idx=i=>(i>>1)+1,lit=i=>(i%2?-1:1)*idx(i);
 function closure(){let R=Array.from({length:2*n},(_,i)=>1n<<BigInt(i));for(let c of db){if(c.length===1)R[I(-c[0])]|=1n<<BigInt(I(c[0]));if(c.length===2){R[I(-c[0])]|=1n<<BigInt(I(c[1]));R[I(-c[1])]|=1n<<BigInt(I(c[0]))}}for(let k=0;k<2*n;k++)for(let i=0;i<2*n;i++){graphOps++;if(R[i]>>BigInt(k)&1n)R[i]|=R[k]}return R}
 function facts(R){let p=Array.from({length:n+1},(_,i)=>i);function root(x){while(p[x]!==x)x=p[x];return x}function join(a,b){a=root(a);b=root(b);if(a!==b)p[b]=a}let bad=false;const has=(i,j)=>Boolean((R[i]>>BigInt(j))&1n);for(let i=0;i<2*n;i+=2){graphOps++;if(has(i,i+1)&&has(i+1,i))bad=true;else if(has(i,i+1)||has(i+1,i))join(idx(i),0);for(let j=i+2;j<2*n;j++){graphOps++;if(has(i,j)&&has(j,i))join(idx(i),idx(j))}}return {bad,rank:n+1-new Set(p.map((_,i)=>root(i))).size}}
 function addArc(R,a,b){let target=R[b];for(let i=0;i<R.length;i++){graphOps++;if(R[i]>>BigInt(a)&1n)R[i]|=target}}
 function score(R,c){let S=R.slice();if(c.length===1)addArc(S,I(-c[0]),I(c[0]));else{addArc(S,I(-c[0]),I(c[1]));addArc(S,I(-c[1]),I(c[0]))}let z=facts(S);return {S,z}}
 function prop(ass){let a=new Int8Array(n+1).fill(-1);for(let l of ass){let i=Math.abs(l),v=+(l>0);if(a[i]>=0&&a[i]!==v)return {bad:true,a};a[i]=v}for(;;){let ch=false;for(let c of db){let u=0,last=0,sat=false;for(let l of c){if(++visits>limit)throw Error("cap");let v=a[Math.abs(l)];if(v===+(l>0)){sat=true;break}if(v<0){u++;last=l}}if(sat)continue;if(!u)return {bad:true,a};if(u===1){a[Math.abs(last)]=+(last>0);ch=true}}if(!ch)return {bad:false,a}}}
 let R=closure(),z=facts(R);rank0=z.rank;maxRank=rank0;
 let d=Array(n+1).fill(0);for(let c of db)for(let l of c)d[Math.abs(l)]++;
 let L=Array.from({length:2*n},(_,i)=>lit(i)).sort((a,b)=>d[Math.abs(b)]-d[Math.abs(a)]||Math.abs(a)-Math.abs(b)||b-a);
 try{if(z.bad||prop([]).bad)verdict="UNSAT";while(verdict!=="UNSAT"){passes++;let before=learn.length;for(let u of L){probes++;let q=prop([u]),C=[];
  if(q.bad)C.push([-u]);else for(let j=1;j<=n;j++)if(j!==Math.abs(u)&&q.a[j]>=0)C.push([-u,q.a[j]?j:-j]);
  C=C.map(c=>c.sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b)).filter(c=>!seen.has(key(c)));
  while(C.length){let pick=0,choice=score(R,C[0]);if(mode==="rank")for(let j=1;j<C.length;j++){let t=score(R,C[j]);if((t.z.bad&&!choice.z.bad)||(!choice.z.bad&&t.z.rank>choice.z.rank)){pick=j;choice=t}}
   let c=C.splice(pick,1)[0];if(seen.has(key(c)))continue;seen.add(key(c));db.push(c);learn.push(c);R=choice.S;z=choice.z;if(!z.bad&&z.rank>maxRank){if(first===null)first={clause:c,step:learn.length,rank:z.rank};maxRank=z.rank}if(z.bad){verdict="UNSAT";break}
  }if(verdict==="UNSAT"||prop([]).bad){verdict="UNSAT";break}}
  if(learn.length===before)break}
 }catch(e){if(e.message!=="cap")throw e;}
 return {mode,verdict,learn,visits,graphOps,probes,passes,rank0,maxRank,first};
}
function independentReplay(F,n,A){let db=F.map(c=>c.slice()),visits=0;function up(ass){let a=new Map(ass.map(x=>[Math.abs(x),x>0]));for(;;){let pending=[];for(let c of db){let unknown=[],sat=false;for(let l of c){visits++;if(!a.has(Math.abs(l)))unknown.push(l);else if(a.get(Math.abs(l))===(l>0)){sat=true;break}}if(sat)continue;if(!unknown.length)return true;if(unknown.length===1)pending.push(unknown[0])}let change=false;for(let l of pending){let x=Math.abs(l),v=l>0;if(a.has(x)&&a.get(x)!==v)return true;if(!a.has(x)){a.set(x,v);change=true}}if(!change)return false}}
 for(let c of A.learn){if(!up(c.map(l=>-l)))throw Error("RUP");db.push(c)}
 let unit=up([]),scc=false;let adj=new Map();function arc(a,b){if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b)}for(let c of db)if(c.length===1)arc(-c[0],c[0]);else if(c.length===2){arc(-c[0],c[1]);arc(-c[1],c[0])}function reach(a,b){let seen=new Set([a]),q=[a];for(let j=0;j<q.length;j++){if(q[j]===b)return true;for(let v of adj.get(q[j])||[])if(!seen.has(v)){seen.add(v);q.push(v)}}return false}for(let i=1;i<=n;i++)if(reach(i,-i)&&reach(-i,i)){scc=true;break}if(A.verdict==="UNSAT"&&!unit&&!scc)throw Error("terminal");return {visits,unit,scc}}
for(let e of E)for(let mode of ["batch","rank"]){let a=experiment(e.F,e.H.length,mode);console.log(JSON.stringify({name:e.name,...a,replay:independentReplay(e.F,e.H.length,a)}))}
