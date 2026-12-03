// Heavy-first traversal scheduling regression; run node <file>.js.
function checkHeavy(){
  let seed=0x61c3a4bd;function rnd(n){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n;}
  let trees=0, nodes=0, maxStack=0;
  for(let trial=0;trial<3000;trial++){
    let n=1+rnd(250),p=[-1],ch=Array.from({length:n},()=>[]),slots=[0];
    for(let i=1;i<n;i++){let j=trial%3===0?slots.length-1:rnd(slots.length),v=slots[j];p.push(v);ch[v].push(i);if(ch[v].length===2)slots.splice(j,1);slots.push(i);}
    let size=Array(n).fill(1);for(let i=n-1;i>0;i--)size[p[i]]+=size[i];
    let heavy=v=>ch[v].length===0?-1:ch[v].reduce((a,b)=>size[a]>=size[b]?a:b), light=v=>ch[v].find(x=>x!==heavy(v))??-1;
    // No stored heavy-descent frames: use parent pointer on return.
    let stack=[],v=0,down=true,val=0,visited=0;
    while(true){
      if(down&&heavy(v)>=0){v=heavy(v);continue;}
      if(down){val=1;visited++;down=false;}
      if(v===0)break;
      let parent=p[v],l=light(parent);
      if(v===heavy(parent)&&l>=0){stack.push([parent,val]);maxStack=Math.max(maxStack,stack.length);if(stack.length>Math.floor(Math.log2(n)))throw Error("light stack");v=l;down=true;continue;}
      if(v===l){const frame=stack.pop();if(frame[0]!==parent)throw Error("frame");val+=frame[1];}
      val++;visited++;v=parent;
    }
    if(val!==n||visited!==n||stack.length!==0)throw Error("tree");
    trees++;nodes+=n;
  }
  return {trees,nodes,maxStack,discrepancies:0};
}
console.log(checkHeavy());
