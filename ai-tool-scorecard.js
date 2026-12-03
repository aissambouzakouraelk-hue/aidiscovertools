'use strict';
const WEIGHTS=[35,25,20,10,10];
const CRITERIA=['Accuracy','Task fit','Review effort','Usability','Cost fit'];
function scoreCandidate(values,weights,gate){
  if(values.length!==weights.length||values.some(v=>!Number.isInteger(v)||v<0||v>4))return {score:null,eligible:false,reason:'Incomplete ratings'};
  const score=values.reduce((sum,v,i)=>sum+v/4*weights[i],0);
  return {score,eligible:gate==='pass',reason:gate==='pass'?'Gate passed':gate==='fail'?'Gate failed':'Gate not checked'};
}
if(typeof module!=='undefined')module.exports={scoreCandidate};
if(typeof document!=='undefined'){
  const form=document.getElementById('scoreForm'), target=document.getElementById('candidates'), result=document.getElementById('scoreResults'), exp=document.getElementById('exportScore');
  let csv='';
  function field(tag,attrs){const el=document.createElement(tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;}
  function labeled(parent,name,control){const label=field('label',{});label.append(document.createTextNode(name),control);parent.append(label);}
  for(const key of ['A','B']){
    const set=field('fieldset',{}),legend=field('legend',{});legend.textContent='Candidate '+key;set.append(legend);
    labeled(set,'Tool name (optional)',field('input',{id:'name'+key,type:'text',maxlength:'80',placeholder:'Candidate '+key}));
    CRITERIA.forEach((c,i)=>{const select=field('select',{id:key+i});for(const v of ['',0,1,2,3,4]){const opt=field('option',{value:String(v)});opt.textContent=v===''?'Not tested':String(v);select.append(opt);}labeled(set,c+' ('+WEIGHTS[i]+'%)',select);});
    const gate=field('select',{id:'gate'+key});for(const [v,t] of [['unknown','Not checked'],['pass','Passed'],['fail','Failed']]){const opt=field('option',{value:v});opt.textContent=t;gate.append(opt);}labeled(set,'Security and data-handling gate',gate);target.append(set);
  }
  function update(){
    const candidates=['A','B'].map(k=>{const values=CRITERIA.map((_,i)=>{const v=document.getElementById(k+i).value;return v===''?null:Number(v);});const name=document.getElementById('name'+k).value.trim()||'Candidate '+k;return {name,values,...scoreCandidate(values,WEIGHTS,document.getElementById('gate'+k).value)};});
    result.replaceChildren();
    for(const c of candidates){const box=field('div',{class:'score-result'});const heading=field('h3',{});heading.textContent=c.name;const p=field('p',{});p.textContent=(c.score===null?'Score incomplete':c.score.toFixed(2)+' / 100')+' — '+c.reason;box.append(heading,p);result.append(box);}
    const eligible=candidates.filter(c=>c.eligible).sort((a,b)=>b.score-a.score);const p=field('p',{});p.textContent=eligible.length===0?'No eligible candidate yet.':eligible.length===1?eligible[0].name+' is the only eligible candidate; complete the other evaluation before deciding.':eligible[0].score===eligible[1].score?'The eligible candidates are tied.':'Highest eligible score: '+eligible[0].name+'. Repeat the test before committing.';result.append(p);
    const safeCell=x=>{let v=String(x??'');if(/^[=+@-]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
    csv=[['Candidate',...CRITERIA,'Score','Gate','Eligible'],...candidates.map(c=>[c.name,...c.values,c.score,c.reason,c.eligible])].map(r=>r.map(safeCell).join(',')).join('\r\n');exp.disabled=candidates.some(c=>c.score===null);
  }
  form.addEventListener('submit',e=>{e.preventDefault();update()});form.addEventListener('input',update);form.addEventListener('reset',()=>setTimeout(update,0));
  document.getElementById('loadExample').addEventListener('click',()=>{for(const [k,v,g] of [['A',[4,3,2,4,3],'pass'],['B',[3,4,4,3,4],'unknown']]){document.getElementById('name'+k).value='Fictional candidate '+k;v.forEach((n,i)=>document.getElementById(k+i).value=String(n));document.getElementById('gate'+k).value=g;}update();});
  exp.addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=field('a',{href:url,download:'ai-tool-scorecard.csv'});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});update();
}
