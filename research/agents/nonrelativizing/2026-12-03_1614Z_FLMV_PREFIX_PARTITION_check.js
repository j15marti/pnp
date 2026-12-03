function regression(){
const roles=["E","U","Y","Z"]; let models=0,total=0,partition=0,contexts=0,checks=0,nonpartitionSafe=0,partitionSafe=0; let seed=123456789;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed>>>16;}
function run(rs,R){
 let X=[],W=[],Y=[],release=[],last=-1;
 for(let i=0;i<rs.length;i++){let t=rs[i];if(t==="E"||t==="U")X.push(i);if(t==="Y")Y.push(i);else{W.push(i);release.push(t==="E"?last:i);}if(t==="U")last=i;}
 if(!Y.length||!W.length)return;
 models++;
 function bits(x,ids){return ids.reduce((r,i,j)=>r|(((x>>i)&1)<<j),0);}
 function embed(w,y){let a=0;W.forEach((i,j)=>a|=((w>>j)&1)<<i);Y.forEach((i,j)=>a|=((y>>j)&1)<<i);return a;}
 let fibers=Array.from({length:1<<W.length},(_,w)=>Array.from({length:1<<Y.length},(_,y)=>y).filter(y=>R[embed(w,y)]));
 let nonempty=fibers.every(f=>f.length);if(nonempty)total++;
 let masks=release.map(t=>(1<<Y.filter(i=>i<t).length)-1);
 let proj=masks.map(mask=>fibers.map(f=>f.reduce((s,y)=>s|(1<<(y&mask)),0)));
 let part=nonempty&&proj.every(ps=>ps.every(a=>ps.every(b=>a===b||(a&b)===0)));
 let equal=nonempty&&proj.every((ps,j)=>ps.every((a,w)=>a===ps[w^(1<<j)]));
 if(part)partition++;
 function game(H,coreOnly){function rec(i,a){if(i===rs.length)return ((H>>bits(a,X))&1)!==0&&(coreOnly||R[a]);let t=rs[i];if(coreOnly&&(t==="Y"||t==="Z"))return rec(i+1,a);let l=rec(i+1,a),r=rec(i+1,a|(1<<i));return t==="E"||t==="Y"?l||r:l&&r;}return !!rec(0,0);}
 let safe=true;for(let H=0;H<(1<<(1<<X.length));H++){let a=game(H,true),b=game(H,false);contexts++;if(a!==b)safe=false;}
 if(part&&safe!==equal)throw Error("partition theorem mismatch "+JSON.stringify({rs,R,part,safe,equal}));
 if(equal&&!safe)throw Error("sufficiency mismatch");
 if(part){checks++;if(safe)partitionSafe++;}else if(safe&&!equal)nonpartitionSafe++;
}
for(let n=2;n<=3;n++)for(let r=0;r<4**n;r++){let rs=Array.from({length:n},(_,i)=>roles[(r>>(2*i))&3]);for(let f=0;f<2**(2**n);f++)run(rs,Array.from({length:2**n},(_,a)=>!!((f>>a)&1)));}
for(let t=0;t<3000;t++){let rs=Array.from({length:4},()=>roles[rnd()%4]);run(rs,Array.from({length:16},()=>!!(rnd()%2)));}
return {models,total,partition,contexts,checks,partitionSafe,nonpartitionSafe};
}
console.log(JSON.stringify(regression(), null, 2));
