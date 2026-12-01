// DPT03 exact finite mask and planar join audit. Node.js, no dependencies.
console.log(JSON.stringify((function audit(){
 const count=x=>{let r=0;while(x){x&=x-1;r++}return r};
 function rectangles(k){let out=[];for(let a=1;a<1<<k;a++)for(let b=1;b<1<<k;b++){let m=0;for(let i=0;i<k;i++)for(let j=0;j<k;j++)if((a>>i&1)&&(b>>j&1))m|=1<<(k*i+j);out.push(m)}return out}
 const rect3=rectangles(3),rect4=rectangles(4);
 function cover(mask,rects){const rr=rects.filter(x=>(x&mask)===x);const d=new Map([[0,[]]]),q=[0];for(let i=0;i<q.length;i++){let x=q[i];if(x===mask)return d.get(x);for(let r of rr){let z=x|r;if(!d.has(z)){d.set(z,[...d.get(x),r]);q.push(z)}}}throw Error("uncovered")}
 function flat(words,rot){let m=0;for(let w of words){let v=0;for(let j=0;j<4;j++)v|=((w>>((j+rot)%4))&1)<<j;m|=1<<(4*(v&3)+(v>>2))}return m}
 function families(k){let ans=[];for(let residue=0;residue<3;residue++){let words=Array.from({length:1<<k},(_,i)=>i).filter(x=>count(x)%3===residue);for(let z=0;z<1<<words.length;z++)ans.push({residue,words:words.filter((_,i)=>z>>i&1)})}return ans}
 const bad=(w)=>[3,6,9,12].every(x=>w.includes(x))&&!(w.includes(5)&&w.includes(10))&&w.every(x=>count(x)===2);
 const hist={},badWords=[],good=[];let checks=0;
 for(let a of families(4)){let r=[];for(let k=0;k<2;k++){const m=flat(a.words,k),c=cover(m,rect4);if(c.reduce((x,y)=>x|y,0)!==m)throw Error("lift");r.push(c.length);checks++}let key=a.residue+":"+Math.min(...r);hist[key]=(hist[key]||0)+1;if((Math.min(...r)===4)!==bad(a.words))throw Error("classification");if(Math.min(...r)===4)badWords.push(a.words);else good.push(a)}
 let pair=0,join33=0,join24=0;
 function verify(words){if(words.length&&new Set(words.map(w=>count(w)%3)).size!==1)throw Error("charge");if(bad(words))throw Error("bad join");}
 for(let a of good)for(let b of good){let out=new Set;for(let x of a.words)for(let y of b.words)if(((x>>2&1)^(y>>1&1))===1&&((x>>3&1)^(y&1))===1)out.add((x&3)|(y&12));verify([...out]);pair++}
 for(let a of families(3))for(let b of families(3)){let out=new Set;for(let x of a.words)for(let y of b.words)if(((x>>2&1)^(y&1))===1)out.add((x&3)|((y>>1)<<2));verify([...out]);join33++}
 for(let a of families(2))for(let b of good){let out=new Set;for(let x of a.words)for(let y of b.words)if(((x>>1&1)^(y&1))===1)out.add((x&1)|(y&14));verify([...out]);join24++}
 const hist3={},classes={};for(let m=1;m<512;m++){let c=cover(m,rect3);if(c.reduce((a,b)=>a|b,0)!==m)throw Error("3x3 lift");let f=[0,1,2].every(i=>count((m>>(3*i))&7)<=1),r=c.length===1;let k=(f?"functional":"branching")+":"+(r?"rectangular":"nonrectangular");classes[k]=(classes[k]||0)+1;hist3[c.length]=(hist3[c.length]||0)+1;}
 return {hist,badWords,rankChecks:checks,goodMasksIncludingSectorEmpties:good.length,pair,join33,join24,hist3,classes,squareRanks:[cover(flat([1,4,15],0),rect4).length,cover(flat([1,4,15],1),rect4).length]};
})(),null,2));
