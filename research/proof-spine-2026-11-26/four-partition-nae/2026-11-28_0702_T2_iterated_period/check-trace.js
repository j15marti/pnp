function checkTrace(F,steps,selection,expected){ // independent quotient by explicitly clearing each pivot column in all current words
 const n=F.rows.length,q=n/2;let D=[],raw=[];
 for(let i=0;i<q;i++){let W=new Set();for(let a of F.rows[2*i])for(let b of F.rows[2*i+1])if((a.j>>1)===i&&(b.j>>1)===i&&a.j!==b.j)W.add(BigInt("0x"+a.v)^BigInt("0x"+b.v));D.push([...W]);}
 // Source-specific independent support proof: no backwards edges => prefix balance excludes every forward edge.
 if(F.rows.some((r,i)=>r.some(e=>e.j<0||e.j>=n||(e.j>>1)<(i>>1))))return false;
 D.reverse();let t=BigInt("0x"+F.target);
 for(let {owner,h} of steps){let S=new Set(D[owner]),v=BigInt("0x"+h);if(!v||!D[owner].every(x=>S.has(x^v)))return false;let p=1n<<BigInt(v.toString(2).length-1),proj=x=>x&p?x^v:x;D=D.map(S=>[...new Set(S.map(proj))]);t=proj(t);}
 if(D.some(S=>S.length!==1))return false;let x=D.reduce((a,S)=>a^S[0],0n);return expected==="YES"?x===t&&verifySelection(F,selection):x!==t;
}
module.exports={checkTrace};
