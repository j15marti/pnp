// node guard-check.js results.json guard-controls.json
const fs=require('node:fs');
const q=fs.readFileSync(__dirname+'/check.js','utf8');
const src=q.slice(q.indexOf('function replay'),q.indexOf('const inputs=')).replace('function replay(c,events)','function replay(c,events,finalRows)').replace('return {decision:deadRoot?', "if(!deadRoot)for(const w of finalRows){if(root.normal(encode(w))!==0n)throw Error('final row missing in independent closure')}\n return {decision:deadRoot?");
const replay=new Function(src+';return replay;')();
const R=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),G=JSON.parse(fs.readFileSync(process.argv[3],'utf8')).guards;
for(const r of R){const g=G.find(z=>z.id===r.id),c=r.chart;
if(!c.T.every(t=>t.R.every(x=>t.R.includes(x^((1<<t.V.length)-1)))))throw Error('complement failure');
if(c.rootPorts[c.ids[g.anchor]]!==g.originalPort)throw Error('port map');
console.log(JSON.stringify({id:r.id,...replay({...c,T:[...c.T,{V:[g.anchor],R:[0],owners:[]}]},g.modes.consensus.events,g.modes.consensus.seed||[])}));}
