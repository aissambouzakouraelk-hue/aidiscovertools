'use strict';
const WORKFLOWS={
 meeting:{guide:'ai-productivity-tools.html',input:'Approved meeting notes or fictional transcript',draft:'Extract agreed actions into a table with owner, deadline and dependency. Keep open questions separate.',gate:'Check every row against the notes. Reject invented owners, dates or approvals.',deliverable:'Reviewed action table and unresolved decisions'},
 writing:{guide:'ai-writing-tools.html',input:'Approved brief, facts, audience and policy',draft:'Draft the message within the requested length and tone. Preserve the source facts and policy.',gate:'Check each claim and promise against the brief. Remove internal notes and unapproved commitments.',deliverable:'Approved message ready to send'},
 coding:{guide:'ai-tools-for-developers.html',input:'Authorized sample repository, bug description and acceptance tests',draft:'Propose a small change and explain why it fixes the issue. Add regression tests.',gate:'Inspect the diff for unexpected changes, run the tests and review access to secrets and code.',deliverable:'Reviewed diff and passing test results'},
 video:{guide:'ai-video-tools.html',input:'Approved script, media assets and usage rights',draft:'Prepare a storyboard or draft edit with subtitles and the required export dimensions.',gate:'Verify names, numbers, subtitles, asset rights and final export quality.',deliverable:'Approved video or visual asset'},
 research:{guide:'ai-tool-finder.html',input:'A specific question and approved source material',draft:'Extract relevant claims, identify the supporting source and flag missing information.',gate:'Open the sources and verify each claim. Remove unsupported facts or mark them uncertain.',deliverable:'Source-checked brief with references'}
};
function makePlan(goal,type,sensitivity,volume){
 if(!Object.hasOwn(WORKFLOWS,type)||!['public','internal','restricted'].includes(sensitivity)||!goal.trim()||!Number.isInteger(volume)||volume<1||volume>100000)throw Error('Complete all fields with valid values.');
 const w=WORKFLOWS[type], guard=sensitivity==='restricted'?'BLOCK: Do not submit confidential or personal data to an unapproved service. Confirm the approved environment or use synthetic inputs.':sensitivity==='internal'?'Confirm organizational approval and remove unnecessary internal information before using any provider.':'Confirm the source can be shared and contains no private or restricted information.';
 return {goal:goal.trim(),volume,guide:w.guide,steps:[['Prepare inputs',w.input],['Data handling gate',guard],['Draft the output',w.draft],['Human review gate',w.gate],['Record final deliverable',w.deliverable],['Measure repeated use','Record manual and assisted minutes including review, then use the cost calculator for '+volume+' tasks per month.']]};
}
if(typeof module!=='undefined')module.exports={makePlan};
if(typeof document!=='undefined'){
 const form=document.getElementById('workflowForm'),out=document.getElementById('workflowOutput'),download=document.getElementById('downloadPlan');let plan=null;
 function node(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
 form.addEventListener('input',()=>{plan=null;download.disabled=true;out.replaceChildren();});
 form.addEventListener('submit',e=>{e.preventDefault();try{plan=makePlan(document.getElementById('goalInput').value,document.getElementById('taskType').value,document.getElementById('sensitivity').value,Number(document.getElementById('taskVolume').value));}catch(err){out.textContent=err.message;download.disabled=true;return;}
 out.replaceChildren(node('h2','Checklist: '+plan.goal));
 plan.steps.forEach(([title,detail],i)=>{const div=node('div');div.className='plan-step';const label=node('label');label.className='plan-check';const cb=node('input');cb.type='checkbox';cb.dataset.step=String(i);label.append(cb,node('strong',title));div.append(label,node('p',detail));out.append(div);});
 const p=node('p','Explore: '),link=node('a','Relevant tools and guide');link.href=plan.guide;p.append(link);out.append(p);download.disabled=false;});
 download.addEventListener('click',()=>{if(!plan)return;const marks=[...out.querySelectorAll('input[data-step]')].map(x=>x.checked);const body=['AI workflow checklist',plan.goal,'Tasks per month: '+plan.volume,'',...plan.steps.map(([title,detail],i)=>(marks[i]?'[x] ':'[ ] ')+title+' — '+detail)].join('\n');const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));const a=node('a');a.href=url;a.download='ai-workflow-checklist.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
