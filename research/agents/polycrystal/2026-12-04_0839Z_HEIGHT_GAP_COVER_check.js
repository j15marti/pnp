console.log((function check(){
  let seed=0x24abc37,local=0,strict=0,profiles=0,graphs=0,energyChecks=0,randomCases=0,profileCalls=0,bruteCalls=0;
  const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n};
  const ok=(v,m)=>{if(!v)throw Error(m)};
  const sat=(C,v)=>C.every(([d,a,b,c])=>d*(v[a]-v[b])>0||d*(v[a]-v[c])>0);
  const pop=x=>{let z=0;for(;x;x>>>=1)z+=x&1;return z};
  function brute(n,C,x,pins={}){
    let v=Array(n).fill(1);function go(i){if(i===n)return sat(C,v);if(Object.hasOwn(pins,i)){v[i]=pins[i];return go(i+1)}for(let j=1;j<=x;j++){v[i]=j;if(go(i+1))return true}return false}return go(0);
  }
  function solve(n,C,x,pins){
    let d=n*Math.max(0,x-1),g=Array.from({length:2*d},()=>[]),r=Array.from({length:2*d},()=>[]),bad=false;
    const neg=a=>typeof a==="boolean"?!a:-a;
    const node=l=>2*(Math.abs(l)-1)+(l<0?1:0);
    function add(a,b){if(a===true||b===true)return;if(a===false&&b===false){bad=true;return}if(a===false)a=b;if(b===false)b=a;
      let u=node(a),v=node(b);g[u^1].push(v);r[v].push(u^1);g[v^1].push(u);r[u].push(v^1);}
    function th(v,h){if(Object.hasOwn(pins,v))return pins[v]>=h;if(h<=1)return true;if(h>x)return false;return v*(x-1)+h-1}
    function gt(a,b){if(Object.hasOwn(pins,b))return th(a,pins[b]+1);if(Object.hasOwn(pins,a))return neg(th(b,pins[a]));throw Error("missing cover")}
    for(let v=0;v<n;v++)if(!Object.hasOwn(pins,v))for(let h=2;h<x;h++)add(neg(th(v,h+1)),th(v,h));
    for(let [s,a,b,c] of C){let l=s===1?gt(a,b):gt(b,a),m=s===1?gt(a,c):gt(c,a);add(l,m)}
    if(bad)return null;
    let seen=Array(2*d).fill(false),order=[],comp=Array(2*d).fill(-1);
    function dfs(u){seen[u]=true;for(let v of g[u])if(!seen[v])dfs(v);order.push(u)}
    for(let i=0;i<2*d;i++)if(!seen[i])dfs(i);
    function visit(u,c){comp[u]=c;for(let v of r[u])if(comp[v]===-1)visit(v,c)}
    let z=0;for(let i=order.length-1;i>=0;i--)if(comp[order[i]]===-1)visit(order[i],z++);
    for(let i=0;i<d;i++)if(comp[2*i]===comp[2*i+1])return null;
    let v=Array(n).fill(1);for(let i=0;i<n;i++){if(Object.hasOwn(pins,i))v[i]=pins[i];else for(let h=2;h<=x;h++){let j=node(th(i,h));if(comp[j]>comp[j^1])v[i]=h;}}
    ok(sat(C,v),"SCC reconstruction");return v;
  }
  function allProfiles(n,C,B){
    let k=B.length,rank=Array(k).fill(0),best=Infinity;
    function rec(i){if(i<k){for(let j=0;j<k;j++){rank[i]=j;rec(i+1)}return}
      let t=1+Math.max(...rank);if(new Set(rank).size!==t)return;
      for(let mask=0;mask<(1<<(t+1));mask++){let x=t+pop(mask);if(x>=best)continue;let heights=[],h=1+(mask&1);for(let j=0;j<t;j++){heights.push(h);h+=1+((mask>>(j+1))&1)}let pins={};for(let j=0;j<k;j++)pins[B[j]]=heights[rank[j]];profileCalls++;
        if(solve(n,C,x,pins))best=x;
      }
    }rec(0);return best;
  }
  for(let x=1;x<=7;x++)for(let a=1;a<=x;a++)for(let b=1;b<=x;b++){
    ok(brute(3,[[1,1,0,2],[1,2,0,1]],x,{0:a,1:b})===(a<b),"strict order");strict++;
  }
  const pair=[[1,4,0,1],[-1,5,2,3],[1,1,4,6],[-1,2,5,6]];
  for(let x=2;x<=7;x++)for(let a=1;a<=x;a++)for(let b=a+1;b<=x;b++)for(let c=b;c<=x;c++)for(let d=c+1;d<=x;d++){
    let min=Infinity;for(let u=1;u<=x;u++)for(let v=1;v<=x;v++)for(let r=1;r<=x;r++){let y=[a,b,c,d,u,v,r],e=pair.filter(q=>!sat([q],y)).length;min=Math.min(min,e);}
    ok(min===Number(b-a===1&&d-c===1),"pair energy");local++;
  }
  function build(t,E){
    let n=t+1,C=[];for(let i=0;i<t;i++){let z=n++;C.push([1,i+1,i,z],[1,z,i,i+1])}
    for(let [i,j] of E){let a=n++,b=n++,r=n++;C.push([1,a,i,i+1],[-1,b,j,j+1],[1,i+1,a,r],[-1,j,b,r])}return {n,C};
  }
  for(let t=1;t<=6;t++){
    let all=[];for(let i=0;i<t;i++)for(let j=i+1;j<t;j++)all.push([i,j]);
    let count=t<=4?1<<all.length:50;
    for(let h=0;h<count;h++){let E=all.filter((_,i)=>t<=4?Boolean(h&(1<<i)):rnd(2)===1),{n,C}=build(t,E),best=Infinity,vc=Infinity;
      for(let mask=0;mask<(1<<t);mask++){
        let pins={0:1};for(let i=0;i<t;i++)pins[i+1]=pins[i]+1+((mask>>i)&1);
        let misses=E.filter(([i,j])=>!(mask&(1<<i))&&!(mask&(1<<j))).length;
        let v=solve(n,C,pins[t],pins);ok(Boolean(v)===(misses===0),"profile vs cover");profiles++;
        if(v)best=Math.min(best,pins[t]);if(!misses)vc=Math.min(vc,pop(mask));
        let w=Array(n).fill(1);for(let i=0;i<=t;i++)w[i]=pins[i];let z=t+1;for(let i=0;i<t;i++)w[z++]=pins[i+1];
        for(let [i,j] of E){let oi=Boolean(mask&(1<<i)),oj=Boolean(mask&(1<<j));w[z++]=oi?pins[i]+1:pins[i+1];w[z++]=oj?pins[j]+1:pins[j];w[z++]=oi?pins[j+1]:pins[i];}
        ok(C.filter(q=>!sat([q],w)).length===misses,"weighted reconstruction");energyChecks++;
      }ok(best===t+1+vc,"minimum height");graphs++;
    }
  }
  for(let trial=0;trial<160;trial++){
    let n=3+rnd(4),k=1+rnd(Math.min(3,n)),B=Array.from({length:k},(_,i)=>i),C=[],possible=[];
    for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let c=b+1;c<n;c++)if(a!==b&&a!==c&&(a<k||(b<k&&c<k)))for(let d of [-1,1])possible.push([d,a,b,c]);
    if(!possible.length)continue;
    for(let j=0;j<3+rnd(9);j++)C.push(possible[rnd(possible.length)]);
    let a=allProfiles(n,C,B),b=Infinity;for(let x=1;x<=n;x++){bruteCalls++;if(brute(n,C,x)){b=x;break}}
    ok(a===b,"random profile minimum");randomCases++;
  }
  return {strict,local,graphs,profiles,energyChecks,randomCases,profileCalls,bruteCalls};
})());
