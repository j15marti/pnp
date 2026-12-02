"use strict";
function checkK4(){
  let state=0x9e3779b9;
  function rnd(){state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0}
  function pc(x){let c=0;for(x>>>=0;x;x=(x&(x-1))>>>0)c++;return c}
  function assert(x,msg){if(!x)throw Error(msg)}
  function basis(cols,r){let b=Array(r).fill(0),w=Array(r).fill(0),ker=[];
    for(let i=0;i<cols.length;i++){let x=cols[i],m=1<<i;for(let j=r-1;j>=0;j--)if(x&(1<<j)){if(b[j]){x^=b[j];m^=w[j]}else{b[j]=x;w[j]=m;break}}if(!x)ker.push(m)}
    return {b,w,ker,rank:b.filter(Boolean).length};
  }
  function solve(bs,a){let m=0;for(let j=bs.b.length-1;j>=0;j--)if(a&(1<<j)){if(!bs.b[j])return null;a^=bs.b[j];m^=bs.w[j]}return m}
  function span(ker){let a=[0];for(const u of ker){const n=a.length;for(let i=0;i<n;i++)a.push(a[i]^u)}return a}
  function word(cols,beta){let y=0;for(let i=0;i<cols.length;i++)if(pc(cols[i]&beta)%2)y|=1<<i;return y}
  let stats={cases:0,exactHitting:0,balancedCuts:0,fourier:0,rows:[]};
  for(const t of [8,10,12,16,20,24,28]){
    let r=t/2, best=null;
    for(let trial=0;trial<(t<=12?25:12);trial++){
      const cols=Array.from({length:t},()=>rnd()&((1<<r)-1)), y=rnd()&((1<<t)-1);
      const bs=basis(cols,r), k=span(bs.ker);
      let e=t;for(let b=0;b<1<<r;b++)e=Math.min(e,pc(word(cols,b)^y));
      let ds=k.filter(x=>x&&pc(x&y)%2),d=Math.min(t+1,...k.filter(Boolean).map(pc)),c=Math.min(t+1,...ds.map(pc));
      assert((e===0)===(ds.length===0),"inconsistency identity");
      if(ds.length){assert(e*c>=c,"positive e");assert(ds.every(x=>pc(x)>=d),"dependency length")}
      if(t<=12){
        let hit=t;for(let m=0;m<1<<t;m++){let n=pc(m);if(n<hit&&ds.every(x=>x&m))hit=n}
        assert(hit===e,"hitting equality");stats.exactHitting++;
        for(let q=0;q<3;q++){
          let a=rnd()&((1<<r)-1),part=solve(bs,a),F=0n;
          if(part!==null)for(const u of k){let m=u^part;F+=3n**BigInt(t-pc(m))*(pc(m&y)%2?-1n:1n)}
          let diff=0n;for(let b=0;b<1<<r;b++)diff+=(pc(b&a)%2?-1n:1n)*(1n<<BigInt(t-pc(word(cols,b)^y)));
          assert((diff<<BigInt(t))===(F<<BigInt(r)),"Fourier identity");stats.fourier++;
        }
      }
      let cut=null;
      if(t<=16){cut=t;for(let m=0;m<1<<t;m++){let a=pc(m);if(a<Math.ceil(t/3)||t-a<Math.ceil(t/3))continue;let l=[],u=[];for(let j=0;j<t;j++)(m&(1<<j)?l:u).push(cols[j]);cut=Math.min(cut,basis(l,r).rank+basis(u,r).rank-bs.rank);stats.balancedCuts++}}
      let rec={t,rank:bs.rank,e,dualDistance:d,minConflict:ds.length?c:null,balancedCutMin:cut,cols,y};
      if(ds.length&&(!best||e*c>best.e*best.minConflict))best=rec;
      stats.cases++;
    }
    stats.rows.push(best);
  }
  return stats;
}
console.log(JSON.stringify(checkK4(),null,2));
