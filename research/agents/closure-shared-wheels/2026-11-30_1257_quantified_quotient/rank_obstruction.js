"use strict";
const C=[[6,-3,5],[1,-4,-2],[-6,-4,3],[1,-2,5],[-1,3,-5],[4,2,-6],[6,4,-3],[2,-1,-5]];
function check(){
 let pos=Array(6).fill(0),neg=pos.slice(),keys=new Set;
 for(let c of C){if(new Set(c.map(Math.abs)).size!==3)throw Error("repetition");let s=c.slice().sort((a,b)=>a-b).join(",");if(keys.has(s))throw Error("duplicate");keys.add(s);for(let v of c)(v>0?pos:neg)[Math.abs(v)-1]++}
 if(!pos.every(v=>v===2)||!neg.every(v=>v===2))throw Error("not balanced");
 const S=Array.from({length:64},(_,i)=>i).filter(x=>C.every(c=>c.some(v=>((x>>(Math.abs(v)-1))&1)^(v<0?1:0))));
 let directions=[1,3,8,16,35,44],span=new Set([0]);for(let a of directions)for(let x of [...span])span.add(x^a);
 if(S.length!==21||span.size!==64||!S.includes(0)||!directions.every(x=>S.includes(x)))throw Error("rank or cardinality");
 let periods=[];for(let h=0;h<64;h++)if(S.every(x=>S.includes(x^h)))periods.push(h);
 if(periods.length!==1||periods[0]!==0)throw Error("period");
 let local=[];for(let mask=0;mask<64;mask++){let possible=new Set(S.map(x=>x&mask));let size=1<<mask.toString(2).replace(/0/g,"").length;local.push(possible.size===size)}
 const row=(q,ids)=>q+" "+ids.join(" ")+" 0\n";
 let controls=[];
 for(let b of [1,2,4,8,16,32,64,128,256]){
  let n=6*b,m=8*b,u=[],e=[],clauses=[];
  for(let i=0;i<b;i++){u.push(6*i+1);for(let j=2;j<=6;j++)e.push(6*i+j);for(let c of C)clauses.push(c.map(v=>Math.sign(v)*(Math.abs(v)+6*i)))}
  let qdimacs="p cnf "+n+" "+m+"\n"+row("a",u)+row("e",e)+clauses.map(c=>c.join(" ")+" 0\n").join("");
  if(!local[1])throw Error("expected local game true");
  controls.push({b,n,m,N_ascii_bits:8*qdimacs.length,log2_table:n,sat_count_bits:(21n**BigInt(b)).toString(2).length,positive:true});
 }
 return {C,models:S,rank:6,periods,local_universal_masks_true:local.filter(Boolean).length,controls};
}
console.log(JSON.stringify(check(),null,2));
