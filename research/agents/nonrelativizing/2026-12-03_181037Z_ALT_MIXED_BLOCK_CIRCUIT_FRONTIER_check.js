// Mixed-block exponent ledger, exact integer regression.
function rec(g,e,widths) {
  for (const l of widths) e=Math.min(g*e,l===null?Infinity:e+l);
  return e;
}
function brute(g,e,widths) {
  if (!widths.length) return e;
  const [l,...rest]=widths;
  return Math.min(brute(g,g*e,rest),l===null?Infinity:brute(g,e+l,rest));
}
function* words(a,d) { if(!d){yield [];return;} for(const x of a) for(const y of words(a,d-1)) yield [x,...y]; }
let dpChecks=0, envelopeChecks=0, orderChecks=0, semanticChecks=0, unitChecks=0;
for(let g=1;g<=5;g++) for(let e=1;e<=5;e++) for(let d=0;d<=5;d++)
for(const w of words([0,1,3,8,null],d)) {
  const r=w.filter(x=>x===null).length, L=w.reduce((s,x)=>s+(x??0),0), z=rec(g,e,w);
  if(z!==brute(g,e,w)) throw Error('DP');
  dpChecks++;
  if(z>g**r*(e+L))throw Error('envelope');
  envelopeChecks++;
  const a=w.filter(x=>x!==null), long=w.filter(x=>x===null);
  if(rec(g,e,[...long,...a])>z||z>rec(g,e,[...a,...long]))throw Error('order');
  orderChecks++;
}
for(let t=0;t<256;t++)for(let i=0;i<3;i++)for(let q=0;q<2;q++)for(let x=0;x<8;x++) {
  const v0=(t>>(x&~(1<<i)))&1,v1=(t>>(x|(1<<i)))&1;
  const enumVal=q?(v0&v1):(v0|v1);
  let exists=false,all=true;
  for(let y=0;y<2;y++) {const v=!!((t>>((x&~(1<<i))|(y<<i)))&1);exists||=v;all&&=v;}
  if(enumVal!==Number(q?all:exists))throw Error('semantic');
  semanticChecks++;
}
for(let t=0;t<256;t++)for(let x=0;x<8;x++){
  let sat=true;
  for(let z=0;z<8;z++)if(!((t>>z)&1)){let clause=false;for(let i=0;i<3;i++)clause||=((z>>i)&1)!==((x>>i)&1);sat&&=clause;}
  if(Number(sat)!==((t>>x)&1))throw Error('template');
  unitChecks++;
}
const result={dpChecks,envelopeChecks,orderChecks,semanticChecks,unitChecks,example:{outerShort:rec(4,2,[null,...Array(12).fill(1)]),innerShort:rec(4,2,[...Array(12).fill(1),null])}};
console.log(JSON.stringify(result));