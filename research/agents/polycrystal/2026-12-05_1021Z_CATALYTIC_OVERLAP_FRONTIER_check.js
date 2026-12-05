// CAF-1 finite fiber and overlap checks; node <file>
function rank(rows){let a=[...rows],r=0;while(a.some(x=>x)){let v=Math.max(...a);let b=1<<Math.floor(Math.log2(v));a=a.filter(x=>x!==v).map(x=>x&b?x^v:x);r++;}return r;}
function pop(x){let k=0;while(x){x&=x-1;k++}return k}
let seed=0x36ca912;function rnd(m){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%m}
let stats={graphs:0,states:0,fibers:0,rank_checks:0,coefficient_checks:0,catalyst_checks:0,indexing_checks:0,nonzero_overlap_states:0,variable_prefix_states:0};
function check(ok){if(!ok)throw Error("check failed "+JSON.stringify(stats))}
function run(n,edges,Q,kextra){
  let all=(1<<n)-1,P0=all^Q, groups=new Map();
  function f(x){let v=0;for(let [i,j] of edges)v^=((x>>i)&1)*((x>>j)&1);return v}
  for(let x=0;x<=all;x++)for(let u=0;u<4;u++){
    // All outside-Q bits read. Additional Q reads adapt to x and catalyst.
    let S=P0, qs=[];for(let j=0;j<n;j++)if(Q>>j&1)qs.push(j);
    let a=x&P0, v=(a+u)%Math.max(1,qs.length);
    for(let l=0;l<kextra;l++){let j=qs[v];S|=1<<j;qs.splice(v,1);v=((x>>j&1)+u+a)%Math.max(1,qs.length)}
    // Exact residual for every value on Q (some Q values already read).
    let g=0n;for(let y=0;y<=all;y++)if((y&~Q)===0)g|=BigInt(f(a|y))<<BigInt(y);
    // Catalyst is temporarily toggled by a function of the retained table.
    let mask=Number(g&3n), uc=u^mask,z=g.toString()+":"+uc;
    if(!groups.has(z))groups.set(z,{P:0,records:[],g,uc,Ssets:new Set()});
    let t=groups.get(z);t.P|=S;t.Ssets.add(S);t.records.push({x,u,S});
    check(Number((g>>BigInt(x&Q))&1n)===f(x));check((uc^mask)===u);stats.catalyst_checks++;
  }
  for(let t of groups.values()){
    stats.states++;let W=t.P&Q,B=Q&~t.P,A=t.P&~Q,r=rank(Array.from({length:n},(_,i)=>i).filter(i=>B>>i&1).map(i=>{let v=0;for(let [j,k] of edges){if(i===j&&A>>k&1)v|=1<<k;if(i===k&&A>>j&1)v|=1<<j}return v}));
    if(W)stats.nonzero_overlap_states++;if(t.Ssets.size>1)stats.variable_prefix_states++;
    let fibers=new Map(), seen=new Set();
    for(let {x,u,S} of t.records){check(!(S&B));check(!seen.has(x));seen.add(x);let w=x&W, a=x&A, coeff=0;
      for(let [i,j] of edges){if(B>>i&1&&a>>j&1)coeff^=1<<i;if(B>>j&1&&a>>i&1)coeff^=1<<j}
      if(!fibers.has(w))fibers.set(w,{coeff,count:0});let b=fibers.get(w);check(b.coeff===coeff);stats.coefficient_checks++;b.count++;
    }
    for(let b of fibers.values()){check(b.count<=2**(n-pop(W)-r));stats.fibers++}
    check(t.records.length<=2**(n-r));stats.rank_checks++;
  }
}
for(let n=3;n<=6;n++)for(let trial=0;trial<40;trial++){
  let edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(rnd(7)<3)edges.push([i,j]);
  let Q=1+rnd((1<<n)-2);stats.graphs++;for(let k=0;k<=Math.min(2,pop(Q));k++)run(n,edges,Q,k);
}
for(let d=1;d<=4;d++){let m=1<<d;for(let x=0;x<(1<<m)&&x<1024;x++)for(let j=0;j<m;j++){let scan=0;for(let i=0;i<m;i++)scan^=0*((x>>i)&1);check(scan===0);check(((x>>j)&1)===Math.floor(x/2**j)%2);stats.indexing_checks++}}
console.log(JSON.stringify(stats));
