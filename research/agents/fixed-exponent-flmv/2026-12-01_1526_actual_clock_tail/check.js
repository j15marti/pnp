// Run: node check.js path/to/pinned/benchmarks.json
function run(corpus) {
  function ok(x){if(!x)throw Error("assertion");}
  let seed=1182026;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
  function solve(F){
    let nodes=0,visits=0;
    function rec(f){
      nodes++;
      while(true){
        if(!f.length)return true;
        if(f.some(c=>c.length===0))return false;
        let u=f.find(c=>c.length===1);
        if(!u)break;
        f=restrict(f,u[0]);
      }
      let x=f[0][0];return rec(restrict(f,x))||rec(restrict(f,-x));
    }
    function restrict(f,x){let g=[];for(let c of f){visits+=c.length;if(c.includes(x))continue;g.push(c.filter(l=>l!==-x));}return g;}
    let ans=rec(F);return {ans,nodes,visits};
  }
  function brute(F,n){for(let b=0;b<2**n;b++){if(F.every(c=>c.some(l=>Boolean((b>>(Math.abs(l)-1))&1)===(l>0))))return true;}return false;}
  function length(F,n){return 8*(`p cnf ${n} ${F.length}\n`+F.map(c=>c.join(" ")+" 0\n").join("")).length;}
  function fnv(s){let h=2166136261;for(let j=0;j<s.length;j++)h=Math.imul(h^s.charCodeAt(j),16777619);return (h>>>0).toString(16).padStart(8,"0");}
  let transcripts=0,accepted=0,events=0,falseFlag=0,falseAnswer=0,nontrivial=0;
  for(let test=0;test<80;test++){
    let banks=Array.from({length:4},()=>Array.from({length:2},()=>Array.from({length:2+rand(10)},()=>Array.from({length:1+rand(3)},()=> (rand(2)?1:-1)*(1+rand(5))))));
    let cutoff=10+rand(70), truth=[0], trueFlags=[];
    for(let i=0;i<4;i++){let F=banks[i][truth[i]],v=solve(F);ok(v.ans===brute(F,5));truth.push(+v.ans);trueFlags.push(+(v.visits>cutoff));}
    let acceptedHere=0; if(trueFlags.some(x=>x)&&trueFlags.some(x=>!x))nontrivial++;
    for(let mask=0;mask<256;mask++){
      transcripts++;let prev=0,pass=true;
      for(let i=0;i<4;i++){
        let ans=(mask>>(2*i))&1, flag=(mask>>(2*i+1))&1,F=banks[i][prev], v=solve(F),slow=+(v.visits>cutoff);
        let checkFlag=flag===slow,checkAnswer=ans===+brute(F,5);
        events+=2;if(!checkFlag)falseFlag++;if(!checkAnswer)falseAnswer++;
        if(flag===0){pass=pass&&checkFlag&&checkAnswer;}else{pass=pass&&checkFlag&&checkAnswer;}
        prev=ans;
      }
      if(pass){accepted++;acceptedHere++;ok(prev===truth[4]);}
    }
    ok(acceptedHere===1);
    let volume=0,total=0,maxLength=0;
    for(let i=0;i<4;i++){let F=banks[i][truth[i]],v=solve(F),m=1+length(F,5);maxLength=Math.max(maxLength,m);total+=v.visits;if(v.visits>cutoff)volume+=m;}
    ok(volume*cutoff<=maxLength*total);
  }
  function gcd(a,b){while(b){[a,b]=[b,a%b];}return a;}
  function R(a,b=1n){a=BigInt(a);b=BigInt(b);let g=gcd(a,b);return [a/g,b/g];}
  function mul(x,y){return R(x[0]*y[0],x[1]*y[1]);}
  function lt(x,y){return x[0]*y[1]<y[0]*x[1];}
  function pow(x,n){return R(x[0]**BigInt(n),x[1]**BigInt(n));}
  function str(x){return x[0]+"/"+x[1];}
  function fo(j){return R(40*(j-1)+226,100*(j-1));}
  function fd(j){return R(50*j+240,100*j);}
  const survival=[];
  for(let [f,b] of [[fo,R(2,5)],[fd,R(1,2)]]){
    let p=b;for(let i=0;i<8;i++)p=mul(p,pow(f(4+i),2**(7-i)));
    ok(lt(R(1),p));survival.push(true);
  }
  let A=R(1),cross=[];for(let j=4;j<8;j++){let f=lt(fo(j),fd(j))?fo(j):fd(j);let e=mul(A,f);cross.push([j,str(e)]);if(lt(e,R(1)))break;A=mul(A,e);}
  ok(cross.at(-1)[1]==="4974189/5000000");
  let benchmarks=[];
  for(let id of ["JOINT-24","RANDOM-3CNF-40"]){let x=corpus.instances.find(t=>t.id===id);ok(8*x.dimacs.length===x.encoded_bits_ascii&&fnv(x.dimacs)===x.checksum_fnv1a32);let F=x.dimacs.trim().split("\n").slice(1).map(s=>s.trim().split(/\s+/).map(Number).slice(0,-1));let v=solve(F);ok(!v.ans);benchmarks.push({id,bits:x.encoded_bits_ascii,fnv:x.checksum_fnv1a32,...v});}
  let prism=[];for(let n of [4,6,8,10,12,24,48,96]){let F=[];for(let i=0;i<n;i++){let a=i+1,b=(i+1)%n+1,c=(i+2)%n+1;F.push([a,b,c],[-a,-b],[-a,-c],[-b,-c]);}let v=solve(F);ok(v.ans===(n%3===0));if(n<=12)ok(v.ans===brute(F,n));prism.push({n,...v});}
  // Mandatory falsifiers, explicitly scoped.
  ok([0,1,2].every(i=>(i+1)%3!==i)); // directed RPS edges 0->1->2->0
  ok(!Array.from({length:8},(_,x)=>x).some(x=>[0,1,2].every(i=>((x>>i)&1)!==((x>>((i+1)%3))&1))));
  ok([0,1].every(u=>[0,1].some(e=>e===u))&&!([0,1].some(e=>[0,1].every(u=>e===u))));
  for(let k=1;k<=32;k++){let zero=Array(k).fill(0);for(let i=0;i<k;i++){let marked=zero.slice();marked[i]=1;ok(zero.some(Boolean)!==marked.some(Boolean));ok(marked.every((v,j)=>j===i||v===zero[j]));}}
  let sets=[[0,1],[1,2],[0,2]];ok(sets.every((a,i)=>a.some(x=>sets[(i+1)%3].includes(x)))&&!sets[0].some(x=>sets[1].includes(x)&&sets[2].includes(x)));
  return {transcripts,accepted,events,falseFlag,falseAnswer,nontrivial,survival,cross,benchmarks,prism};
}
console.log(JSON.stringify(run(JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'))),null,2));
