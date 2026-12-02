// Run with node. Finite exact games, no SAT runtime claims.
const sets=[0,1,2,3],img=(R,A)=>{let B=0;for(let s=0;s<2;s++)for(let t=0;t<2;t++)if((A>>s&1)&&(R>>(2*s+t)&1))B|=1<<t;return B};
let oneLevelComparisons=0;
for(let R=0;R<16;R++)for(let S=0;S<16;S++)for(let A of sets)for(let B of sets){
 const eq=img(S,img(R,A))===B;
 const banks=sets.flatMap(C=>sets.map(D=>({C,D,ok:img(R,A)===C&&img(S,C)===D})));
 const ePos=banks.some(b=>b.ok&&b.D===B),eNeg=banks.some(b=>b.ok&&b.D!==B);
 const uPos=banks.every(b=>[0,1].every(t=>!b.ok||((b.D>>t&1)===(B>>t&1)))),uNeg=banks.every(b=>!b.ok||b.D!==B);
 if(ePos!==eq||uPos!==eq||eNeg===eq||uNeg===eq)throw Error("one level discrepancy");oneLevelComparisons+=4;
}
const memo=new Map();
function game(rels,A,B,sign,ex,F){
 const key=[rels.join(","),A,B,+sign,+ex,F.join(",")].join("|");
 if(memo.has(key))return memo.get(key);
 let v;
 if(rels.length===1)v=(img(rels[0],A)===B)===sign;
 else{
 const m=rels.length/2|0,lo=rels.slice(0,m),hi=rels.slice(m),banks=F.flatMap(C=>F.map(D=>[C,D]));
 v=ex?banks.some(([C,D])=>((D===B)===sign)&&game(lo,A,C,true,false,F)&&game(hi,C,D,true,false,F)):
 banks.every(([C,D])=>((D===B)===sign)||game(lo,A,C,false,true,F)||game(hi,C,D,false,true,F));
 }
 memo.set(key,v);return v;
}
let recursiveComparisons=0;
for(let j=0;j<256;j++){const rels=[j&15,(j>>4)&15,(j*7+3)&15,(j*11+1)&15];
 for(let A of sets)for(let B of sets)for(let sign of [true,false])for(let ex of [true,false]){
 const eq=rels.reduce((a,R)=>img(R,a),A)===B;
 if(game(rels,A,B,sign,ex,sets)!==(eq===sign))throw Error("recursive discrepancy");recursiveComparisons++;
 }}
memo.clear();
let anchoredComparisons=0,anchoredNotClosedComparisons=0,unanchoredUniversalFirstFailures=0;
for(let j=0;j<256;j++)for(let rels of [[j&15,j>>4],[j&15,j>>4,(j*7+3)&15,(j*11+1)&15]])for(let A of sets){
 let actual=[A];for(let R of rels)actual.push(img(R,actual.at(-1)));
 for(let mask=1;mask<16;mask++){
 const F=sets.filter(s=>mask>>s&1);if(!actual.every(s=>F.includes(s)))continue;
 const notClosed=rels.some(R=>F.some(s=>!F.includes(img(R,s))));
 for(let B of sets)for(let sign of [true,false])for(let ex of [true,false]){
 const expected=(actual.at(-1)===B)===sign;
 if(game(rels,A,B,sign,ex,F)!==expected)throw Error("anchored discrepancy");
 anchoredComparisons++;if(notClosed)anchoredNotClosedComparisons++;
 }
 if(notClosed)for(let S of F)for(let B of sets){
 const expected=rels.reduce((a,R)=>img(R,a),S)===B;
 if(game(rels,S,B,true,false,F)!==expected)unanchoredUniversalFirstFailures++;
 }
 }}
let essentialBitTests=0;
for(let m=2;m<=10;m++){
 const w=m+2;
 const f=x=>{let a=x>>(w-1)&1,z=x>>1&((1<<m)-1),p=0;for(let i=0;i<m;i++)p^=z>>i&1;return a?((a<<(w-1))|(z<<1)|p):x};
 let A0=[],A1=[];for(let x=0;x<1<<w;x++)(x>>(w-1)?A1:A0).push(x);
 const S0=new Set(A0.map(f)),S1=new Set(A1.map(f));
 if(S0.size!==A0.length||!A0.every(x=>S0.has(x))||S1.size!==A1.length/2)throw Error("control");
 for(let i=0;i<w;i++){if(![...S1].some(x=>!S1.has(x^(1<<i))))throw Error("missing essential bit");essentialBitTests++;}
}
console.log(JSON.stringify({oneLevelComparisons,recursiveComparisons,anchoredComparisons,anchoredNotClosedComparisons,unanchoredUniversalFirstFailures,essentialBitTests,discrepancies:0}));
