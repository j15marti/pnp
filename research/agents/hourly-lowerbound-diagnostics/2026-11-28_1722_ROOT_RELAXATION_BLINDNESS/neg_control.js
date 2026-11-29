const fs=require("node:fs");
const src=fs.readFileSync(process.argv[2],"utf8").split("\n").filter(l=>!/^if\(process|^else \{const b/.test(l)).join("\n");
const compile=new Function("require","process",src+"\nreturn compile;")(require,process);
const t=fs.readFileSync(process.argv[3],"utf8");
const chk=eval("("+t.match(/function check[\s\S]*?return bad\}/)[0]+")"),wit=eval("("+t.match(/function witness[\s\S]*?return val.map\(v=>v\?\?0\)\}/)[0]+")");
const B=JSON.parse(fs.readFileSync(process.argv[4],"utf8")),G=compile(B.instances.find(z=>z.id==="RANDOM-3CNF-40"));
const w=wit(G,{});let det=0;for(let p=0;p<4*G.network.types.length;p+=997){const u=w.slice();u[p]+=1;if(chk(G.network,u,0)>0&&chk(G.network,u,2)>0)det++;else console.log("undetected",p)}
console.log("perturbations detected",det);
