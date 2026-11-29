// node primal-replay.js results.json hybrid-results.json syndrome-results.json
const fs=require('fs');
function primal(chart,trace,order,cap=500000){
 const vars=chart.vars,n=vars.length,bit=i=>1n<<BigInt(i),par=x=>{let b=0;while(x){x&=x-1n;b^=1}return b},T=chart.tables.map(t=>({S:t.S.map(v=>vars.indexOf(v)),W:t.W.slice()})),B=[],C={local:0,gauss:0,transitions:0,lookahead:0};
 for(const c of trace){if(c.kind==="affine")B.push(BigInt("0x"+c.eq));if(c.kind==="semijoin"){T[c.i].W=T[c.i].W.filter(w=>!c.removedA.includes(w));T[c.j].W=T[c.j].W.filter(w=>!c.removedB.includes(w))}if(c.kind==="affine-image")T[c.i].W=T[c.i].W.filter(w=>!c.removed.includes(w))}
 const masks=T.map(t=>t.S.reduce((a,v)=>a|bit(v),0n)),words=T.map(t=>t.W.map(w=>t.S.reduce((a,v,j)=>a|((w>>j&1)?bit(v):0n),0n)));
 const local=T.map(t=>{let A=[];for(let m=1;m<2**(t.S.length+1);m++){let good=true;for(let w of t.W){C.local++;if(par(BigInt(m)&BigInt(1+(w<<1)))){good=false;break}}if(good){let a=BigInt(m&1);for(let j=0;j<t.S.length;j++)if(m>>(j+1)&1)a|=bit(t.S[j]+1);A.push(a)}}return A});
 let suffix=Array(order.length+1).fill(0n);for(let i=order.length-1;i>=0;i--)suffix[i]=suffix[i+1]|masks[order[i]];
 function projected(rows,F){let V=[];for(let i=0;i<n;i++)if(!(F&bit(i)))V.push(i+1);let A=rows.slice(),j=0;for(let i of V){let p=A.findIndex((a,l)=>l>=j&&(a&bit(i)));if(p<0)continue;[A[j],A[p]]=[A[p],A[j]];for(let l=j+1;l<A.length;l++)if(A[l]&bit(i)){A[l]^=A[j];C.gauss++}j++}return [...new Set(A.slice(j).filter(x=>x!==0n))]}
 let F=new Set([0n]),past=0n,front=0n,sizes=[1],max=1,peakWidth=0,steps=0,decision="UNKNOWN";
 outer:for(let i=0;i<order.length;i++){let j=order[i];past|=masks[j];let nextFront=past&suffix[i+1],shared=front&masks[j],P=projected([...B,...order.slice(i+1).flatMap(k=>local[k])],nextFront),next=new Set();peakWidth=Math.max(peakWidth,vars.filter((_,k)=>nextFront&bit(k)).length);
  for(let s of F)for(let w of words[j]){if(++C.transitions>cap){decision="UNKNOWN cap";break outer}if(((s^w)&shared)!==0n)continue;let a=(s|w)&nextFront;if(next.has(a))continue;let ok=true;for(let e of P){C.lookahead++;if(par(e&(1n|(a<<1n)))){ok=false;break}}if(ok)next.add(a)}
  F=next;front=nextFront;sizes.push(F.size);max=Math.max(max,F.size);steps++;if(!F.size){decision="UNSAT";break}if(i===order.length-1)decision="SAT"
 }
 return {decision,steps,peak:max,peakWidth,sizes,C}
}
const d=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),h=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),s=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));console.log(JSON.stringify(primal(d[0].native.chart,h[0].cert,s.find(x=>x.id===d[0].id&&x.arm==='hybrid').order),null,2));
