// MCH-1 exact finite regression. Node.js, no dependencies.
function regression(){
 function check(ok,msg){if(!ok)throw Error(msg)}
 function paths(bs){let p=[[]];for(const b of bs)p=p.flatMap(a=>Array.from({length:b},(_,j)=>[...a,j]));return p}
 function layout(rs,bs){let maps=[],pos=1;for(let i=0;i<rs.length;i++){let m=new Map();for(const h of paths(bs.slice(0,i))){m.set(h.join(","),pos);pos+=rs[i]}maps.push(m)}return maps}
 function expand(rs,bs,rows){let m=layout(rs,bs),ps=paths(bs);return rows.map(([j,x])=>{let y=BigInt(x&1),p=ps[j],offset=1;for(let i=0;i<rs.length;i++){let a=m[i].get(p.slice(0,i).join(","));for(let k=0;k<rs[i];k++)if((x>>(offset+k))&1)y|=1n<<BigInt(a+k);offset+=rs[i]}return y})}
 function inconsistent(rows){let basis=new Map();for(let x of rows){while(x){let b=x.toString(2).length-1;if(basis.has(b))x^=basis.get(b);else{basis.set(b,x);break}}}return basis.has(0)}
 function parity(x){let b=0;while(x){x&=x-1;b^=1}return b}
 function game(rs,bs,rows){let ps=paths(bs);function rec(i,h,y,o){if(i===rs.length){let j=ps.findIndex(p=>p.join(",")===h.join(","));return rows.filter(a=>a[0]===j).every(a=>parity((a[1]>>1)&y)===(a[1]&1))}for(let x=0;x<1<<rs[i];x++){let ok=true;for(let j=0;j<bs[i];j++)if(!rec(i+1,[...h,j],y|(x<<o),o+rs[i])){ok=false;break}if(ok)return true}return false}return rec(0,[],0,0)}
 function minCert(rows){let min=Infinity;for(let mask=1;mask<1<<rows.length;mask++){let x=0n,k=0;for(let j=0;j<rows.length;j++)if(mask>>j&1){x^=rows[j];k++}if(x===1n)min=Math.min(min,k)}return min}
 let exhaustive=0,random=0,unsat=0,tight=0,deletions=0,causal=0;
 function test(rs,bs,rows){let e=expand(rs,bs,rows),bad=inconsistent(e),truth=game(rs,bs,rows),min=minCert(e),bound=rs.reduce((a,r)=>a*(r+1),1);check(bad===!truth && bad===Number.isFinite(min),"game/linear/cert mismatch");if(bad){check(min<=bound,"bound failure");unsat++}}
 for(let a=0;a<4096;a++){let rows=Array.from({length:4},(_,j)=>[j,(a>>(3*j))&7]);test([1,1],[2,2],rows);exhaustive++}
 let seed=92741623;function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0}
 for(let j=0;j<1500;j++){let rs=[[1,2],[2,1],[1,1,1]][j%3],bs=rs.map(()=>2),M=2**rs.length,n=rs.reduce((a,b)=>a+b,0);let rows=Array.from({length:8},()=>[rnd()%M,rnd()%(1<<(n+1))]);test(rs,bs,rows);random++}
 for(const rs of [[1],[2],[3],[1,1],[2,1],[1,2],[2,2],[1,1,1],[2,1,2],[1,1,1,1],[1,1,1,1,1]]){let bs=rs.map(r=>r+1),ps=paths(bs);let rows=ps.map((p,j)=>{let e=1,o=1;for(let i=0;i<rs.length;i++){let r=rs[i];if(p[i]<r)e=1<<(o+p[i]);else e^=((1<<r)-1)<<o;o+=r}return [j,e]});let ex=expand(rs,bs,rows);check(inconsistent(ex)&&!game(rs,bs,rows),"tight family not false");check(ex.reduce((a,x)=>a^x,0n)===1n,"tight total XOR");for(let j=0;j<ex.length;j++){check(!inconsistent(ex.filter((_,k)=>k!==j)),"not minimal");deletions++}tight++}
 // ∃y ∀v: y=v fails; ∀v ∃y(v): y=v succeeds. Distinct
 // future histories must not split the former shared column.
 check(inconsistent([2n,3n])&&!inconsistent([2n,5n]),"causal control");causal++;
 return {exhaustive,random,unsat,tight,deletions,causal,discrepancies:0};
}
console.log(JSON.stringify(regression(),null,2));
