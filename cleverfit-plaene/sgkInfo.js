(()=>{
 const d=document.createElement('dialog');d.id='sgkDetails';d.setAttribute('aria-labelledby','sgkHeading');
 d.innerHTML=`<style>
 #sgkDetails{box-sizing:border-box;padding:0 18px 18px;background:white;color:#14354c;border:0;border-radius:14px;width:min(620px,94vw);max-height:90dvh;font:15px/1.45 system-ui;overflow:auto;user-select:text}
 #sgkDetails::backdrop{background:#051a2bc9}
 #sgkDetails form{display:flex;position:sticky;top:0;align-items:center;gap:8px;background:white;padding:14px 0;border-bottom:1px solid #cfdfe8;justify-content:space-between}
 #sgkDetails p{margin:10px 0}#sgkDetails section{background:#fff1da;padding:12px;border-radius:9px;color:#653611}
 #sgkDetails a,#sgkDetails button{background:#085783;color:white;display:inline-block;border-radius:7px;border:none;padding:9px;font:bold 13px system-ui;text-decoration:none;margin:2px 0}
 </style><form method="dialog"><strong id="sgkHeading">Technikraum · +SS.22.1</strong><button>Schliessen</button></form>
 <p><b>Montagevorgabe vom 21.12.2026</b></p>
 <p>Standschrank auf dem Boden aufstellen. Die Leitungen aus den vorhandenen Bodenrohren über eine seitliche Kabelleiter nach oben führen. Über dem Schrank eine waagrechte Kabelleiter auf zwei Auslegern montieren. Alle Leitungen von oben in den Schrank einführen.</p>
 <p>Der Schaltanlagenbauer soll die Siemens LOGO! liefern und programmieren. Als Änderung ist ein Siemens-Kammschienensystem bis 125 A ohne die drei NH-Vorsicherungen –30F1, –30F3 und –30F5 vorgesehen.</p>
 <section><b>Abgleich mit dem Schema vom 20.12.2026 offen</b>
 <p>Blatt 8 zeigt noch Abgänge oben und unten. Blatt 30 enthält die drei NH-Vorsicherungen. Blatt 10 nennt 125 A Vorsicherung und einen Lasttrennschalter mit 160 A. Die Legende auf Blatt 5 nennt noch 100 A.</p>
 <p>Blatt 45 ordnet den Kühlschrank 45F1 zu. Die Kennzeichnung C16 und die Artikelangabe A9DC3613 sind abzugleichen.</p>
 Schrankmasse, Leiterseite, Kabelanzahl und Abstände im Modell sind schematisch. Schutzkonzept und Disposition vor Ausführung durch Elektroplanung und Schaltanlagenbauer bestätigen lassen.</section>
 <p><b>Originalblätter</b></p>
 <a target="_blank" rel="noopener" href="uv.pdf#page=11">8 · Disposition</a> <a target="_blank" rel="noopener" href="uv.pdf#page=12">10 · Einspeisung</a> <a target="_blank" rel="noopener" href="uv.pdf#page=14">30 · Grobabgänge</a> <a download="SS.22.1_2026-12-20.pdf" href="uv.pdf">PDF herunterladen</a>`;
 document.body.append(d);window.showSGK=()=>{d.showModal();d.scrollTop=0};
 document.querySelectorAll('[data-sgk]').forEach(b=>b.onclick=window.showSGK);
})();
