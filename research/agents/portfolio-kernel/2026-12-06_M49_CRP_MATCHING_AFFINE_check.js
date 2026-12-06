function check(){
 let gates=0,circuits=0,assignments=0,inject=0;
 const ok=x=>{if(!x)throw Error("failed")},bit=(x,i)=>(x>>i)&1;
 const pair=(x,y)=>!(x&&y);
 const aPairs=(x,y,z)=>[[z,1^x],[z,1^y],[x^z,y^z]];
 for(let i=0;i<8;i++){let x=bit(i,0),y=bit(i,1),z=bit(i,2);ok(aPairs(x,y,z).every(([a,b])=>pair(a,b))===(z===(x&y)));gates++}
 // Enumerate all three-gate circuits on two input wires (AND, XOR, NOT).
 function recur(seq){if(seq.length<3){let w=2+seq.length;for(let a=0;a<w;a++){recur([...seq,["N",a,0]]);for(let b=0;b<w;b++)for(let kind of ["A","X"])recur([...seq,[kind,a,b]])}return}
 let good=0,host=0,seen=new Set();for(let v=0;v<32;v++){let x=Array.from({length:5},(_,i)=>bit(v,i)),linear=x[4]===1,p=x.map(a=>[a,0]);for(let i=0;i<3;i++){let [k,a,b]=seq[i],z=x[i+2];if(k==="A")p.push(...aPairs(x[a],x[b],z));else{linear=linear&&(z===(k==="N"?1^x[a]:x[a]^x[b]));p.push([0,0],[0,0],[0,0])}}
 let key=JSON.stringify(p);ok(!seen.has(key));seen.add(key);inject++;
 if(linear&&p.every(([a,b])=>pair(a,b)))host++;assignments++}
 for(let a=0;a<4;a++){let x=[bit(a,0),bit(a,1)];for(let [k,i,j] of seq)x.push(k==="A"?x[i]&x[j]:k==="X"?x[i]^x[j]:1^x[i]);good+=x.at(-1)}ok(good===host);circuits++}
 recur([]);return {gates,circuits,assignments,inject};
}
console.log(JSON.stringify(check()));
