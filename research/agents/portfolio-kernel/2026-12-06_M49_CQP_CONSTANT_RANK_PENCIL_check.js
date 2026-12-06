function check(){
 const counts={block:0,rank:0,graph:0,prefix:0,affine:0};
 const ok=(x)=>{if(!x)throw Error("assertion failed")};
 const bit=(x,i)=>(x>>i)&1;
 function rank(a){a=a.slice();let r=0;for(let j=0;j<8;j++){let i=a.findIndex((v,i)=>i>=r&&bit(v,j));if(i<0)continue;[a[r],a[i]]=[a[i],a[r]];for(let k=0;k<a.length;k++)if(k!==r&&bit(a[k],j))a[k]^=a[r];r++}return r}
 function block(l1,l2,l3){let z=0;for(let a=0;a<32;a++){let x1=bit(a,0),x2=bit(a,1),x3=bit(a,2),y1=bit(a,3),y2=bit(a,4);let p=(x1&(y1^l1))^(x2&(y2^(l2&y1)))^(x3&l3&y2);z+=p?-1:1}return z}
 for(let a=0;a<8;a++){let l1=bit(a,0),l2=bit(a,1),l3=bit(a,2);ok(block(l1,l2,l3)===((l1&l2&l3)?0:8));counts.block++;let rows=[1,l2|2,l3*2];ok(rank(rows)===2);let polar=[8,8*l2+16,16*l3,1+2*l2,2+4*l3];ok(rank(polar)===4);counts.rank++}
 for(let n=1;n<=5;n++){let edges=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)edges.push([i,j]);for(let g=0;g<2**edges.length;g++){let list=edges.filter((_,i)=>bit(g,i)),S=[],tot=0;for(let x=0;x<2**n;x++){let s=1;for(let [i,j] of list)s*=block(bit(x,i),bit(x,j),1)/8;let exp=+list.every(([i,j])=>!(bit(x,i)&&bit(x,j)));ok(s===exp);counts.graph++;S.push(s);tot+=exp}let layers=[S];while(layers.at(-1).length>1){let p=layers.at(-1);layers.push(Array.from({length:p.length/2},(_,i)=>p[2*i]+p[2*i+1]))}ok(layers.at(-1)[0]===tot);for(let k=1;k<layers.length;k++)for(let i=0;i<layers[k].length;i++){ok(layers[k][i]===layers[k-1][i*2]+layers[k-1][i*2+1]);counts.prefix++}}}
 for(let k=1;k<=3;k++){let n=2**(2*k);let support=x=>Array.from({length:k},(_,i)=>(x>>(2*i))&3).every(v=>v!==3);let spans=[[0]],seen=new Set(["0"]);for(let i=0;i<spans.length;i++){let V=spans[i];for(let v=0;v<n;v++)if(!V.includes(v)){let W=V.concat(V.map(x=>x^v)).sort((a,b)=>a-b),key=W.join(",");if(!seen.has(key)){seen.add(key);spans.push(W)}}}let max=0;for(let V of spans)for(let a=0;a<n;a++){let C=V.map(v=>v^a);if(C.every(support)){ok(C.length<=2**k);max=Math.max(max,C.length);counts.affine++}}ok(max===2**k)}
 return counts
}
console.log(JSON.stringify(check()));
