// Run: node check.js /path/to/pinned/benchmarks.json
const fs=require('fs');
function check(corpus){
 const assert=(b,m)=>{if(!b)throw Error(m)};
 // Model 3 immutable version keys; actual answers 1,0,1. -1 is absent.
 const truth=[1,0,1];
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const states=[];for(let i=0;i<27;i++){let a=i,cache=[];for(let j=0;j<3;j++){cache.push(a%3-1);a=Math.floor(a/3)}for(let acc=0;acc<2;acc++)for(let version=0;version<3;version++)states.push({cache,acc,version})}
 function reference(s,start,L){s=JSON.parse(JSON.stringify(s));for(let j=start;j<start+L;j++){let k=(s.version+s.acc+j)%3;let v=s.cache[k];if(v===-1){v=truth[k];s.cache[k]=v} s.acc=v;s.version=(s.version+v+1)%3;}return s}
 function replay(s,start,L,word){let c=s.cache.slice(),a=s.acc,v=s.version,events=[],i=0;for(let j=start;j<start+L;j++){let key=(v+a+j)%3,ans=c[key];if(ans<0){ans=(word>>i)&1;i++;events.push([key,ans]);c[key]=ans;}a=ans;v=(v+ans+1)%3;}return {end:{cache:c,acc:a,version:v},events,padding:(word>>i)===0}}
 let segments=0,transcripts=0,selected=0,accepted=0,poisoned=0,splits=0;
 for(const s of states){if(s.cache.some((v,k)=>v!==-1&&v!==truth[k]))poisoned++;for(let start=0;start<3;start++)for(let L=0;L<=5;L++){segments++;let target=reference(s,start,L),survivors=0;for(let word=0;word<(1<<L);word++){let r=replay(s,start,L,word);transcripts++;let ok=r.padding;for(const [k,a] of r.events){selected++;if(truth[k]!==a)ok=false}if(ok){survivors++;accepted++;assert(eq(r.end,target),"endpoint mismatch")}}assert(survivors===1,"unique transcript");for(let t=0;t<=L;t++){splits++;assert(eq(reference(reference(s,start,t),start+t,L-t),target),"composition mismatch")}}}
 // Exact baseline SAT decision, separate from replay proof.
 function dpll(F){let nodes=0;function solve(cs){nodes++;while(true){if(!cs.length)return true;if(cs.some(c=>!c.length))return false;let u=cs.find(c=>c.length===1);if(!u)break;let l=u[0];cs=cs.filter(c=>!c.includes(l)).map(c=>c.filter(x=>x!==-l));}let f=cs.reduce((a,b)=>a.length<=b.length?a:b),l=f[0];return solve([...cs,[l]])||solve([...cs,[-l]]);}return {sat:solve(F),nodes}}
 function exercise(F,n){let guard=n+1,bank=F.map(c=>[-guard,...c]);let versions=[bank,[...bank,[guard]],bank];let expected=dpll(F),cache=new Map(),calls=0,hits=0,answers=[];for(const k of [0,1,0,2,1,0]){if(cache.has(k)){hits++;answers.push(cache.get(k))}else{calls++;let ans=dpll(versions[k]);cache.set(k,ans.sat);answers.push(ans.sat);}}assert(eq(answers,[true,expected.sat,true,true,expected.sat,true]),"version bug");return {source:expected,calls,hits,answers,staleAliasWrong:!expected.sat}}
 const pcm=[];for(const n of [4,6,8,10,12,24,48,96]){let F=[];for(let i=0;i<n;i++){let a=i+1,b=(i+1)%n+1,c=(i+2)%n+1;F.push([a,b,c],[-a,-b],[-a,-c],[-b,-c]);}let out=exercise(F,n);assert(out.source.sat===(n%3===0),"pcm truth");pcm.push({n,...out})}
 const inst=corpus.instances.find(x=>x.id==="RANDOM-3CNF-40");let fnv=2166136261;for(const ch of inst.dimacs){fnv=Math.imul(fnv^ch.charCodeAt(0),16777619)>>>0}let hex=fnv.toString(16).padStart(8,"0");assert(hex===inst.checksum_fnv1a32&&inst.dimacs.length*8===inst.encoded_bits_ascii,"source checksum");let F=inst.dimacs.trim().split("\n").filter(s=>!s.startsWith("p")&&!s.startsWith("c")).map(s=>s.trim().split(/\s+/).map(Number).filter(x=>x!==0));let random40=exercise(F,inst.nvars);assert(!random40.source.sat,"random40 truth");
 // Minimal uncommitted challenge counterexample.
 let falseEndpoint=[[0,1],[1,1]], checks=([a,b])=>[a===1,b===(a===0?1:0)];assert([0,1].every(j=>falseEndpoint.some(w=>checks(w)[j]))&&!falseEndpoint.some(w=>checks(w).every(Boolean)),"commitment falsifier");
 return {states:states.length,poisoned,segments,transcripts,selected,accepted,splits,pcm,random40:{bits:inst.encoded_bits_ascii,fnv:hex,...random40}};
}
console.log(JSON.stringify(check(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2));
