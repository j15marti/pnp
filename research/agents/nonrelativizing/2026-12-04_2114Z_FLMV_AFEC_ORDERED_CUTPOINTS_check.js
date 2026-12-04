function run(){
  let trees=0, pairs=0, tests=0, maxCalls=0, bad=0, maxFeasibleTests=0;
  const q=3, M=1<<q;
  function rankSearch(cuts, ask){let lo=0,hi=cuts.length;let calls=0;while(lo<hi){let mid=(lo+hi)>>1;calls++;if(ask(cuts[mid]))lo=mid+1;else hi=mid;}return [lo,calls];}
  for(let tree=0;tree<(1<<(M-1));tree++){
    trees++;
    function answer(node){return (tree>>node)&1;}
    let actual=0,node=0;
    for(let i=0;i<q;i++){let b=answer(node);actual=2*actual+b;node=2*node+1+b;}
    let feasible=[];
    for(let a=0;a<M;a++){node=0;let ok=true;for(let i=q-1;i>=0;i--){let b=(a>>i)&1;if(b&&!answer(node)){ok=false;break;}node=2*node+1+b;}if(ok)feasible.push(a);}
    if(Math.max(...feasible)!==actual)bad++;
    for(let j=0;j<M;j++){maxFeasibleTests++;if(feasible.some(a=>a>=j)!==(actual>=j))bad++;}
    for(let f=0;f<(1<<M);f++){
      pairs++;
      const out=a=>(f>>a)&1;
      let cuts=[];for(let a=1;a<M;a++)if(out(a)!==out(a-1))cuts.push(a);
      const [r,c]=rankSearch(cuts,t=>feasible.some(a=>a>=t));
      tests++;maxCalls=Math.max(maxCalls,c);
      if((out(0)^(r&1))!==out(actual)||c>Math.ceil(Math.log2(cuts.length+1)))bad++;
    }
  }
  let parityControls=0;for(let n=1;n<=18;n++){const count=(1<<n)-1;let cuts=Array.from({length:count},(_,i)=>i+1);for(const a of [0,1,(1<<(n-1)),(1<<n)-1]){let [r,c]=rankSearch(cuts,t=>a>=t);parityControls++;if(r!==a||c>n)bad++;}}
  let moments=0;for(let a=1;a<=20;a++)for(let b=1;b<=20;b++)for(let power=1;power<=5;power++){const lens=[a,b,Math.max(a,b)];const max=Math.max(...lens),sum=lens.reduce((x,y)=>x+y,0);if(lens.reduce((x,y)=>x+y**power,0)>sum*max**(power-1))bad++;moments++;}
  const result={trees,pairs,tests,maxFeasibleTests,maxCalls,parityControls,moments,bad};
  if(bad)throw Error(JSON.stringify(result));return result;
}
console.log(JSON.stringify(run(),null,2));
