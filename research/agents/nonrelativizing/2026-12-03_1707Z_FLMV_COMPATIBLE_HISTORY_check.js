"use strict";
function regression(){
  let seed=0x4d93c8a1;
  function rng(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  let stats={models:0,contexts:0,groupChecks:0,hellyGroups:0,hellyPairChecks:0,safeNonidenticalOverlap:0,unsafePairwisePass:0,multiGroupModels:0};
  function masks(roles,cut){let seen=0,pre=0,release=[]; for(let i=0;i<roles.length;i++){release[i]=seen;if(roles[i]==="U")seen|=1<<i;if(i<cut&&roles[i]!=="E")pre|=1<<i;}return {release,pre};}
  function compatible(a,b,roles,cut){let {release,pre}=masks(roles,cut),diff=a^b;if(diff&pre)return false;for(let i=0;i<roles.length;i++)if(roles[i]==="E"&&(diff&(1<<i))&&!(diff&release[i]))return false;return true;}
  function subsetTest(roles,g){let rows=g.f.length,all=(1<<g.m)-1,exact=true,pair=true,helly=true,overlap=false;for(let a=0;a<rows;a++)for(let b=a+1;b<rows;b++)if((g.f[a]&g.f[b])&&g.f[a]!==g.f[b]&&compatible(a,b,roles,g.cut))overlap=true;
    for(let s=1;s<(1<<rows);s++){let inter=all,compat=true,pairwise=true,count=0;for(let a=0;a<rows;a++)if(s&(1<<a)){count++;inter&=g.f[a];if(!g.f[a])pairwise=false;for(let b=0;b<a;b++)if(s&(1<<b)){if(!compatible(a,b,roles,g.cut))compat=false;if(!(g.f[a]&g.f[b]))pairwise=false;}}if(!inter&&pairwise)helly=false;if(compat&&!inter){exact=false;if(count<=2)pair=false;}}
    return {exact,pair,helly,overlap};
  }
  function blocker(roles,g){function search(y,prev){if(y===g.m)return true;for(let a=0;a<g.f.length;a++)if(!(g.f[a]&(1<<y))&&prev.every(b=>compatible(a,b,roles,g.cut)))if(search(y+1,[...prev,a]))return true;return false;}return !search(0,[]);}
  function game(roles,groups,H){let moves=[];for(let i=0;i<=roles.length;i++){for(let j=0;j<groups.length;j++)if(groups[j].cut===i)moves.push({g:j});if(i<roles.length)moves.push({w:i});}
    function rec(t,w,ys){if(t===moves.length){let ix=0,l=0;for(let i=0;i<roles.length;i++)if(roles[i]!=="Z"){ix|=((w>>i)&1)<<l;l++;}return Boolean(H&(1<<ix))&&groups.every((g,j)=>Boolean(g.f[w]&(1<<ys[j])));}
      let v=moves[t];if(v.g!==undefined){for(let y=0;y<groups[v.g].m;y++){ys[v.g]=y;if(rec(t+1,w,ys))return true;}return false;}
      let a=rec(t+1,w,ys),b=rec(t+1,w|(1<<v.w),ys);return roles[v.w]==="E"?a||b:a&&b;}
    return rec(0,0,[]);
  }
  function check(roles,groups){stats.models++;if(groups.length>1)stats.multiGroupModels++;let good=true;for(const g of groups){stats.groupChecks++;const t=subsetTest(roles,g);if(blocker(roles,g)!==t.exact)throw Error("blocker mismatch");if(t.helly){stats.hellyGroups++;stats.hellyPairChecks++;if(t.pair!==t.exact)throw Error("Helly mismatch");}if(t.exact&&t.overlap)stats.safeNonidenticalOverlap++;if(!t.exact&&t.pair)stats.unsafePairwisePass++;good&&=t.exact;}
    let safe=true,core=roles.filter(x=>x!=="Z").length;for(let H=0;H<(1<<(1<<core));H++){stats.contexts++;if(game(roles,groups,H)!==game(roles,[],H))safe=false;}
    if(safe!==good)throw Error("context mismatch "+JSON.stringify({roles,groups,safe,good}));
  }
  const rs=["U","E","Z"];
  for(const a of rs)for(const b of rs)for(let cut=0;cut<=2;cut++)for(let t=0;t<256;t++){check([a,b],[{cut,m:2,f:Array.from({length:4},(_,i)=>(t>>(2*i))&3)}]);}
  for(let i=0;i<4000;i++){let roles=Array.from({length:2},()=>rs[rng(3)]);check(roles,[{cut:rng(3),m:4,f:Array.from({length:4},()=>rng(16))}]);}
  for(let i=0;i<600;i++){let roles=Array.from({length:3},()=>rs[rng(3)]);check(roles,[{cut:rng(4),m:2,f:Array.from({length:8},()=>rng(4))},{cut:rng(4),m:2,f:Array.from({length:8},()=>rng(4))}]);}
  const big={cut:0,m:8,f:Array.from({length:8},(_,i)=>255^(1<<i))};
  let b=subsetTest(["Z","Z","Z"],big);if(b.exact||!b.pair||b.helly||blocker(["Z","Z","Z"],big))throw Error("unbounded Helly control");
  for(let s=1;s<255;s++){let inter=255;for(let i=0;i<8;i++)if(s&(1<<i))inter&=big.f[i];if(!inter)throw Error("proper subset control");}
  return {...stats,properSubsetControls:254,unexpectedDiscrepancies:0};
}
console.log(JSON.stringify(regression(),null,2));
