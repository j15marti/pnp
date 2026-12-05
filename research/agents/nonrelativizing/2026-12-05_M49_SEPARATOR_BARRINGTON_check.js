function check(){
function perms(a){if(!a.length)return [[]];return a.flatMap((x,i)=>perms(a.filter((_,j)=>i!==j)).map(p=>[x,...p]))}
const ps=perms([0,1,2,3,4]),idx=new Map(ps.map((p,i)=>[p.join(""),i])),e=0;
const mul=ps.map(a=>ps.map(b=>idx.get(b.map(x=>a[x]).join(""))));
const inv=ps.map((_,i)=>mul[i].indexOf(e));
const cycles=ps.map((p,i)=>{let x=0,s=0;do{x=p[x];s++}while(x!==0);return s===5?i:-1}).filter(i=>i>=0);
const pairs=new Map;for(const a of cycles)for(const b of cycles){let g=mul[mul[mul[a][b]][inv[a]]][inv[b]];if(cycles.includes(g))pairs.set(g,[a,b])}if(pairs.size!==cycles.length)throw Error("commutator coverage");
let seed=74393;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n}
function value(v){if(typeof v==="number")return v;return v.op==="AND"?value(v.l)&value(v.r):value(v.l)|value(v.r)}
function build(d){if(d===0||rnd(5)===0)return rnd(2);return {op:rnd(2)?"AND":"OR",l:build(d-1),r:build(d-1)}}
function letter(v,d,j,target,neg=false){
if(typeof v==="number")return j===0&&Boolean(v)!==neg?target:e;
let L=8**(d-1),s=Math.floor(j/L),r=j%L,[a,b]=pairs.get(target);
let and=(v.op==="AND")!==neg;
if(and){let t=[[v.l,a],[v.r,b],[v.l,inv[a]],[v.r,inv[b]]][s];return t?letter(t[0],d-1,r,t[1],neg):e}
if(s===0)return r===0?target:e;
let t=[[v.r,b],[v.l,a],[v.r,inv[b]],[v.l,inv[a]]][s-1];
return t?letter(t[0],d-1,r,t[1],!neg):e
}
let cases=0,letters=0;
for(let t=0;t<200;t++){let d=t%5,v=build(d),target=cycles[rnd(cycles.length)];for(let neg of [false,true]){let g=e;for(let j=0;j<8**d;j++){g=mul[g][letter(v,d,j,target,neg)];letters++}if(g!==(Boolean(value(v))!==neg?target:e))throw Error("product failure");cases++}}
// Explicit truth-table quantifier expansion and independent recursion.
let qbf=0;for(let t=0;t<60;t++){let n=t%4,ops=Array.from({length:n},()=>rnd(2)?"AND":"OR"),truth=Array.from({length:2**n},()=>rnd(2));function tree(i,a){return i===n?truth[a]:{op:ops[i],l:tree(i+1,2*a),r:tree(i+1,2*a+1)}}function solve(i,a){if(i===n)return truth[a];let x=solve(i+1,2*a),y=solve(i+1,2*a+1);return ops[i]==="AND"?x&y:x|y}let v=tree(0,0),g=e,target=cycles[0];for(let j=0;j<8**n;j++){g=mul[g][letter(v,n,j,target)];letters++}if(g!==(solve(0,0)?target:e))throw Error("QBF failure");qbf++}
return {commutatorTargets:pairs.size,signedFormulaCases:cases,qbfCases:qbf,indexedLetters:letters}
}
console.log(JSON.stringify(check(),null,2));
