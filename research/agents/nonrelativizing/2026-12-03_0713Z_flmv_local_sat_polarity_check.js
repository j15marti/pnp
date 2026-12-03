function check(){
let seed=0x71dca11; const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
const bit=(x,j)=>(x>>>j)&1;
const seq=(k,first)=>Array.from({length:k},(_,i)=>first^(i&1)); // 1=exists,0=forall
function game(q,dom,R,a=[]){if(!q.length)return !!R(a); const [h,...z]=q;for(let i=0;i<dom[0];i++){const r=game(z,dom.slice(1),R,a.concat(i));if(r===!!h)return r;}return !h;}
const checks={treeLeaves:0,adaptiveQuantified:0,terminalMerge:0,paddedLookup:0,wrongPolarityControls:0};
function makeTree(n,depth){return !depth||rnd(7)===0?{v:rnd(2)}:{i:rnd(n),a:makeTree(n,depth-1),b:makeTree(n,depth-1)};}
function run(t,x){return "v"in t?t.v:run(bit(x,t.i)?t.b:t.a,x);}
function leaves(t,acc=[],out=[]){if("v"in t){out.push([t.v,acc]);return out;}leaves(t.a,acc.concat([[t.i,0]]),out);leaves(t.b,acc.concat([[t.i,1]]),out);return out;}
for(let k=1;k<=5;k++)for(let first=0;first<=1;first++)for(let rep=0;rep<20;rep++){
const n=5, q=seq(k,first), last=q[k-1], trees=Array.from({length:2**k},()=>makeTree(n,3)), L=trees.map(t=>leaves(t));const idx=a=>a.reduce((v,b)=>v*2+b,0);
const formula=(j,x)=>last?L[j].some(([v,p])=>v&&p.every(([i,b])=>bit(x,i)===b)):L[j].every(([v,p])=>v||p.some(([i,b])=>bit(x,i)!==b));
for(let x=0;x<2**n;x++){for(let j=0;j<trees.length;j++){if(!!run(trees[j],x)!==formula(j,x))throw Error("leaf expansion");checks.treeLeaves++;}if(game(q,Array(k).fill(2),a=>run(trees[idx(a)],x))!==game(q,Array(k).fill(2),a=>formula(idx(a),x)))throw Error("quantifier expansion");checks.adaptiveQuantified++;}
}
for(let k=2;k<=5;k++)for(let first=0;first<=1;first++)for(let rep=0;rep<16;rep++){
const q=seq(k-1,first), last=q[k-2], v=3, C=4, n=4;
const bank=Array.from({length:2**(k-1)},()=>Array.from({length:C},()=>Array.from({length:2},()=>({j:rnd(v),u:rnd(n),sign:rnd(2)}))));
const idx=a=>a.reduce((r,b)=>r*2+b,0);
const clause=(a,x,y,j)=>bank[idx(a)][j].some(l=>bit(y,l.j)===(bit(x,l.u)^l.sign));
const sat=(a,x)=>Array.from({length:2**v},(_,y)=>y).some(y=>Array.from({length:C},(_,j)=>j).every(j=>clause(a,x,y,j)));
for(let x=0;x<2**n;x++){
const oracle=game(q,Array(k-1).fill(2),a=>last?sat(a,x):!sat(a,x));
const exQ=q.concat([1-last]),dom=Array(k-2).fill(2).concat([2*2**v,C]);
const expanded=game(exQ,dom,a=>{const z=a[k-2],h=Math.floor(z/2**v),y=z%(2**v),j=a[k-1],p=a.slice(0,k-2).concat(h);return last?clause(p,x,y,j):!clause(p,x,y,j);});
if(oracle!==expanded)throw Error("terminal merge");checks.terminalMerge++;
}}
for(const fan of [[3,2],[2,3],[3,2,2],[2,2,3],[2,2,2,2]])for(let first=0;first<=1;first++){
const k=fan.length,q=seq(k,first),pad=fan.map(f=>2**Math.ceil(Math.log2(f))), n=fan.reduce((a,b)=>a*b,1);
const direct=(a,x)=>bit(x,a.reduce((r,b,i)=>r*fan[i]+b,0));
const padded=(a,x)=>{for(let i=0;i<k;i++)if(a[i]>=fan[i])return 1-q[i];return direct(a,x);};
for(let x=0;x<2**n;x++){if(game(q,fan,a=>direct(a,x))!==game(q,pad,a=>padded(a,x)))throw Error("padded lookup");checks.paddedLookup++;}
}
// Dropping the required matching polarity is unsound: SAT of (y=a) is true for both a,
// whereas forall y exists clause test cannot replace exists y forall clause for SAT.
const sat=game([1,0],[2,1],a=>a[0]===0),wrong=game([0,1],[2,1],a=>a[0]===0);if(!sat||wrong)throw Error("wrong polarity control");checks.wrongPolarityControls++;
return checks;
}
console.log(JSON.stringify(check(),null,2));
