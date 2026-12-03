function runChecks(){
  let seed=0x51a7c0de;
  function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  function parity(v){let p=0;while(v){p^=1;v&=v-1;}return p;}
  function ev(f,x,n){return parity(f&(x|(1<<n)));}
  function rank(rows,n){const basis=Array(n).fill(0),one=1<<n;let r=0;for(let a of rows){for(let j=n-1;j>=0;j--){if(!(a&(1<<j)))continue;if(basis[j])a^=basis[j];else{basis[j]=a;r++;a=0;break;}}if(a&one)return null;}return r;}
  function valid(rows,x,n){return rows.every(r=>ev(r,x,n)===0);}
  // A layer [q,a0,b0,a1,b1] means state -> a_q*state XOR b_q.
  function evaluate(P,x,n){let s=P.init;for(const [q,a0,b0,a1,b1] of P.layers){s=ev(q,x,n)?(a1&s)^b1:(a0&s)^b0;}return s;}
  function compile(P,n){let R=[],offset=0,leaves=[];const one=1<<n;
    for(let i=P.layers.length-1;i>=0;i--){const [q,a0,b0,a1,b1]=P.layers[i];const a=(a0?one:0)^((a0^a1)?q:0),b=(b0?one:0)^((b0^b1)?q:0);
      if(rank([...R,a],n)!==null)leaves.push({rows:[...R,a],out:b^offset,guard:a});
      R.push(a^one);if(rank(R,n)===null)return leaves;
      offset^=b;
    }
    leaves.push({rows:R,out:offset^(P.init?one:0),guard:null});return leaves;
  }
  function count(Ps,targets,n){const fs=Ps.map(p=>compile(p,n));let total=0;function rec(i,R){if(i===fs.length){const r=rank(R,n);if(r!==null)total+=2**(n-r);return;}for(const l of fs[i]){const Q=[...R,...l.rows,l.out^(targets[i]?(1<<n):0)];if(rank(Q,n)!==null)rec(i+1,Q);}}rec(0,[]);return total;}
  function randomProg(n,L){return {init:rand(2),layers:Array.from({length:L},()=>[rand(1<<(n+1)),rand(2),rand(2),rand(2),rand(2)])};}
  function assert(v,msg){if(!v)throw Error(msg);}
  let exhaustive=0,random=0,points=0,counts=0,inverse=0,flat=0,hyperplanes=0;
  function check(P,n){const F=compile(P,n);assert(F.length<=n+1,'leaf bound');for(let x=0;x<1<<n;x++){const ls=F.filter(l=>valid(l.rows,x,n));assert(ls.length===1,'partition');assert(ev(ls[0].out,x,n)===evaluate(P,x,n),'output');points++;}}
  for(const qs of [[1,2,4],[3,1,11]])for(let code=0;code<4096;code++){let k=code;const layers=qs.map(q=>{let a=k&15;k>>>=4;return [q,a&1,(a>>1)&1,(a>>2)&1,(a>>3)&1];});check({init:code&1,layers},3);exhaustive++;}
  for(let j=0;j<1200;j++){const n=1+rand(8);check(randomProg(n,rand(35)),n);random++;}
  for(let j=0;j<500;j++){const n=1+rand(8),w=1+rand(4),Ps=Array.from({length:w},()=>randomProg(n,1+rand(25))),targets=Ps.map(()=>rand(2));let z=0;for(let x=0;x<1<<n;x++)if(Ps.every((p,i)=>evaluate(p,x,n)===targets[i]))z++;assert(z===count(Ps,targets,n),'intersection count');counts++;
    let rows=[];for(const p of Ps){const before=rank(rows,n),first=compile(p,n).find(l=>rank([...rows,...l.rows],n)!==null);assert(!!first,'flat leaf');rows=[...rows,...first.rows];assert(rank(rows,n)<=before+1,'one codim per program');}flat++;
  }
  for(let j=0;j<500;j++){const n=1+rand(8),L=rand(20),one=1<<n,gs=Array.from({length:L},()=>rand(2*one)),fs=Array.from({length:L+1},()=>rand(2*one)),P={init:0,layers:[[fs[L],1,0,1,1]]};
    for(let i=L-1;i>=0;i--){P.layers.push([fs[i],1,0,1,1],[gs[i],1,0,0,0],[fs[i],1,0,1,1]);}
    for(let x=0;x<one;x++){let i=gs.findIndex(g=>ev(g,x,n));if(i<0)i=L;assert(evaluate(P,x,n)===ev(fs[i],x,n),'reverse compiler');}inverse++;
  }
  for(let s=2;s<=5;s++){const n=2*s,one=1<<n;function ip(x){return parity((x&((1<<s)-1))&(x>>s));}
    for(let a=1;a<one;a++){const pivot=a&-a,free=Array.from({length:n},(_,j)=>1<<j).filter(v=>v!==pivot).map(v=>v^((a&v)?pivot:0));
      for(let c=0;c<2;c++){const base=c?pivot:0;let nonaffine=false;for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++)if(ip(base)^ip(base^free[i])^ip(base^free[j])^ip(base^free[i]^free[j]))nonaffine=true;assert(nonaffine,'IP hyperplane');hyperplanes++;}
    }
  }
  return {exhaustive,random,points,counts,inverse,flat,hyperplanes,discrepancies:0};
}
console.log(JSON.stringify(runChecks(), null, 2));
