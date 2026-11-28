// node mixed-tags.js iterated-period.js
const {saturate,mixed,matchSupport,verifySelection,brute}=require(require("node:path").resolve(process.argv[2]));const sha=s=>require("node:crypto").createHash("sha256").update(s).digest("hex");
function build(q,yes){
 const F=mixed(q,true),k=BigInt(q+1),mask=(1n<<BigInt(q))-1n;
 for(let i=0;i<2*q;i++){
  const j=i>>1,t=(1n<<BigInt(j))^(1n<<BigInt((j+1)%q));
  F.rows[i]=F.rows[i].flatMap(e=>{const x=BigInt("0x"+e.v),tag=x&mask,z=x^(tag<<k);return i%2?[{j:e.j,v:z.toString(16)}]:[{j:e.j,v:z.toString(16)},{j:e.j,v:(z^(t<<k)).toString(16)}]});
 }
 F.dimension=2*q+1;F.target=(mask^((mask^(yes?0n:1n))<<k)).toString(16);
 return F
}
function run(q,yes){
 const F=build(q,yes),M=matchSupport(F);if(M.status!=="chart")throw Error("chart");
 const D=M.dict.map(m=>[...m.keys()]),mask=(1n<<BigInt(q+1))-1n;
 const tagless=saturate(D.map(S=>S.map(x=>x&mask)),BigInt("0x"+F.target)&mask,20000000);
 const z=saturate(D.slice().reverse(),BigInt("0x"+F.target),30000000);
 let witness=null,checked=false;
 if(z.status==="YES"){witness=z.selection.slice().reverse().flatMap((x,i)=>M.dict[i].get(BigInt("0x"+x)));checked=verifySelection(F,witness)}
 else { // independent NO check: every supported option has even tag XOR private parity; cross-block options cannot occur
 const k=BigInt(q+1),mask=(1n<<BigInt(q))-1n;
 function parity(x){let v=0;while(x){v^=1;x&=x-1n}return v}
 checked=F.rows.every((r,i)=>r.every(e=>{const a=i>>1,b=e.j>>1;if(b<a)return false;if(b>a)return true;const v=BigInt("0x"+e.v);return parity((v>>k)^(v&mask))===0}))&&parity((BigInt("0x"+F.target)>>k)^(BigInt("0x"+F.target)&mask))===1;
 }
 if(!checked||(z.status==="YES")!==yes)throw Error("wrong answer "+JSON.stringify(z));
 if(q<=4&&brute(F).yes!==yes)throw Error("brute");
 return {q,yes,format:F.format,sha:sha(JSON.stringify(F)+"\n"),N:(JSON.stringify(F)+"\n").length*8,status:z.status,checked,rank:z.periodRank,passes:z.passes.length,options:F.rows.reduce((s,r)=>s+r.length,0),removed:M.removed,tagless:tagless.status,events:z.events,arcs:M.arcs,witness}
}
for(const q of [2,4,8,16,32,64])for(const yes of [true,false])console.log(JSON.stringify(run(q,yes)));
