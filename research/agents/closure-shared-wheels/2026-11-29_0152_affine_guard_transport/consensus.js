function consensus(F,cap=6000000){
 const C={scans:0,hull:0,xor:0,checks:0},vars=[...new Set(F.flatMap(f=>f.v))].sort((a,b)=>a-b),pos=new Map(vars.map((x,i)=>[x,i])),n=vars.length+1,top=1n<<BigInt(n-1);
 const parity=x=>{let b=0;while(x){x&=x-1;b^=1}return b};
 const bits=Array.from({length:n},(_,i)=>1n<<BigInt(i));
 function basis(rows,reverse=false){let M=new Map();for(let a of rows){while(a){let b=reverse?1n<<BigInt(a.toString(2).length-1):a&(-a);C.xor++;if(M.has(b))a^=M.get(b);else{M.set(b,a);break}}}return M}
 function reduce(a,M){while(a){let b=a&(-a);C.xor++;if(!M.has(b))return a;a^=M.get(b)}return 0n}
 function nulls(rows){let M=basis(rows), piv=[...M.keys()].sort((a,b)=>a>b?-1:1),out=[];for(let b of bits)if(!M.has(b)){let a=b;for(let p of piv){let v=a&M.get(p),q=0;while(v){v&=v-1n;q^=1}C.xor++;if(q)a|=p}out.push(a)}return out}
 function local(F,R){let rows=[];for(let i=0;i<F.length;i++){let v=F[i].v,r=R[i];if(!r.length)return [top];for(let m=1;m<(1<<v.length);m++){let b=parity(r[0]&m);if(r.every(w=>{C.hull++;return parity(w&m)===b})){let a=b?top:0n;v.forEach((x,j)=>{if(m&(1<<j))a|=bits[pos.get(x)]});rows.push(a)}}}return rows}
 function gac(i,w){let d=new Map(i<0?[]:F[i].v.map((x,j)=>[x,(w>>j)&1])),R=F.map(f=>f.r),change=true;while(change){change=false;for(let k=0;k<F.length;k++){let v=F[k].v,r=R[k].filter(w=>{C.scans++;return v.every((x,j)=>!d.has(x)||d.get(x)===((w>>j)&1))});if(!r.length)return null;R[k]=r;for(let j=0;j<v.length;j++)if(!d.has(v[j])){let b=(r[0]>>j)&1;if(r.every(w=>((w>>j)&1)===b)){d.set(v[j],b);change=true}}}}return R}
 let root=local(F,gac(-1,0)),W=basis(root),start=W.size,baseRows=W.size,records=[],outputs=[];
 // Maintain rank of globally valid equations in original representative coordinates.
 let order=F.map((f,i)=>i).filter(i=>F[i].r.length>1).sort((a,b)=>F[a].r.length-F[b].r.length||F[b].v.length-F[a].v.length||a-b);
 for(let i of order){
  if(C.scans+C.hull+C.xor>cap)break;
  let Z=[],leaves=[],liveRows=[];
  for(let w of F[i].r){let R=gac(i,w);if(!R){leaves.push({w,kind:"GAC"});continue}let rows=local(F,R),B=basis(rows);if(!reduce(top,B)){leaves.push({w,kind:"GE"});continue}let ns=nulls(rows);Z.push(...ns);liveRows.push(rows);leaves.push({w,kind:"LIVE",rank:B.size})}
  if(!Z.length){records.push({i,leaves,terminal:true});return {decision:"UNSAT",vars,baseRows,rank:W.size,C,records,outputs}}
  let intersection=nulls(Z),gained=[];
  for(let a of intersection)if(reduce(a,W)){
   // Independently check row-space membership using a rank comparison with opposite pivots.
   for(let rows of liveRows){C.checks++;if(basis(rows,true).size!==basis([...rows,a],true).size)throw Error("consensus replay")}
   const row={ports:vars.filter((_,j)=>Boolean(a&bits[j])),rhs:Boolean(a&top)?1:0};gained.push(row);outputs.push({i,...row});W=basis([...W.values(),a])
  }
  records.push({i,scope:F[i].v,owners:F[i].o,leaves,intersectionRank:intersection.length,gained});
  if(gained.length)break
 }
 return {decision:"UNKNOWN",vars,baseRows,rank:W.size,C,records,outputs}
}
const fs=require("fs");console.log(JSON.stringify(JSON.parse(fs.readFileSync(process.argv[2],"utf8")).filter(z=>z.projection&&z.id!=="CONTROL-SAT").map(z=>({id:z.id,auth:z.auth,...consensus(z.projection.chart)}))));