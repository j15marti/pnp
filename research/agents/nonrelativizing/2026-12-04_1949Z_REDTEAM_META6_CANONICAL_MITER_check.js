// CMC-1 fixed canonical correctness miter, no dependencies
let formulas=0, assignments=0, restrictions=0, derivations=0;
const norm=c=>[...new Set(c)].sort((a,b)=>a-b);
const key=c=>norm(c).join(",");
const eq=(a,b)=>key(a)===key(b);
function check(F,n){
 let next=n+1, mode=next++, M=[], gates=[], nodes=[mode], or=[];
 const add=c=>{M.push(norm(c));return M.at(-1)};
 for(const c of F){
   let g=next++;or.push(g);nodes.push(g);
   gates.push({g,kind:"or",args:c});
   add([-g,...c]);for(const l of c)add([g,-l]);
 }
 while(nodes.length>1){
   let a=nodes.shift(),b=nodes.shift(),g=next++;
   gates.push({g,kind:"and",args:[a,b]});
   add([-g,a]);add([-g,b]);add([g,-a,-b]);nodes.push(g);
 }
 const root=nodes[0];add([root]);
 const rho=new Set([mode,...gates.map(o=>o.g)]);
 const restricted=M.filter(c=>!c.some(l=>l>0&&rho.has(l))).map(c=>c.filter(l=>!rho.has(Math.abs(l))));
 if(JSON.stringify(restricted.map(key).sort())!==JSON.stringify(F.map(key).sort()))throw Error("restriction");
 restrictions++;
 // Explicit resolution derivation of original clauses from M.
 const units=new Set([root]), seen=new Set(M.map(key));
 for(const o of gates.slice().reverse())if(o.kind==="and"){
   if(!units.has(o.g))throw Error("missing parent unit");
   for(const x of o.args){
     if(!seen.has(key([-o.g,x])))throw Error("missing implication");
     units.add(x);derivations++;
   }
 }
 for(let j=0;j<F.length;j++){
   const g=or[j];
   if(!units.has(g)||!seen.has(key([-g,...F[j]])))throw Error("missing OR derivation");
   derivations++;
 }
 for(let mask=0;mask<2**n;mask++)for(let flag=0;flag<2;flag++){
   const val=new Map([[mode,!!flag]]);
   for(let j=1;j<=n;j++)val.set(j,!!(mask&(1<<(j-1))));
   const lit=l=>l>0?val.get(l):!val.get(-l);
   for(const o of gates)val.set(o.g,o.kind==="or"?o.args.some(lit):o.args.every(lit));
   if(M.every(c=>c.some(lit))!==(!!flag&&F.every(c=>c.some(lit))))throw Error("truth");
   assignments++;
 }
 formulas++;
}
for(let n=0;n<=2;n++){
 const all=[];for(let z=0;z<3**n;z++){
   let v=z,c=[];for(let j=1;j<=n;j++){let a=v%3;v=Math.floor(v/3);if(a)c.push(a===1?j:-j)}all.push(c);
 }
 for(let m=0;m<2**all.length;m++)check(all.filter((_,i)=>(m>>i)&1),n);
}
let seed=123456789;
const rand=k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%k};
for(let t=0;t<500;t++){
 const n=3+rand(4),F=[];
 for(let j=0,m=rand(16);j<m;j++){
   const c=[];for(let k=1;k<=n;k++){const a=rand(3);if(a)c.push(a===1?k:-k)}
   F.push(c);
 }
 check(F,n);
}
console.log(JSON.stringify({formulas,assignments,restrictions,derivations,failures:0}));
