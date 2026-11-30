function main() {
  const rows=[];
  const energy=(F,w)=>F.reduce((s,c)=>s+Number(!c.some(l=>l>0?((w>>(l-1))&1):!((w>>(-l-1))&1))),0);
  for(const n of [9,12,15]){
    const F=[];
    for(let i=0;i<n;i++) F.push([i+1,-((i+1)%n+1),-((i+2)%n+1)]);
    F.push([1,2,4],[3,5,8],[6,7,9]);for(let i=10;i<=n;i+=3)F.push([i,i+1,i+2]);
    const cnt=new Map();for(const c of F){if(new Set(c.map(Math.abs)).size!==3)throw Error("width");for(const l of c)cnt.set(l,(cnt.get(l)||0)+1)}
    for(let i=1;i<=n;i++)if(cnt.get(i)!==2||cnt.get(-i)!==2)throw Error("balance");
    let root=0,yes=0,no=0,no1=0,dmin=n+1,pathMoves=0;
    const all=(1<<n)-1;
    for(let w=0;w<=all;w++){
      const e=energy(F,w), y=all^w;
      if((y&7)===0)yes+=+(e===0);
      if((y&7)===4){no+=+(e===0);no1+=+(e===1)}
      if(e!==0)continue;
      root++;
      if(y===0)continue;
      const target=Array.from({length:n},(_,i)=>i).filter(i=>y&(1<<i));
      dmin=Math.min(dmin,target.length);
      const rem=new Set(target);let cur=all;
      const succ=i=>[(i+1)%n,(i+2)%n];
      function flip(v){cur^=1<<v;rem.delete(v);pathMoves++;if(energy(F,cur)>1)throw Error("barrier")}
      while(rem.size){
        const v=[...rem].find(i=>succ(i).some(j=>!(cur&(1<<j))));
        if(v!==undefined){flip(v);continue;}
        let u=rem.values().next().value;const trace=[],pos=new Map();
        while(!pos.has(u)){pos.set(u,trace.length);trace.push(u);u=succ(u).find(j=>rem.has(j));if(u===undefined)throw Error("no support")}
        const cyc=trace.slice(pos.get(u));flip(cyc[0]);for(let i=cyc.length-1;i>=1;i--)flip(cyc[i]);
      }
      if(cur!==w)throw Error("reconstruct");
    }
    const expect=n===9?14:1+41*3**(n/3-4);
    if(root!==expect||yes!==1||no!==0||no1<1||dmin<Math.ceil(n/2))throw Error("count");
    rows.push({n,words:all+1,root,yes,no,no1,dmin,pathMoves});
  }
  return rows;
}
console.log(JSON.stringify(main(),null,2));
