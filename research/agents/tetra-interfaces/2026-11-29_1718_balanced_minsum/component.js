function splitComponents(table,w){
 const parent=Array.from({length:w},(_,i)=>i);let reads=0;const root=x=>{while(parent[x]!==x)x=parent[x];return x};
 for(let i=0;i<w;i++)for(let j=i+1;j<w;j++){let a=2**i,b=2**j;for(let z=0;z<table.length;z++)if(!(z&a)&&!(z&b)){reads+=4;if(table[z]+table[z+a+b]!==table[z+a]+table[z+b]){parent[root(i)]=root(j);break}}}
 let groups=new Map();for(let i=0;i<w;i++){let r=root(i);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(i)}
 let constant=table[0], parts=[];for(let scope of groups.values()){let t=[];for(let z=0;z<2**scope.length;z++){let idx=0;for(let j=0;j<scope.length;j++)if(z&(1<<j))idx+=2**scope[j];t.push(table[idx]-table[0]);reads++}let low=Math.min(...t);constant+=low;parts.push({scope,t:t.map(x=>x-low)})}
 for(let z=0;z<table.length;z++){let val=constant;for(let {scope,t} of parts){let idx=0;for(let j=0;j<scope.length;j++)if(z&(1<<scope[j]))idx+=2**j;val+=t[idx];reads++}if(val!==table[z])throw Error("component checker")}
 return {constant,parts,reads}
}
function test(splitComponents){let seed=81271,random=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n),rows=0,reads=0,nontrivial=0;for(let k=0;k<300;k++){let w=1+random(9),q=1+random(w),groups=Array.from({length:q},()=>[]);for(let i=0;i<w;i++)groups[random(q)].push(i);let tables=groups.map(g=>Array.from({length:2**g.length},()=>random(9))),f=Array.from({length:2**w},(_,z)=>k%2?random(20):groups.reduce((a,g,i)=>a+tables[i][g.reduce((u,v,j)=>u+(((z>>v)&1)<<j),0)],0));let r=splitComponents(f,w);rows+=f.length;reads+=r.reads;nontrivial+=+(r.parts.length>1)}
 return {cases:300,rows,reads,nontrivial}
}
module.exports=splitComponents;
if(require.main===module)console.log(JSON.stringify(test(splitComponents)));
