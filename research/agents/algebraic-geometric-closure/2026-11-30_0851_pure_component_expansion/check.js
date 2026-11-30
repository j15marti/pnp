function verify(){
const F=[[1,-3,4],[2,-4,5],[2,3,-5],[3,4,5],[-3,-4,-5],[1,-6,7],[-2,-7,8],[-2,6,-8],[6,7,8],[-6,-7,-8],[-1,-10,11],[9,-11,12],[9,10,-12],[10,11,12],[-10,-11,-12],[-1,-13,14],[-9,-14,15],[-9,13,-15],[13,14,15],[-13,-14,-15]];
const G=F.map((c,i)=>c.map(l=>((i===0&&[3,4].includes(Math.abs(l)))||(i===4&&[4,5].includes(Math.abs(l)))||(i===3&&[3,5].includes(Math.abs(l))))?-l:l));
const assert=(p)=>{if(!p)throw Error("assert")}, truth=(l,x)=>((x>>(Math.abs(l)-1))&1)===Number(l>0), occ=(c,x)=>c.reduce((a,l)=>a+Number(truth(l,x)),0);
let rows=[],checks=0;
for(const [C,a] of [[F,0],[G,8]]){
 let p=C.filter(c=>[0,3].includes(occ(c,a))),s=C.length-p.length, min=100,sat=0,H={};
 for(let x=0;x<32768;x++){let M=0,E=0,t=0,cut=0,pureM=0;
 for(const c of C){let j=occ(c,x);M+=Number(j===1||j===2);E+=Number(j===0);t+=Number(j%2===0)}
 for(const c of p){let j=occ(c,x);pureM+=Number(j===1||j===2);for(let i=0;i<3;i++)for(let k=i+1;k<3;k++){let u=Math.abs(c[i])-1,v=Math.abs(c[k])-1;cut+=((x^a)>>u&1)!==((x^a)>>v&1)}}
 assert(cut===2*pureM&&cut<=2*M&&4*E===30-2*M+t);
 min=Math.min(min,M);sat+=Number(E===0);if(M===s)H[E]=(H[E]||0)+1;checks++}
 assert(min===s);rows.push({s,sat,H});
}
assert(rows[0].sat===0&&rows[1].sat===192);
return {checks,rows};
}
console.log(JSON.stringify(verify(),null,2));