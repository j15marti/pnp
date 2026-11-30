function run(){
 let seed=20261130;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
 const M={queries:0,cnfClauses:0,cnfLiterals:0,dpllNodes:0,unitAssignments:0,peakQueryVariables:0,peakQueryClauses:0,bruteWords:0,comparisons:0,splitQueries:0,splitCount:0,rootQueries:0,rangeQueries:0,maxCountCalls:0};
 function solve(n,C){M.queries++;M.cnfClauses+=C.length;M.cnfLiterals+=C.reduce((s,c)=>s+c.length,0);M.peakQueryVariables=Math.max(M.peakQueryVariables,n);M.peakQueryClauses=Math.max(M.peakQueryClauses,C.length);
  function rec(a){M.dpllNodes++;while(true){let change=false,open=false;for(const c of C){let sat=false,u=0,last=0;for(const l of c){let v=a[Math.abs(l)];if(v===0){u++;last=l}else if(v===(l>0?1:-1)){sat=true;break}}if(sat)continue;open=true;if(!u)return false;if(u===1){a[Math.abs(last)]=last>0?1:-1;M.unitAssignments++;change=true}}if(!open)return true;if(!change)break}
   let v=0,best=1e9;for(const c of C){let sat=false,u=[];for(const l of c){let t=a[Math.abs(l)];if(t===(l>0?1:-1)){sat=true;break}if(!t)u.push(Math.abs(l))}if(!sat&&u.length<best){best=u.length;v=u[0]}}if(!v)return true;for(let b of [1,-1]){let z=a.slice();z[v]=b;if(rec(z))return true}return false}
  return rec(new Int8Array(n+1))
 }
 function query(F,n,pins,lo,hi,range){let C=[],v=n*(range?2:1);const fresh=()=>++v;const add=(...a)=>C.push(a);
  function gate(args,fn){const z=fresh();for(let t=0;t<2**args.length;t++){const bs=args.map((_,i)=>(t>>i)&1);add(...args.map((l,i)=>bs[i]?-l:l),fn(...bs)?z:-z)}return z}
  function copy(off){const f=F.map(c=>c.map(l=>l>0?l+off:l-off));for(const [i,b] of pins)add(b?i+off:-(i+off));
   if(lo===0&&hi===0){for(const c of f)add(...c);return}
   let width=Math.ceil(Math.log2(F.length+1)),zero=fresh();add(-zero);let s=Array(width).fill(zero);
   for(const c of f){let carry=gate(c,(...b)=>b.every(x=>!x));for(let j=0;j<width;j++){let old=s[j],cy=carry;s[j]=gate([old,cy],(a,b)=>a^b);carry=gate([old,cy],(a,b)=>a&b)}}
   // For finite test implementation forbid out-of-interval binary words. O(m log m).
   for(let e=0;e<2**width;e++)if(e<lo||e>hi)add(...s.map((l,j)=>(e>>j)&1?-l:l))
  }
  copy(0);if(range){copy(n);let dif=[];for(let i=range[0];i<=range[1];i++)dif.push(gate([i,i+n],(a,b)=>a^b));add(...dif)}
  return solve(v,C)
 }
 function count(F,n,pins,lo,hi,K){let start=M.queries;M.rootQueries++;if(!query(F,n,pins,lo,hi,null))return 0;if(K===1)return 1;let lower=1,stack=[pins];while(stack.length){let p=stack.pop();M.splitQueries++;if(!query(F,n,p,lo,hi,[1,n]))continue;let a=1,b=n;while(a<b){let mid=(a+b)>>1;M.splitQueries++;if(query(F,n,p,lo,hi,[a,mid]))b=mid;else a=mid+1}
  if(p.some(([i])=>i===a))throw Error('pinned split');M.splitCount++;lower++;if(lower===K){M.maxCountCalls=Math.max(M.maxCountCalls,M.queries-start);return K}stack.push([...p,[a,1]],[...p,[a,0]])}
  M.maxCountCalls=Math.max(M.maxCountCalls,M.queries-start);return lower
 }
 function hist(F,n,pins,K){let h=Array(F.length+1).fill(0),tot=0,low=0;while(low<=F.length&&tot<K){let a=low,b=F.length;M.rangeQueries++;if(!query(F,n,pins,a,b,null))break;while(a<b){let mid=(a+b)>>1;M.rangeQueries++;if(query(F,n,pins,a,mid,null))b=mid;else a=mid+1}let c=count(F,n,pins,a,a,K-tot);if(!c)throw Error('minimum empty');tot+=c;h[a]=c;low=a+1}let s=0;return h.map(x=>s=Math.min(K,s+x))}
 function brute(F,n,pins){let h=Array(F.length+1).fill(0);for(let x=0;x<2**n;x++){M.bruteWords++;if(pins.some(([i,b])=>((x>>(i-1))&1)!==b))continue;let e=0;for(const c of F)if(!c.some(l=>((x>>(Math.abs(l)-1))&1)===(l>0?1:0)))e++;h[e]++}return h}
 function verify(F,n){let p=Array(n+1).fill(0),q=p.slice();for(const c of F){if(c.length!==3||new Set(c.map(Math.abs)).size!==3)throw Error('scope');for(const l of c)(l>0?p:q)[Math.abs(l)]++}if(p.slice(1).some(x=>x!==2)||q.slice(1).some(x=>x!==2))throw Error('balance')}
 function root(n){for(let it=0;it<100000;it++){let a=[];for(let i=1;i<=n;i++)a.push(i,i,-i,-i);for(let j=a.length-1;j>0;j--){let k=rand(j+1);[a[j],a[k]]=[a[k],a[j]]}let f=[];for(let j=0;j<a.length;j+=3)f.push(a.slice(j,j+3));if(f.every(c=>new Set(c.map(Math.abs)).size===3)&&new Set(f.map(c=>c.slice().sort((a,b)=>a-b).join(','))).size===f.length)return f}throw Error('generator')}
 let cases=[];for(let n of [3,6,9])for(let t=0;t<4;t++){let F=root(n);verify(F,n);let pins=t%2?[[1,t%3===0?1:0]]:[],K=1+t,ref=brute(F,n,pins);for(let e of [0,1,Math.min(2,F.length)]){let got=count(F,n,pins,e,e,K);M.comparisons++;if(got!==Math.min(K,ref[e]))throw Error('count mismatch')}let got=hist(F,n,pins,K),s=0,want=ref.map(x=>s=Math.min(K,s+x));M.comparisons+=got.length;if(got.some((v,i)=>v!==want[i]))throw Error('hist mismatch');cases.push({n,pins,K,reference:ref,got})}
 // Generic nonbalanced UNSAT source and unique SAT source; both checked by actual CNF.
 const U=[];for(let t=0;t<8;t++)U.push([1,2,3].map((l,i)=>(t>>i)&1?-l:l));let V=U.slice(1);
 for(let F of [U,V]){let ref=brute(F,3,[]),got=hist(F,3,[],4),s=0,want=ref.map(x=>s=Math.min(4,s+x));M.comparisons+=got.length;if(got.some((v,i)=>v!==want[i]))throw Error('source');cases.push({source:true,reference:ref,got})}
 return {metrics:M,cases};
}
console.log(JSON.stringify(run(),null,2));
