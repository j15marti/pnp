"use strict";
function check(){
const pop=x=>{let n=0;for(;x;x>>>=1)n+=x&1;return n};
const subs=(x,k)=>{const z=[];for(let s=x;;s=(s-1)&x){if(pop(s)===k)z.push(s);if(!s)break;}return z};
let trees=0, correct=0, falseAmbiguous=0, pooledWrong=0, residual=0, selection=0;
for(let root=0;root<4;root++)for(let code=0;code<256;code++){
 const next=Array.from({length:4},(_,i)=>(code>>(2*i))&3);
 const truePair=[root,next[root]];
 const counts=truePair.map(pop);
 const replay=(c0,c1,pred0=0,pred1=[0,0,0,0])=>{
 const paths=[];
 for(const s of subs(root&~pred0,c0)){
 const a=s|pred0;
 for(const t of subs(next[a]&~pred1[a],c1))paths.push([a,t|pred1[a]]);
 }return paths};
 const p=replay(...counts);
 if(p.length!==1||String(p[0])!==String(truePair))throw Error("true census");
 trees++;correct++;
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++){
 const paths=replay(a,b);
 for(const [i,j] of paths){if((i&~root)||(j&~next[i]))throw Error("unsound witness");}
 if((a!==counts[0]||b!==counts[1])&&paths.length>1)falseAmbiguous++;
 }
 let all=[];for(let a=0;a<4;a++)if((a&~root)===0)for(let b=0;b<4;b++)if((b&~next[a])===0)all.push([a,b]);
 const max=Math.max(...all.map(([a,b])=>pop(a)+pop(b)));
 if(max>pop(root)+pop(next[root]))pooledWrong++;
 for(let p0=0;p0<4;p0++)if((p0&~root)===0)for(let p1=0;p1<4;p1++)if((p1&~next[root])===0){
 const preds=next.map((v,i)=>i===root?p1:0);
 const p=replay(pop(root&~p0),pop(next[root]&~p1),p0,preds);
 if(p.length!==1||String(p[0])!==String(truePair))throw Error("residual census");
 residual++;
 }
}
// Exhaustively verify existential/universal characterization of lex-min range.
for(let code=0;code<65536;code++){
 const outs=Array.from({length:4},(_,i)=>Array.from({length:4},(_,y)=>y).filter(y=>(code>>(4*i+y))&1));
 const range=new Set(outs.filter(s=>s.length).map(s=>s[0]));
 for(let y=0;y<4;y++){
 const formula=outs.some(s=>s.includes(y)&&s.every(z=>z>=y));
 if(formula!==range.has(y))throw Error("selector");
 selection++;
 }
}
return {trees,correct,falseAmbiguous,pooledWrong,residual,selection,failures:0};
}
console.log(JSON.stringify(check(),null,2));
