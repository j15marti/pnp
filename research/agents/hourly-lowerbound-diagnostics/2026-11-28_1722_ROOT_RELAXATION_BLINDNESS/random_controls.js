// Random controls for Theorem R: random CNFs with clause lengths 0..6 (exercising all compiler branches),
// random arbitrary assignments; checks integer witness over Z, F2, F3, F5 and the half point.
const fs=require("node:fs");process.argv.push("x","x","x");
const src=fs.readFileSync(process.argv[2],"utf8").split("\n").filter(l=>!/^if\(process|^else \{const b/.test(l)).join("\n");
const compile=new Function("require","process",src+"\nreturn compile;")(require,process);
let seed=271129;const rnd=k=>{seed=(Math.imul(seed,1103515245)+12345)>>>0;return seed%k};
const chk=eval("("+fs.readFileSync(process.argv[3],"utf8").match(/function check[\s\S]*?return bad\}/)[0]+")");
const wit=eval("("+fs.readFileSync(process.argv[3],"utf8").match(/function witness[\s\S]*?return val.map\(v=>v\?\?0\)\}/)[0]+")");
let cases=0,fails=0,clauses=0;
for(let t=0;t<300;t++){const n=1+rnd(12),m=1+rnd(30),cl=[];
 for(let i=0;i<m;i++){const L=rnd(7),c=[];for(let j=0;j<L;j++)c.push((1+rnd(n))*(rnd(2)?1:-1));cl.push(c.join(" ")+(L?" ":"")+"0")}
 const inst={nvars:n,dimacs:"p cnf "+n+" "+m+"\n"+cl.join("\n")+"\n"};let G;try{G=compile(inst)}catch(e){continue}
 const x={};for(let v=1;v<=n;v++)x[v]=rnd(2);const w=wit(G,x),N=4*G.network.types.length;
 const r=[chk(G.network,w,0),chk(G.network,w,2),chk(G.network,w,3),chk(G.network,w,5),chk(G.network,new Array(N).fill(0.5),0)];
 cases++;clauses+=m;if(r.some(z=>z))fails++}
console.log(JSON.stringify({cases,clauses,fails}));
