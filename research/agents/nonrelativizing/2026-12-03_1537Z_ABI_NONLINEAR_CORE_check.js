// ABI-NCI-1 exact finite tests; run with Node.js.
console.log(JSON.stringify((function checker(){
function eq(a,b){if(a!==b)throw Error("Mismatch "+String(a)+" != "+String(b))}
let seed=271828183;
function rand(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
function parity(x){let v=0;while(x){v^=1;x&=x-1;}return v;}
function echelon(rows,n){
  const b=Array(n).fill(null);let rank=0;
  for(const row of rows){
    let [a,v]=row;
    for(let i=n-1;i>=0;i--)if((a>>>i)&1){
      if(b[i]){a^=b[i][0];v^=b[i][1];}
      else{b[i]=[a,v];rank++;a=0;v=0;break;}
    }
    if(v)return {ok:false,rank,b};
  }
  return {ok:true,rank,b};
}
function reduce(a,v,b,n){
  for(let i=n-1;i>=0;i--)if(((a>>>i)&1)&&b[i]){a^=b[i][0];v^=b[i][1];}
  return [a,v];
}
function exact(n,holes){
  let E=[],pending=holes.slice(),forced=0;
  while(true){
    const base=echelon(E,n);eq(base.ok,true);
    const next=[];let changed=false;
    for(let j=0;j<pending.length;j++){
      const h=pending[j],test=echelon(E.concat(h),n);
      if(!test.ok)continue;
      const d=test.rank-base.rank;
      if(d===0)return {count:0n,forced,maxGroup:0,groups:0};
      if(d===1){
        const row=h.find(([a,v])=>reduce(a,v,base.b,n)[0]!==0);
        eq(!!row,true);E.push([row[0],row[1]^1]);forced++;
        pending=next.concat(pending.slice(j+1));changed=true;break;
      }
      next.push(h);
    }
    if(!changed){pending=next;break;}
  }
  const base=echelon(E,n);
  const piv=Array(n).fill(null);let d=0;
  const supports=[];
  for(const h of pending){
    let supp=0;
    for(const row of h){
      let [a]=reduce(row[0],row[1],base.b,n);let coord=0;
      for(let i=n-1;i>=0;i--)if((a>>>i)&1){
        if(piv[i]){a^=piv[i][0];coord^=piv[i][1];}
        else{const bit=1<<d++;piv[i]=[a,coord^bit];coord=bit;a=0;break;}
      }
      eq(a,0);supp|=coord;
    }
    eq(!!supp,true);supports.push(supp);
  }
  const parent=Array.from({length:d},(_,i)=>i);
  function root(i){while(parent[i]!==i)i=parent[i];return i;}
  for(const s of supports){
    const bits=Array.from({length:d},(_,i)=>i).filter(i=>(s>>>i)&1);
    for(const i of bits)parent[root(i)]=root(bits[0]);
  }
  const groups=new Map();
  for(let j=0;j<pending.length;j++){
    const i=31-Math.clz32(supports[j]&-supports[j]),r=root(i);
    if(!groups.has(r))groups.set(r,[]);
    groups.get(r).push(pending[j]);
  }
  let count=1n<<BigInt(n-base.rank-d),maxGroup=0;
  for(const [r,hs] of groups){
    const dg=parent.filter((_,i)=>root(i)===r).length;
    maxGroup=Math.max(maxGroup,hs.length);
    let local=0n;
    for(let s=0;s<2**hs.length;s++){
      const rows=E.slice();
      for(let j=0;j<hs.length;j++)if((s>>>j)&1)rows.push(...hs[j]);
      const z=echelon(rows,n);
      if(z.ok){const term=1n<<BigInt(dg-z.rank+base.rank);local+=parity(s)?-term:term;}
    }
    eq(local>=0n,true);count*=local;
  }
  return {count,forced,maxGroup,groups:groups.size};
}
function brute(n,holes){
  let c=0n;
  for(let x=0;x<2**n;x++)if(holes.every(h=>!h.every(([a,b])=>parity(a&x)===b)))c++;
  return c;
}
let comparisons=0,forced=0,split=0,zeros=0,largest=0;
function check(n,h,expected){
  const z=exact(n,h);eq(z.count,expected===undefined?brute(n,h):expected);
  comparisons++;forced+=z.forced;split+=+(z.groups>1);zeros+=+(z.count===0n);largest=Math.max(largest,z.maxGroup);return z;
}
for(let trial=0;trial<2400;trial++){
  const n=1+rand(7),f=rand(4),m=rand(8),raw=[];
  for(let j=0;j<m;j++){
    const h=[];for(let i=0,rr=rand(5);i<rr;i++)h.push([rand(2**n),rand(2**f),rand(2)]);
    raw.push(h);
  }
  for(let x=0;x<2**f;x++)check(n,raw.map(h=>h.map(([a,b,v])=>[a,v^parity(b&x)])));
}
const control=Array.from({length:10},(_,i)=>[[1<<(2*i),0],[1<<(2*i+1),0]]);
const independent=check(20,control,3n**10n);eq(independent.groups,10);eq(independent.maxGroup,1);
const chain=[[[1,0]],...Array.from({length:9},(_,i)=>[[1<<i,1],[1<<(i+1),0]])];
const chainResult=check(10,chain,1n);eq(chainResult.forced,10);
let gadgetChecks=0;
for(let signs=0;signs<8;signs++)for(let x=0;x<8;x++){
  const a=((x^signs)&1),b=((x^signs)>>>1)&1,c=((x^signs)>>>2)&1;
  const holes=[[[1,1],[8,1]],[[1,0],[2^8,0]],[[8,1],[4,0]]];
  const h=holes.map(H=>H.map(([u,v])=>[u,v^parity(u&signs)]));
  let caux=0;
  for(let z=0;z<2;z++)if(h.every(H=>!H.every(([u,v])=>parity(u&(x|(z<<3)))===v)))caux++;
  eq(caux,+(a||b||c));gadgetChecks++;
}
return {comparisons,forced,split,zeros,largest,gadgetChecks,independent:{...independent,count:String(independent.count)},chain:{...chainResult,count:String(chainResult.count)}};
})()));
