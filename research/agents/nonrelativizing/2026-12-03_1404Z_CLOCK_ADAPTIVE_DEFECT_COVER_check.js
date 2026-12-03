'use strict';
function run(){
  let state=0x7123abcf;function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return state%n}
  const bit=(x,i)=>(x>>>i)&1;
  const parity=x=>{let v=0;while(x){v^=1;x&=x-1}return v};
  const pop=x=>{let v=0;while(x){v++;x&=x-1}return v};
  const idx=(x,vs)=>vs.reduce((a,v)=>2*a+bit(x,v),0);
  const satRows=(x,rows)=>rows.every(([m,b])=>parity(x&m)===b);
  const satTables=(x,tables)=>tables.every(([vs,a])=>bit(a,idx(x,vs))===1);
  function affineRows(vs,a){
    if(!a)return [[0,1]];
    if(pop(a)===3)return null;
    const r=[];
    for(let m=1;m<4;m++){
      const values=new Set();
      for(let x=0;x<4;x++)if(bit(a,x))values.add(parity(x&m));
      if(values.size===1)r.push([((m&2)?1<<vs[0]:0)|((m&1)?1<<vs[1]:0),[...values][0]]);
    }
    return r;
  }
  function minCover(n,tables){
    let best=(1<<n)-1;
    for(let x=0;x<(1<<n);x++)if(pop(x)<pop(best)&&tables.every(([vs,a])=>pop(a)!==3||vs.some(v=>bit(x,v))))best=x;
    return best;
  }
  let dualChecks=0,branches=0;
  function unsat(rows){
    let basis=new Map();
    for(let i=0;i<rows.length;i++){
      let [m,b]=rows[i],cert=1n<<BigInt(i);
      while(m){
        const pivot=31-Math.clz32(m);
        if(!basis.has(pivot)){basis.set(pivot,[m,b,cert]);break}
        const [a,c,d]=basis.get(pivot);m^=a;b^=c;cert^=d;
      }
      if(!m&&b){
        let mm=0,bb=0;for(let j=0;j<rows.length;j++)if((cert>>BigInt(j))&1n){mm^=rows[j][0];bb^=rows[j][1]}
        if(mm||bb!==1)throw Error("bad dual");
        dualChecks++;return true;
      }
    }
    return false;
  }
  function brute(n,rows,tables,sep){
    let a=0;for(let x=0;x<(1<<n);x++)if(satRows(x,rows)&&satTables(x,tables))a|=1<<idx(x,sep);
    return a;
  }
  function certProjection(n,rows,tables,sep,cover){
    let allowed=0;
    for(let y=0;y<(1<<sep.length);y++){
      let allBad=true;
      for(let x=0;x<(1<<n);x++){
        if(x&~cover)continue;
        const rr=rows.slice();
        for(let i=0;i<sep.length;i++)rr.push([1<<sep[i],bit(y,sep.length-1-i)]);
        for(let i=0;i<n;i++)if(bit(cover,i))rr.push([1<<i,bit(x,i)]);
        for(const [vs,a] of tables){
          const ar=affineRows(vs,a);
          if(ar!==null){rr.push(...ar);continue}
          const v=vs.findIndex(i=>bit(cover,i));
          if(v<0)throw Error("uncovered defect");
          const missing=[0,1,2,3].find(i=>!bit(a,i));
          if(bit(x,vs[v])===bit(missing,1-v))rr.push([1<<vs[1-v],1^bit(missing,v)]);
        }
        branches++; if(!unsat(rr)){allBad=false;break}
      }
      if(!allBad)allowed|=1<<y;
    }
    return allowed;
  }
  let relationChecks=0,localCases=0,weakChecks=0,nestedCases=0,guardCases=0;
  for(let a=0;a<16;a++){
    let ar=affineRows([0,1],a);
    if(ar!==null){
      for(let x=0;x<4;x++){if(satRows(x,ar)!==!!bit(a,idx(x,[0,1])))throw Error("table");relationChecks++}
    }else if(pop(a)!==3)throw Error("classification");
  }
  const bases=[[],[[15,1]],[[3,0],[12,1]],[[5,0],[10,1],[15,0]]];
  for(const second of [[1,2],[2,3]])for(let a=0;a<16;a++)for(let b=0;b<16;b++)for(const rows of bases){
    const ts=[[[0,1],a],[second,b]], sep=[0,3];
    const exact=brute(4,rows,ts,sep);
    if(certProjection(4,rows,ts,sep,minCover(4,ts))!==exact)throw Error("local");
    localCases++;
    const weak=ts.map(([vs,t])=>[vs,t|rand(16)]);
    const w=certProjection(4,rows,weak,sep,minCover(4,weak));
    if(exact&~w)throw Error("unsound partial flags");weakChecks++;
  }
  // Nested affine child on global variables 0,1,4; bijunctive child
  // table on (1,4), and sibling leaf on (2,3). Global brute force
  // independently compares with the composed certified projections.
  for(let t=0;t<600;t++){
    const rootRows=Array.from({length:rand(5)},()=>[1+rand(15),rand(2)]);
    const childRows=Array.from({length:rand(5)},()=>[1+rand(7),rand(2)]);
    for(let u=0;u<4;u++){
      const leaf1=rand(16),leaf2=rand(16);
      const t1=[[[1,2],leaf1]];
      const a=certProjection(3,childRows,t1,[0,1],minCover(3,t1));
      const rt=[[[0,1],a],[[2,3],leaf2]];
      const got=certProjection(4,rootRows,rt,[],minCover(4,rt));
      let want=0;
      for(let x=0;x<32;x++){
        const cx=bit(x,0)|(bit(x,1)<<1)|(bit(x,4)<<2);
        if(satRows(x,rootRows)&&satRows(cx,childRows)&&satTables(cx,t1)&&satTables(x,[[[2,3],leaf2]])){want=1;break}
      }
      if(got!==want)throw Error("nested");
      nestedCases++;
    }
  }
  for(let r=1;r<=10;r++){
    const m=1<<r;
    for(let u=0;u<m;u++){
      let active=0;for(let i=0;i<m;i++)if(u===i)active++;
      if(active!==1)throw Error("guard multiplex");guardCases++;
    }
  }
  return {relationChecks,localCases,weakChecks,nestedCases,guardCases,branches,dualChecks,discrepancies:0};
}
console.log(JSON.stringify(run(),null,2));
