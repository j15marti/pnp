function check(){
let counts={tables:0,requestMasks:0,majorityTriples:0,hardTableTests:0,energyPatterns:0,qbfTables:0,localNumeric:0};
const assert=(v,msg)=>{if(!v)throw Error(msg)};
function profiles(b,strict){let a=[0];for(let i=0;i<b;i++){a=a.flatMap(v=>(strict?[1,2]:[0,1,2]).map(k=>v|(k<<(2*i))))}return a}
function test(b,P){
 counts.tables++;
 const valid=m=>P.some(p=>(p&m)===m), L=2*b;
 let U=0;for(let i=0;i<L;i++)if(valid(1<<i))U|=1<<i;
 let bad=[];for(let i=0;i<L;i++)for(let j=i+1;j<L;j++)if(!valid((1<<i)|(1<<j)))bad.push((1<<i)|(1<<j));
 const relax=m=>P.length>0&&(m&~U)===0&&!bad.some(v=>(m&v)===v);
 let defect=null;
 for(let m=0;m<(1<<L);m++){counts.requestMasks++;assert(!valid(m)||relax(m),"unsound relaxation");if(relax(m)&&!valid(m))defect=m}
 let witness=null;
 outer:for(const a of P)for(const c of P)for(const d of P){counts.majorityTriples++;let m=(a&c)|(a&d)|(c&d);if(!valid(m)){witness=m;break outer}}
 assert((defect!==null)===(witness!==null),"majority mismatch");
 if(witness!==null){counts.hardTableTests++;let B=witness;for(let i=0;i<L;i++)if((B&(1<<i))&&!valid(B^(1<<i)))B^=1<<i;
 let bits=[];for(let i=0;i<L;i++)if(B&(1<<i))bits.push(1<<i);assert(bits.length>=3,"small conflict");assert(!valid(B)&&bits.every(v=>valid(B^v)),"not minimal");
 let pin=bits.slice(3).reduce((a,c)=>a|c,0);
 for(let f=0;f<8;f++){let req=bits.slice(0,3).filter((_,i)=>f&(1<<i));let min=Infinity;for(const p of P)if((p&pin)===pin)min=Math.min(min,req.filter(v=>(p&v)===0).length);
 assert(min===(f===7?1:0),"energy");assert(relax(pin|req.reduce((a,c)=>a|c,0)),"pair relaxation");counts.energyPatterns++}
 }}
 for(const [b,strict] of [[2,false],[3,true]]){let P=profiles(b,strict);for(let i=0;i<(1<<P.length);i++)test(b,P.filter((_,j)=>i&(1<<j)))}
 let seed=321723;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
 for(let i=0;i<180;i++){let b=3+i%3;let P=profiles(b,false);let k=1+rand()%15;let chosen=new Set();for(let j=0;j<k;j++)chosen.add(P[rand()%P.length]);test(b,[...chosen])}
 // All predicates on two universal bits and one existential bit.
 for(let F=0;F<256;F++){let P=[];let Q=true;for(let a=0;a<4;a++){let win=!!((F>>(2*a))&3);Q&&=win;for(let s=0;s<8;s++)if(s!==7||win){let bits=a|(s<<2),p=0;for(let i=0;i<5;i++)p|=(1<<((2*i)+((bits>>i)&1)));P.push(p)}}
 let valid=m=>P.some(p=>(p&m)===m);let full=profiles(5,true);assert(full.every(p=>valid(p))===Q,"QBF reduction");for(let i=0;i<10;i++)for(let j=i+1;j<10;j++)if((i>>1)!==(j>>1))assert(valid((1<<i)|(1<<j)),"pair missing");counts.qbfTables++}
 // Native strict-order, sign-pair and rail-to-port constraints.
 for(let x=3;x<=5;x++)for(let a=1;a<=x;a++)for(let b=1;b<=x;b++)for(let z=1;z<=x;z++){assert(((a>b||a>z)&&(b<a||b<z))===(a>b),"strict order");counts.localNumeric++}
 for(let t=0;t<2;t++)for(let w=1;w<=3;w++)for(let z=1;z<=3;z++){let lp=1+t,lm=2-t;let ok=(2>w||2>z)&&(2<w||2<z)&&(2>w||2>lm)&&(2>z||2>lp);assert(ok===(w===(t?3:1)&&z===(t?1:3)),"port");counts.localNumeric++}
 for(let lp=1;lp<=3;lp++)for(let lm=1;lm<=3;lm++)for(let hp=1;hp<=3;hp++)for(let hm=1;hm<=3;hm++){let ok=lp<3&&lm<3&&hp>1&&hm>1&&(2>lp||2>lm)&&(1<lp||1<lm)&&(3>hp||3>hm)&&(2<hp||2<hm)&&lp<hp&&lm<hm;assert(ok===[0,1].some(t=>lp===1+t&&lm===2-t&&hp===2+t&&hm===3-t),"rails");counts.localNumeric++}
 for(let t=0;t<8;t++){let a=(t&1),b=(t>>1)&1,c=(t>>2)&1;assert(((2-a<2+b)||(2-a<2+c))===!!(a||b||c),"clause rail");counts.localNumeric++}
 return counts
}
console.log(JSON.stringify(check()));
