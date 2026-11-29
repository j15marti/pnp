function controls(source){
 const cover=new Function(source.slice(0,source.indexOf("const fs=require"))+"\nreturn cover;")();
 const bit=j=>2n<<BigInt(j),hi=x=>x.toString(2).length;
 const sort=f=>f.sort((a,b)=>hi(a)-hi(b)).map(String);
 function build(m,mixed,unsat){let F=[],W=0n,targets=[];
 for(let i=0;i<m;i++){let [a,b,c]=(mixed?[i,m+1+i,i+1]:[3*i,3*i+1,3*i+2]).map(bit);W|=b;
 F.push(sort([a,b,c]),sort([a^1n,b^1n]),sort([a^1n,c^1n]),sort([b^1n,c^1n]));
 let target=sort([a^1n,b^c^1n]);F.push(target);targets.push(target.join(","));
 if(unsat&&i===0)F.push([String(a^1n)],[String(b^1n)],[String(c^1n)]);
 }return {F,W,targets,h:mixed?2*m+1:3*m}}
 function bad(F,x){return F.some(f=>f.every(s=>{let a=BigInt(s),b=a&x,p=Number(a&1n);while(b){b&=b-1n;p^=1}return !p}))}
 let results=[],tot={pairs:0,xors:0,checks:0,deleted:0,controlQueries:0,exhaustive:0};
 for(let mixed of [false,true])for(let m of [2,8,32,128]){
 let S=build(m,mixed,false),U=build(m,mixed,true),R=cover({native:[{alias:"sat",reserve:0},{alias:"unsat",reserve:0}],certs:{joint:{final:S.F},random:{final:U.F}}});
 if(bad(S.F,S.W)||bad(R.native[0].F,S.W))throw Error("sat witness");
 // The original UNSAT control fixes all literals of its first exact-one block to zero.
 // Exact checked deletion preserves this contradiction, independent of formula size.
 let h=S.h,exhaustive=0;
 if(m===2){for(let x=0;x<2**h;x++){let y=BigInt(2*x);if(bad(S.F,y)!==bad(R.native[0].F,y)||bad(U.F,y)!==bad(R.native[1].F,y)||!bad(U.F,y))throw Error("control");exhaustive++}}
 for(let k of Object.keys(R.stats))tot[k]+=R.stats[k];tot.controlQueries+=R.queries;tot.exhaustive+=exhaustive;
 results.push({m,mixed,rawFactors:[S.F.length,U.F.length],finalFactors:R.native.map(a=>a.factors),targetsRemaining:R.native[0].F.filter(f=>S.targets.includes(f.join(","))).length,satWitness:true,unsatByAllZeroPin:true,exhaustive,delta:R.native.map(a=>a.delta)});
 }return {results,tot};
}
const fs=require('node:fs');console.log(JSON.stringify(controls(fs.readFileSync(process.argv[2],'utf8')),null,2));
