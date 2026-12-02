const control = function control(){
let c=[],n=3;
function S(l){let a=++n,b=++n,d=++n;c.push([l[0],-a,b],[l[1],-b,d],[l[2],a,-d],[a,b,d],[-a,-b,-d])}
S([1,2,2]);S([1,-2,-2]);S([-1,3,3]);S([-1,-3,-3]);
let occ=Array.from({length:n+1},()=>[0,0]);for(let r of c){if(new Set(r.map(Math.abs)).size!==3)throw Error("not distinct");for(let l of r)occ[Math.abs(l)][+(l>0)]++}if(occ.slice(1).some(a=>a[0]!==2||a[1]!==2))throw Error("not balanced");
let best=0,sat=0;for(let x=0;x<2**n;x++){let count=c.filter(r=>r.some(l=>(((x>>(Math.abs(l)-1))&1)===+(l>0)))).length;best=Math.max(best,count);sat+=+(count===c.length)}
let match=Array(c.length).fill(0);function aug(v,seen){for(let j=0;j<c.length;j++)if(!seen[j]&&c[j].some(l=>Math.abs(l)===v)){seen[j]=true;if(!match[j]||aug(match[j],seen)){match[j]=v;return true}}return false}for(let v=1;v<=n;v++)if(!aug(v,[]))throw Error("no full matching");let signs=Array(n+1).fill(0);match.forEach((v,j)=>{if(v)signs[v]=Math.sign(c[j].find(l=>Math.abs(l)===v))});let chosen=c.map(r=>r.filter(l=>signs[Math.abs(l)]===Math.sign(l)));return {n,m:c.length,assignments:2**n,sat,best,match,signs,isolated:chosen.filter(r=>!r.length).length,clauses:c}
};
console.log(JSON.stringify(control(),null,2));
