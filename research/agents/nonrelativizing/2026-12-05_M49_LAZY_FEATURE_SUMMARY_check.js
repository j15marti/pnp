// M49-LFS finite semantic checker. Run: node 2026-12-05_M49_LAZY_FEATURE_SUMMARY_check.js
function check() {
  let seed=123456789; function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;}
  let graphTests=0, refinedTests=0, truthChecks=0, gateTests=0, discrepancy=0;
  const assert=(x)=>{if(!x){discrepancy++;throw Error("mismatch");}};
  function bit(a,j){return (a>>j)&1;}
  function feature(a,i,h,k){return bit(h,(a>>(i*k))&((1<<k)-1));}
  function answer(a,query,h,k){const [typ,i,j]=query;if(typ==="raw")return bit(a,i);if(typ==="xor")return bit(a,i)^bit(a,j);let r=0;for(let t=i;t<j;t++)r^=feature(a,t,h,k);return r;}
  function feasible(raw,edges,h,k,m){
    const graph=Array.from({length:m+1},()=>[]);
    function add(i,j,v){graph[i].push([j,v]);graph[j].push([i,v]);}
    for(const [i,j,v] of edges)add(i,j,v);
    for(let i=0;i<m;i++){
      let mask=0;for(let a=0;a<(1<<k);a++){let ok=true;for(let j=0;j<k;j++)if(raw.has(i*k+j)&&raw.get(i*k+j)!==bit(a,j))ok=false;if(ok)mask|=1<<bit(h,a);}
      if(!mask)return false;if(mask===1||mask===2)add(i,i+1,mask===2?1:0);
    }
    const val=Array(m+1).fill(-1);for(let i=0;i<=m;i++)if(val[i]<0){val[i]=0;const todo=[i];while(todo.length){const u=todo.pop();for(const [v,d] of graph[u]){const x=val[u]^d;if(val[v]<0){val[v]=x;todo.push(v);}else if(val[v]!==x)return false;}}}return true;
  }
  function direct(m,k,h,history){let out=[];for(let a=0;a<(1<<(m*k));a++){truthChecks++;if(history.every(([query,v])=>answer(a,query,h,k)===v))out.push(a);}return out;}
  for(let h=0;h<16;h++)for(let m=1;m<=3;m++)for(let trial=0;trial<100;trial++){
    let raw=new Map(),edges=[],history=[],conflict=false;const k=2;
    for(let step=0;step<10;step++){
      let q;if(rand(2)===0)q=["raw",rand(m*k),0];else {let l=rand(m+1),r=rand(m+1);q=["range",Math.min(l,r),Math.max(l,r)];}
      const v=rand(2);history.push([q,v]);if(q[0]==="raw"){if(raw.has(q[1])&&raw.get(q[1])!==v)conflict=true;raw.set(q[1],v);}else edges.push([q[1],q[2],v]);
      assert((!conflict&&feasible(raw,edges,h,k,m))===(direct(m,k,h,history).length>0));graphTests++;
    }
  }
  // Enumerate raw refinements for compressed transcripts including raw pair XOR.
  for(let trial=0;trial<1500;trial++){
    const k=2,m=3,h=rand(16),history=[];let states=[{raw:new Map(),edges:[]}];
    for(let step=0;step<7;step++){
      const typ=rand(3),v=rand(2);let q;
      if(typ===0)q=["raw",rand(m*k),0];else if(typ===1)q=["xor",rand(m*k),rand(m*k)];else {let l=rand(m+1),r=rand(m+1);q=["range",Math.min(l,r),Math.max(l,r)];}
      history.push([q,v]);const next=[];
      for(const s of states){if(q[0]==="range"){const e=[...s.edges,[q[1],q[2],v]];if(feasible(s.raw,e,h,k,m))next.push({raw:s.raw,edges:e});}else{
        const ids=[...new Set(q[0]==="raw"?[q[1]]:[q[1],q[2]])];for(let a=0;a<(1<<ids.length);a++){let raw=new Map(s.raw),ok=true;for(let j=0;j<ids.length;j++){const b=bit(a,j);if(raw.has(ids[j])&&raw.get(ids[j])!==b)ok=false;raw.set(ids[j],b);}if(!ok)continue;const z=q[0]==="raw"?raw.get(q[1]):raw.get(q[1])^raw.get(q[2]);if(z===v&&feasible(raw,s.edges,h,k,m))next.push({raw,edges:s.edges});}
      }}
      states=next;const expected=direct(m,k,h,history);assert((states.length>0)===(expected.length>0));for(const a of expected)assert(states.some(s=>[...s.raw].every(([j,b])=>bit(a,j)===b)&&s.edges.every(([l,r,b])=>answer(a,["range",l,r],h,k)===b)));refinedTests++;
    }
  }
  // Two AND gates with cross-linked raw variables; independently evaluate circuit.
  let gateH=0;for(let a=0;a<8;a++)if(bit(a,2)===(bit(a,0)&bit(a,1)))gateH|=1<<a;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let neg=0;neg<2;neg++)for(let target=0;target<2;target++){
    // gate0 inputs x,y, output z; gate1 inputs copies of gate0 wires i,j with first possibly negated.
    const hist=[[["range",0,1],1],[["range",1,2],1],[["xor",i,3],neg],[["xor",j,4],0],[["raw",5,0],target]];
    let expected=false;for(let a=0;a<4;a++){const vals=[bit(a,0),bit(a,1),bit(a,0)&bit(a,1)];if(((vals[i]^neg)&vals[j])===target)expected=true;}
    assert((direct(2,3,gateH,hist).length>0)===expected);gateTests++;
  }
  return {graphTests,refinedTests,truthChecks,gateTests,discrepancy};
}
console.log(check());
