const fs=require('fs');
function test(inst){
let seed=9183;function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
function compile(m,gates){let E=[],n=m*2+1,j=0;for(let i=0;i<m;i++){E.push([0,2*i+1,i+1],[0,2*i+2,-i-1])}for(let [op,a,b] of gates){let v=n++;if(op==="and"){let k=m+(++j);E.push([a,v,k],[b,v,-k])}else E.push([a,v,0],[b,v,0])}return {E,n,j}}
function val(m,gates,x){let a=[true];for(let i=0;i<m;i++)a.push(!!(x&(1<<i)),!(x&(1<<i)));for(let [op,u,v] of gates)a.push(op==="and"?a[u]&&a[v]:a[u]||a[v]);return a[a.length-1]}
function reach(G,x){let a=Array(G.n).fill(false);a[0]=true;for(let [u,v,l] of G.E)if(a[u]&&(!l||!!(x&(1<<(Math.abs(l)-1)))===(l>0)))a[v]=true;return a[G.n-1]}
function closure(m,G,x){let a=Array(G.n).fill(false);a[0]=true;let and=new Map();for(let [u,v,l] of G.E){if(Math.abs(l)<=m){if(a[u]&&(!l||!!(x&(1<<(Math.abs(l)-1)))===(l>0)))a[v]=true}else{let k=Math.abs(l);if(!and.has(k))and.set(k,a[u]);else a[v]=a[v]||(a[u]&&and.get(k))}}return a[G.n-1]}
let assignments=0,paths=0;for(let j=0;j<1000;j++){let m=1+rnd(5),g=[];for(let i=0;i<1+rnd(8);i++){let max=2*m+i;g.push([rnd(101)<50?"and":"or",1+rnd(max),1+rnd(max)])}let G=compile(m,g);for(let x=0;x<1<<m;x++){let actual=true;for(let y=0;y<1<<G.j;y++){actual=actual&&reach(G,x|(y<<m));paths++}if(actual!==val(m,g,x)||closure(m,G,x)!==actual)throw Error("circuit");assignments++}}
function cnf(m,C){let gates=[];let add=(op,a,b)=>{gates.push([op,a,b]);return 2*m+gates.length};let node=l=>2*(Math.abs(l)-1)+(l>0?1:2);let roots=C.map(c=>c.map(node).reduce((a,b)=>add("or",a,b)));roots.reduce((a,b)=>add("and",a,b));return gates}
let C=inst.dimacs.trim().split("\n").slice(1).map(x=>x.trim().split(/\s+/).map(Number).filter(Boolean));let g=cnf(40,C),G=compile(40,g); // 40-bit assignments supplied by BigInt to independent pointwise evaluator below
function verify(x){let a=[true];for(let i=0;i<40;i++)a.push(!!(x&(1n<<BigInt(i))),!(x&(1n<<BigInt(i))));for(let [op,u,v] of g)a.push(op==="and"?a[u]&&a[v]:a[u]||a[v]);return a.at(-1)===C.every(c=>c.some(l=>!!(x&(1n<<BigInt(Math.abs(l)-1)))===(l>0)))}
for(let i=0;i<256;i++)if(!verify((BigInt(rnd(65536))<<24n)|BigInt(rnd(1<<24))))throw Error("cnf");
return {games:1000,assignments,paths,random40:{vertices:G.n,arcs:G.E.length,andSelectors:G.j,pointwise:256}}
}
const corpus=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));console.log(JSON.stringify(test(corpus.instances.find(x=>x.id==='RANDOM-3CNF-40')),null,2));
