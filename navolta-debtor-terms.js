/* Navolta: Debitorenrechnungen inklusive MWST und 30-/60-Tage-Frist. Keine automatische Aenderung bestehender Rechnungen. */
(function(){
"use strict";
const RATE=8.1;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cash=n=>new Intl.NumberFormat("de-CH",{style:"currency",currency:"CHF"}).format(n);
const calc=v=>{const net=Number(v)||0,tax=Math.round(net*RATE)/100;return {net,tax,gross:Math.round((net+tax)*100)/100}};
const dateDue=(d,n)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d||""))return "";const x=new Date(d+"T12:00:00");x.setDate(x.getDate()+n);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-")};
function edit(i){
 const prior=i>=0,old=prior?data.debtors[i]:null;
 if(prior&&!old)return;
 const x=old||{project:data.projects[0]?.id||"",number:"",customer:"",issued:new Date().toLocaleDateString("sv-SE"),amount:0,receivedAmount:0,receivedDate:"",notes:"",paymentDays:30};
 const days=Number(x.paymentDays)===30?30:Number(x.paymentDays)===60?60:(x.due&&x.due===dateDue(x.issued,30)?30:60);
 const net=Number(x.exVat!=null?x.exVat:(Number(x.amount||0)/1.081))||0;
 const options=data.projects.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===x.project?'selected':'')+'>'+esc(p.name)+'</option>').join("");
 const fields='<label>Projekt<select name="project" required>'+options+'</select></label>'+
 '<label>Rechnungsnummer<input required name="number" value="'+esc(x.number)+'"></label>'+
 '<label>Kunde / Auftraggeber<input required name="customer" value="'+esc(x.customer)+'"></label>'+
 '<label>Rechnungsdatum<input required type="date" name="issued" value="'+esc(x.issued)+'"></label>'+
 '<label>Zahlungsfrist / Mahnung<select name="paymentDays"><option value="30" '+(days===30?'selected':'')+'>30 Tage netto</option><option value="60" '+(days===60?'selected':'')+'>60 Tage netto</option></select></label>'+
 '<label>Rechnungsbetrag exkl. MWST (CHF)<input type="number" name="exVat" required step="0.01" min="0.01" value="'+esc(net.toFixed(2))+'"></label>'+
 '<label>MWST-Satz<input readonly value="8,1 %"></label>'+
 '<div style="padding:12px;background:#eef6fa;border:1px solid #c6dfea;border-radius:8px"><b>Rechnung inkl. MWST</b><p id="nv-tax"></p><p id="nv-total"></p><small>Die vorhandene Rechnung wird erst beim Speichern geändert.</small></div>'+
 '<label>Erhaltener Betrag inkl. MWST (CHF)<input type="number" name="receivedAmount" min="0" step="0.01" value="'+esc(Number(x.receivedAmount||0).toFixed(2))+'"></label>'+
 '<label>Zahlungseingang am<input type="date" name="receivedDate" value="'+esc(x.receivedDate||"")+'"></label>'+
 '<label>Bemerkung<input name="notes" value="'+esc(x.notes||"")+'"></label>';
 form(prior?"Kundenrechnung bearbeiten":"Kundenrechnung erstellen",fields,function(v){
  const c=calc(v.exVat),received=Number(v.receivedAmount||0),term=Number(v.paymentDays);
  if(!String(v.number||"").trim()||!String(v.customer||"").trim()||!v.issued||
    !Number.isFinite(c.net)||c.net<=0||!Number.isFinite(received)||received<0||received>c.gross||![30,60].includes(term)){
   alert("Bitte Nettobetrag, Rechnungsdaten, Zahlung und Zahlungsfrist prüfen.");return false;
  }
  if(received>0&&!v.receivedDate){alert("Datum des Zahlungseingangs fehlt.");return false}
  const record={...x,...v,exVat:c.net,vatRate:RATE,vatAmount:c.tax,amount:c.gross,
   receivedAmount:received,paymentDays:term,due:dateDue(v.issued,term)};
  if(prior)data.debtors[i]=record;else data.debtors.push(record);
  logAction("Debitorenrechnung "+(prior?"bearbeitet":"erstellt"),record.number+" · 8,1 % MWST · "+term+" Tage netto");
 });
 const f=document.querySelector("#modal form");
 if(f){const update=()=>{const c=calc(f.elements.exVat?.value),a=document.getElementById("nv-tax"),b=document.getElementById("nv-total");
 if(a)a.textContent="MWST 8,1 %: "+cash(c.tax);
 if(b)b.textContent="Gesamtbetrag inkl. MWST: "+cash(c.gross)};
 f.elements.exVat?.addEventListener("input",update);update()}
}
window.editDebtor=edit;
window.NAVOLTA_DEBTOR_TERMS={calc,dateDue};
})();