'use strict';
(function(){
  const form=document.getElementById('costForm');
  const ids=['subscription','seats','extras','tasks','manual','assisted','setup','hourly'];
  const output=document.getElementById('results');
  const interpretation=document.getElementById('interpretation');
  const download=document.getElementById('download');
  let csv='';
  function calculate(v){
    const cost=v.subscription*v.seats+v.extras;
    const savedPerTask=(v.manual-v.assisted)/60;
    const hours=v.tasks*savedPerTask-v.setup;
    const net=hours*v.hourly-cost;
    const benefitPerTask=savedPerTask*v.hourly;
    const breakEven=benefitPerTask>0?Math.ceil((cost+v.setup*v.hourly)/benefitPerTask-1e-10):null;
    return {cost,hours,net,perTask:cost/v.tasks,breakEven};
  }
  function update(){
    if(!form.checkValidity()){output.textContent='Enter valid values in every field.';interpretation.textContent='';download.disabled=true;return;}
    const v=Object.fromEntries(ids.map(id=>[id,Number(document.getElementById(id).value)]));
    if(!Object.values(v).every(Number.isFinite)){download.disabled=true;return;}
    const currency=document.getElementById('currency').value;
    const r=calculate(v);
    const money=new Intl.NumberFormat('en',{style:'currency',currency});
    const rows=[['Monthly software cost',money.format(r.cost)],['Net hours saved',r.hours.toFixed(2)+' h'],['Estimated monthly net value',money.format(r.net)],['Software cost per task',money.format(r.perTask)],['Break-even tasks per month',r.breakEven===null?'Not calculable':String(r.breakEven)]];
    output.replaceChildren(...rows.map(([label,value])=>{const box=document.createElement('div'),strong=document.createElement('strong');strong.textContent=value;box.append(strong,document.createTextNode(label));return box;}));
    interpretation.textContent=r.net>0?'The entered assumptions suggest a positive time-value estimate. Confirm output quality and actual usage before subscribing.':r.net<0?'Under these assumptions the cost exceeds the estimated time value. Check review time and subscription costs before paying.':'The entered assumptions are at financial break-even.';
    const csvRows=[['Metric','Value'],['Currency',currency],...Object.entries(v),...Object.entries(r).map(([k,val])=>[k,val===null?'Not calculable':val])];
    csv=csvRows.map(row=>row.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    download.disabled=false;
  }
  form.addEventListener('submit',e=>{e.preventDefault();update();});
  form.addEventListener('input',update);
  form.addEventListener('reset',()=>setTimeout(update,0));
  download.addEventListener('click',()=>{if(!csv)return;const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='ai-tool-cost-evaluation.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  update();
})();
