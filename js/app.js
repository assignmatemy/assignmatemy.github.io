/* AssignMate — studio penulisan tugasan (BM/EN). Tiada build step: fail ini dimuat terus oleh index.html. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LS={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){if(!LS._warned&&/quota|exceed/i.test(e.name+e.message)){LS._warned=1;setTimeout(()=>window.AM_T&&document.dispatchEvent(new CustomEvent('am-full')),0)}return false}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));

/* ---------- i18n (BM → EN) ---------- */
const D=window.AM_DICT||{};
let lang=LS.get('am.lang','ms');
const T=(s,v)=>{let r=lang==='en'&&D[s]!=null?D[s]:s;if(v)r=r.replace(/\{(\w+)\}/g,(m,k)=>v[k]);return r};
const SKIP='#ed,#biblio,#refList,#sRes,#aiParas,#aiKv,#natList,#sugList,#sugKv,#docList,#outline,#stat,#modal,script,style,textarea,.langbtn,[data-en]';
function applyLang(){document.documentElement.lang=lang==='en'?'en':'ms';
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;
 while(n=w.nextNode()){if(n._ms==null)n._ms=n.data;const k=n._ms.trim();if(k&&D[k]!=null)n.data=lang==='en'?n._ms.replace(k,D[k]):n._ms}
 $$('[data-en]').forEach(e=>{if(e.dataset.ms==null)e.dataset.ms=e.innerHTML;e.innerHTML=lang==='en'?e.dataset.en:e.dataset.ms});
 $$('[placeholder],[title],[aria-label]').forEach(e=>{if(e.closest('#ed'))return;e._at=e._at||{};['placeholder','title','aria-label'].forEach(a=>{if(!e.hasAttribute(a))return;if(e._at[a]==null)e._at[a]=e.getAttribute(a);const k=e._at[a];if(D[k]!=null)e.setAttribute(a,lang==='en'?D[k]:k)})});
 $$('.langbtn').forEach(b=>b.textContent=lang==='en'?'BM':'EN');
 setStat();$('#focusBtn').textContent=T(document.body.classList.contains('focus')?'Keluar fokus':'Fokus');
 if(!$('#rId').value)$('#refFormSum').textContent=T('+ Tambah rujukan');
 if(started){renderDocs();refresh();showTab(curTab);if(typeof applyMode==='function')applyMode()}window.AM_ACC?.render?.()}
document.addEventListener('click',e=>{if(e.target.closest('.langbtn')){lang=lang==='en'?'ms':'en';LS.set('am.lang',lang);applyLang();toast(lang==='en'?'Language: English':'Bahasa: Melayu')}});

let toastT;function toast(m,undo){document.querySelectorAll('.toast').forEach(x=>x.remove());clearTimeout(toastT);const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');const sp=document.createElement('span');sp.textContent=m;t.appendChild(sp);if(undo&&window.AM_UNDO){const b=document.createElement('button');b.type='button';b.className='tundo';b.textContent=T('↺ Buat asal');b.onmousedown=e=>e.preventDefault();b.onclick=()=>{t.remove();window.AM_UNDO()};t.appendChild(b);t.classList.add('hasbtn')}document.body.appendChild(t);toastT=setTimeout(()=>t.remove(),Math.max(3200,m.length*60))}
function modal(html,bind){$('#modalBox').innerHTML=html;$('#modal').hidden=false;bind&&bind($('#modalBox'))}
function closeModal(){$('#modal').hidden=true}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
{const box=$('#modalBox'),addX=()=>{if($('#modal').hidden||box.querySelector(':scope>.mclose'))return;const b=document.createElement('button');b.type='button';b.className='mclose';b.setAttribute('aria-label',T('Tutup'));b.title=T('Tutup');b.textContent='✕';b.onclick=()=>{$('#modal').hidden=true};box.prepend(b)};
 new MutationObserver(addX).observe(box,{childList:true});new MutationObserver(addX).observe($('#modal'),{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden&&!e.defaultPrevented)$('#modal').hidden=true})}
function confirmBox(msg,yes,ok){modal(`<h3>${esc(msg)}</h3><div class="row" style="margin-top:16px"><button class="sbtn pri" id="cY">${esc(yes||T('Ya'))}</button><button class="sbtn" id="cN">${T('Batal')}</button></div>`,b=>{b.querySelector('#cY').onclick=()=>{closeModal();ok()};b.querySelector('#cN').onclick=closeModal})}

/* ---------- sample + templates ---------- */
function sampleDoc(){const en=lang==='en';return{id:uid(),title:en?'Effective study techniques':'Teknik belajar berkesan',style:'apa',updated:Date.now(),demo:true,thesis:false,
refs:[
{id:'r1',type:'jurnal',authors:'Roediger, Henry L.; Karpicke, Jeffrey D.',year:'2006',title:'Test-enhanced learning: Taking memory tests improves long-term retention',source:'Psychological Science',vol:'17',iss:'3',pages:'249–255',doi:'10.1111/j.1467-9280.2006.01693.x'},
{id:'r2',type:'jurnal',authors:'Dunlosky, John; Rawson, Katherine A.; Marsh, Elizabeth J.; Nathan, Mitchell J.; Willingham, Daniel T.',year:'2013',title:"Improving students' learning with effective learning techniques: Promising directions from cognitive and educational psychology",source:'Psychological Science in the Public Interest',vol:'14',iss:'1',pages:'4–58',doi:'10.1177/1529100612453266'}],
html:en?`<h1>Effective Study Techniques among University Students</h1><p class="sub">Individual assignment draft</p><div class="toc" contenteditable="false"></div><h2>1 Introduction</h2><p>Many university students spend hours rereading their notes, yet the results do not always match the effort. Cognitive psychology research shows that how students study matters more than how long they study. Students who test themselves remember material for longer than students who only reread <span class="cite" contenteditable="false" data-ids="r1"></span>.</p><p>In today's fast-paced world, study techniques play a pivotal role in students' academic success. Moreover, it cannot be denied that students must master effective study skills. Furthermore, these skills not only enhance achievement but also foster holistic self-discipline.</p><h2>2 Techniques supported by research</h2><p>A major review evaluated ten study techniques and found that practice testing and distributed practice have high utility, while highlighting and rereading have low utility <span class="cite" contenteditable="false" data-ids="r2"></span>.</p><table><tr><th>Technique</th><th>Utility</th></tr><tr><td>Practice testing</td><td>High</td></tr><tr><td>Distributed practice</td><td>High</td></tr><tr><td>Rereading</td><td>Low</td></tr></table><p class="cap" data-k="Table"><span class="capn" contenteditable="false">Table 1:</span> Summary of study technique utility</p><h2>3 Conclusion</h2><p>Continue your argument here.</p>`:`<h1>Teknik Belajar Berkesan dalam Kalangan Pelajar Universiti</h1><p class="sub">Draf tugasan individu</p><div class="toc" contenteditable="false"></div><h2>1 Pengenalan</h2><p>Ramai pelajar universiti menghabiskan masa yang lama untuk membaca semula nota, tetapi hasilnya tidak selalu sepadan dengan usaha yang diberikan. Kajian psikologi kognitif menunjukkan bahawa cara belajar lebih penting daripada tempoh belajar. Pelajar yang menguji diri sendiri mengingati bahan lebih lama berbanding pelajar yang hanya membaca semula <span class="cite" contenteditable="false" data-ids="r1"></span>.</p><p>Dalam era globalisasi ini, teknik belajar memainkan peranan yang penting dalam kejayaan akademik pelajar. Tambahan pula, tidak dapat dinafikan bahawa pelajar perlu menguasai kemahiran belajar yang berkesan. Di samping itu, kemahiran ini bukan sahaja meningkatkan pencapaian malah membentuk disiplin diri yang holistik.</p><h2>2 Teknik yang disokong kajian</h2><p>Satu ulasan besar menilai sepuluh teknik belajar dan mendapati latihan menguji diri serta latihan berjarak mempunyai kegunaan yang tinggi, manakala menggariskan teks dan membaca semula mempunyai kegunaan yang rendah <span class="cite" contenteditable="false" data-ids="r2"></span>.</p><table><tr><th>Teknik</th><th>Kegunaan</th></tr><tr><td>Latihan menguji diri</td><td>Tinggi</td></tr><tr><td>Latihan berjarak</td><td>Tinggi</td></tr><tr><td>Membaca semula</td><td>Rendah</td></tr></table><p class="cap" data-k="Jadual"><span class="capn" contenteditable="false">Jadual 1:</span> Ringkasan kegunaan teknik belajar</p><h2>3 Kesimpulan</h2><p>Teruskan hujah anda di sini.</p>`}}
const TPL={
tugasan:{n:['Tugasan pendek','Short assignment'],d:['Pengenalan, isi, perbincangan, kesimpulan','Introduction, body, discussion, conclusion'],s:[
 {h:['Pengenalan','Introduction'],g:['Perkenalkan topik, beri latar belakang ringkas, dan nyatakan apa yang akan dibincangkan.','Introduce the topic, give brief background, and say what you will discuss.'],w:[150,300]},
 {h:['Isi utama','Main points'],g:['Huraikan 2 hingga 4 poin utama. Satu poin satu perenggan, dan sokong setiap poin dengan sumber.','Explain 2 to 4 main points. One point per paragraph, each supported by a source.'],w:[400,800]},
 {h:['Perbincangan','Discussion'],g:['Bandingkan pandangan, beri contoh, dan nyatakan pendapat anda yang disokong bukti.','Compare views, give examples, and state your evidence-based opinion.'],w:[200,400]},
 {h:['Kesimpulan','Conclusion'],g:['Rumuskan poin utama dan jawab soalan tugasan. Jangan tambah idea baharu.','Summarise the main points and answer the assignment question. Do not add new ideas.'],w:[100,200]}]},
esei:{n:['Esei','Essay'],d:['Pengenalan, 3 hujah, kesimpulan','Introduction, 3 arguments, conclusion'],s:[
 {h:['Pengenalan','Introduction'],g:['Mulakan dengan ayat yang menarik, beri latar ringkas, dan akhiri dengan hujah utama (tesis) esei anda.','Open with an engaging sentence, give brief background, and end with your main argument (thesis).'],w:[150,250]},
 {h:['Hujah pertama','First argument'],g:['Ayat topik, huraian, bukti dengan sitasi, dan kaitkan semula dengan hujah utama.','Topic sentence, explanation, evidence with citations, and link back to your thesis.'],w:[200,350]},
 {h:['Hujah kedua','Second argument'],g:['Ayat topik, huraian, bukti dengan sitasi, dan kaitkan semula dengan hujah utama.','Topic sentence, explanation, evidence with citations, and link back to your thesis.'],w:[200,350]},
 {h:['Hujah ketiga','Third argument'],g:['Ayat topik, huraian, bukti dengan sitasi, dan kaitkan semula dengan hujah utama.','Topic sentence, explanation, evidence with citations, and link back to your thesis.'],w:[200,350]},
 {h:['Kesimpulan','Conclusion'],g:['Ulang hujah utama dengan ayat lain, rumuskan ketiga-tiga hujah, dan tutup dengan implikasi.','Restate your thesis in new words, sum up the three arguments, and close with an implication.'],w:[100,200]}]},
laporan:{n:['Laporan','Report'],d:['Abstrak hingga cadangan','Abstract to recommendations'],s:[
 {h:['Abstrak','Abstract'],g:['Dalam satu perenggan: tujuan, kaedah, dapatan utama dan kesimpulan.','In one paragraph: purpose, method, key findings and conclusion.'],w:[150,250]},
 {h:['Pengenalan','Introduction'],g:['Latar belakang, masalah atau isu, dan objektif laporan.','Background, the problem or issue, and the aims of the report.'],w:[300,500]},
 {h:['Metodologi','Methodology'],g:['Bagaimana maklumat dikumpul: sumber, responden, alat dan langkah.','How the information was gathered: sources, respondents, tools and steps.'],w:[200,400]},
 {h:['Dapatan','Findings'],g:['Bentangkan apa yang ditemui, guna jadual atau rajah. Jangan tafsir lagi di sini.','Present what you found, with tables or figures. Do not interpret yet.'],w:[300,600]},
 {h:['Perbincangan','Discussion'],g:['Terangkan maksud dapatan, bandingkan dengan sumber lain, dan nyatakan batasan.','Explain what the findings mean, compare with other sources, and note limitations.'],w:[300,600]},
 {h:['Kesimpulan dan cadangan','Conclusion and recommendations'],g:['Rumuskan dapatan utama, kemudian beri cadangan yang jelas dan boleh dilaksanakan.','Sum up the key findings, then give clear, practical recommendations.'],w:[150,300]}]},
amali:{n:['Laporan amali / makmal','Lab / practical report'],d:['Objektif, kaedah, keputusan, perbincangan','Aim, method, results, discussion'],s:[
 {h:['Objektif','Objective'],g:['Nyatakan apa yang ingin dicapai atau diuji dalam amali ini.','State what the practical aims to achieve or test.'],w:[30,80]},
 {h:['Pengenalan dan teori','Introduction and theory'],g:['Terangkan konsep atau teori yang berkaitan, dengan sitasi.','Explain the relevant concepts or theory, with citations.'],w:[150,400]},
 {h:['Bahan dan radas','Materials and apparatus'],g:['Senaraikan bahan dan radas yang digunakan.','List the materials and apparatus used.'],w:[30,150]},
 {h:['Kaedah','Method'],g:['Terangkan langkah demi langkah apa yang dilakukan, dalam bentuk lepas.','Describe step by step what was done, in the past tense.'],w:[100,300]},
 {h:['Keputusan','Results'],g:['Bentangkan data dalam jadual atau graf yang berlabel. Jangan tafsir lagi di sini.','Present the data in labelled tables or graphs. Do not interpret yet.'],w:[80,300]},
 {h:['Perbincangan','Discussion'],g:['Tafsir keputusan, bandingkan dengan teori, dan bincangkan punca ralat.','Interpret the results, compare with theory, and discuss sources of error.'],w:[200,500]},
 {h:['Kesimpulan','Conclusion'],g:['Jawab objektif: adakah ia tercapai, dan apa yang dipelajari.','Answer the objective: was it met, and what was learned.'],w:[50,150]}]},
jurnal:{n:['Artikel jurnal (IMRaD)','Journal article (IMRaD)'],d:['Abstrak, pengenalan, kaedah, dapatan, perbincangan','Abstract, introduction, methods, results, discussion'],s:[
 {h:['Abstrak','Abstract'],g:['Satu perenggan: tujuan, kaedah, dapatan utama dan sumbangan kajian.','One paragraph: aim, method, key findings and contribution.'],w:[150,250],nonum:1},
 {h:['Kata kunci','Keywords'],g:['3 hingga 6 kata kunci, dipisahkan dengan koma.','3 to 6 keywords, separated by commas.'],w:[3,12],nonum:1},
 {h:['Pengenalan','Introduction'],g:['Latar belakang, jurang kajian (apa yang belum diketahui), dan objektif kajian ini.','Background, the research gap (what is not yet known), and this study\'s aim.'],w:[500,900]},
 {h:['Kajian literatur','Literature review'],g:['Susun ikut tema. Bandingkan kajian lepas, dan tunjukkan jurang yang kajian ini isi.','Organise by theme. Compare past studies and show the gap this study fills.'],w:[800,1500]},
 {h:['Metodologi','Methodology'],g:['Reka bentuk, peserta atau sampel, instrumen, prosedur dan analisis data.','Design, participants or sample, instruments, procedure and data analysis.'],w:[400,800]},
 {h:['Dapatan','Results'],g:['Bentangkan dapatan ikut objektif, dengan jadual atau rajah. Jangan tafsir lagi.','Report findings by objective, with tables or figures. No interpretation yet.'],w:[500,1000]},
 {h:['Perbincangan','Discussion'],g:['Tafsir dapatan, bandingkan dengan kajian lepas, nyatakan implikasi dan batasan.','Interpret the findings, compare with past studies, and state implications and limitations.'],w:[600,1200]},
 {h:['Kesimpulan','Conclusion'],g:['Rumuskan sumbangan utama kajian dan cadangan kajian akan datang.','Sum up the main contribution and suggest future research.'],w:[200,400]}]},
proposal:{n:['Kertas cadangan (proposal FYP)','Research proposal (FYP)'],d:['Pengenalan, literatur, metodologi, jadual kerja','Introduction, literature, methodology, timeline'],s:[
 {h:['Pengenalan','Introduction'],w:[800,1500],sub:[
  {h:['Latar belakang kajian','Background of the study'],g:['Konteks topik dan mengapa ia penting sekarang.','The context of the topic and why it matters now.']},
  {h:['Pernyataan masalah','Problem statement'],g:['Masalah utama, bukti ia wujud, kesannya, dan jurang yang belum dikaji.','The main problem, evidence it exists, its impact, and the gap not yet studied.']},
  {h:['Objektif kajian','Research objectives'],g:['3 hingga 4 objektif, bermula dengan kata kerja seperti mengenal pasti, menganalisis, menilai.','3 to 4 objectives, starting with verbs such as identify, analyse, evaluate.']},
  {h:['Persoalan kajian','Research questions'],g:['Satu soalan untuk setiap objektif.','One question for each objective.']},
  {h:['Kepentingan kajian','Significance of the study'],g:['Siapa yang mendapat manfaat dan bagaimana.','Who benefits and how.']}]},
 {h:['Kajian literatur','Literature review'],g:['Ringkaskan kajian lepas ikut tema dan tunjukkan jurang kajian. Guna Jadual sorotan literatur.','Summarise past studies by theme and show the gap. Use the Literature review table.'],w:[1000,2000]},
 {h:['Metodologi','Methodology'],w:[600,1200],sub:[
  {h:['Reka bentuk kajian','Research design'],g:['Kuantitatif, kualitatif atau gabungan, dan sebabnya.','Quantitative, qualitative or mixed, and why.']},
  {h:['Populasi dan sampel','Population and sample'],g:['Siapa responden, berapa ramai, dan cara mereka dipilih.','Who the respondents are, how many, and how they are chosen.']},
  {h:['Instrumen kajian','Research instrument'],g:['Soal selidik, temu bual atau pemerhatian, dan cara kesahan diuji.','Questionnaire, interview or observation, and how validity is checked.']},
  {h:['Kaedah analisis data','Data analysis'],g:['Contohnya statistik deskriptif dengan SPSS, atau analisis tematik.','For example descriptive statistics in SPSS, or thematic analysis.']}]},
 {h:['Jadual kerja','Timeline'],g:['Senaraikan aktiviti dan minggu atau bulan ia akan dibuat. Tekan Jadual di bar atas.','List each activity and the week or month it will happen. Tap Table in the top bar.'],w:[30,200]},
 {h:['Jangkaan hasil','Expected outcomes'],g:['Apa yang anda jangka akan ditemui, dan sumbangan kajian.','What you expect to find, and the study\'s contribution.'],w:[150,300]}]},
litrev:{n:['Kajian literatur','Literature review'],d:['Ikut tema, jurang kajian, kesimpulan','By theme, research gap, conclusion'],s:[
 {h:['Pengenalan','Introduction'],g:['Skop sorotan: topik, tempoh tahun, dan cara sumber dicari.','Scope of the review: topic, years covered, and how sources were found.'],w:[150,300]},
 {h:['Tema pertama','First theme'],g:['Bandingkan beberapa kajian dalam tema ini: persamaan, perbezaan dan sebabnya.','Compare several studies on this theme: similarities, differences and why.'],w:[300,600]},
 {h:['Tema kedua','Second theme'],g:['Bandingkan beberapa kajian dalam tema ini: persamaan, perbezaan dan sebabnya.','Compare several studies on this theme: similarities, differences and why.'],w:[300,600]},
 {h:['Tema ketiga','Third theme'],g:['Bandingkan beberapa kajian dalam tema ini: persamaan, perbezaan dan sebabnya.','Compare several studies on this theme: similarities, differences and why.'],w:[300,600]},
 {h:['Jurang kajian','Research gap'],g:['Apa yang masih belum dikaji atau tidak konsisten dalam kajian lepas.','What is still unstudied or inconsistent in past research.'],w:[150,300]},
 {h:['Kesimpulan','Conclusion'],g:['Rumuskan apa yang diketahui dan apa yang perlu dikaji seterusnya.','Sum up what is known and what needs studying next.'],w:[100,250]}]},
tesis:{n:['Tesis 5 bab','5-chapter thesis'],d:['Bab 1 hingga Bab 5, dengan subtopik','Chapters 1 to 5, with subsections'],s:[
 {h:['Bab 1: Pengenalan','Chapter 1: Introduction'],w:[2000,4000],sub:[
  {h:['Latar belakang kajian','Background of the study'],g:['Konteks topik dan mengapa ia penting sekarang.','The context of the topic and why it matters now.']},
  {h:['Pernyataan masalah','Problem statement'],g:['Masalah utama, bukti ia wujud, kesannya, dan jurang yang belum dikaji.','The main problem, evidence it exists, its impact, and the gap not yet studied.']},
  {h:['Objektif kajian','Research objectives'],g:['3 hingga 4 objektif, bermula dengan kata kerja seperti mengenal pasti, menganalisis, menilai.','3 to 4 objectives, starting with verbs such as identify, analyse, evaluate.']},
  {h:['Persoalan kajian','Research questions'],g:['Satu soalan untuk setiap objektif.','One question for each objective.']},
  {h:['Kepentingan kajian','Significance of the study'],g:['Siapa yang mendapat manfaat dan bagaimana.','Who benefits and how.']},
  {h:['Skop dan batasan kajian','Scope and limitations'],g:['Apa yang dikaji dan tidak dikaji, serta batasannya.','What is and is not covered, and the limitations.']}]},
 {h:['Bab 2: Kajian literatur','Chapter 2: Literature review'],g:['Susun ikut tema atau pemboleh ubah. Bandingkan kajian lepas, terangkan teori, dan akhiri dengan jurang kajian serta kerangka konsep.','Organise by theme or variable. Compare past studies, explain the theory, and end with the gap and conceptual framework.'],w:[4000,8000]},
 {h:['Bab 3: Metodologi kajian','Chapter 3: Research methodology'],w:[2000,4000],sub:[
  {h:['Reka bentuk kajian','Research design'],g:['Kuantitatif, kualitatif atau gabungan, dan sebabnya.','Quantitative, qualitative or mixed, and why.']},
  {h:['Populasi dan sampel','Population and sample'],g:['Siapa responden, berapa ramai, dan cara mereka dipilih.','Who the respondents are, how many, and how they were chosen.']},
  {h:['Instrumen kajian','Research instrument'],g:['Soal selidik, temu bual atau pemerhatian, serta kesahan dan kebolehpercayaan.','Questionnaire, interview or observation, plus validity and reliability.']},
  {h:['Kaedah analisis data','Data analysis'],g:['Contohnya statistik deskriptif dengan SPSS, atau analisis tematik.','For example descriptive statistics in SPSS, or thematic analysis.']}]},
 {h:['Bab 4: Dapatan kajian','Chapter 4: Findings'],g:['Bentangkan dapatan ikut objektif atau persoalan kajian, dengan jadual dan rajah berlabel.','Present findings by objective or research question, with labelled tables and figures.'],w:[3000,6000]},
 {h:['Bab 5: Perbincangan, cadangan dan kesimpulan','Chapter 5: Discussion, recommendations and conclusion'],g:['Bincangkan dapatan berbanding kajian lepas, nyatakan implikasi, cadangan kajian akan datang, dan kesimpulan.','Discuss findings against past studies, state implications, future research and the conclusion.'],w:[2000,4000]}]}};
const LI=()=>lang==='en'?1:0;
function tplHtml(k,title){const t=TPL[k],L=LI();let h=`<h1>${esc(title)}</h1><p class="sub">${T('Nama · No. matrik · Kursus')}</p><div class="toc" contenteditable="false"></div>`;let n=0;
 const para=g=>g?`<p class="hint" data-hint="${esc(g[L])}"><br></p>`:'<p><br></p>';
 t.s.forEach(sec=>{const num=sec.nonum?'':/^(Bab|Chapter) \d/.test(sec.h[L])?(++n,''):`${++n} `;h+=`<h2${sec.w?` data-w="${sec.w[0]}-${sec.w[1]}"`:''}>${num}${esc(sec.h[L])}</h2>`;
  if(sec.sub){(sec.g?h+=para(sec.g):0);sec.sub.forEach((s,j)=>{h+=`<h3>${n}.${j+1} ${esc(s.h[L])}</h3>${para(s.g)}`})}else h+=para(sec.g)});return h}

/* ---------- 4 format dokumen siap (Halaman kosong / Tugasan / Laporan / Tesis) ---------- */
function fmtDoc(kind,title){const L=LI(),B=(ms,en)=>L?en:ms,pb=()=>`<div class="pbr" contenteditable="false" data-l="${esc(T('Pemisah halaman'))}"></div>`,
 c=(t,b)=>`<p style="text-align:center">${b?'<b>':''}${esc(t)}${b?'</b>':''}</p>`,gap='<p style="text-align:center"><br></p>',
 hint=g=>`<p class="hint" data-hint="${esc(g)}"><br></p>`,h2=(t,w,ctr)=>`<h2${w?` data-w="${w}"`:''}${ctr?' style="text-align:center"':''}>${esc(t)}</h2>`,H=(t,w)=>h2(t.toUpperCase(),w,1),ti=esc(title);
 const refs=h2(B('Rujukan','References'))+hint(B('Tekan "Masukkan senarai rujukan" dalam alat Rujukan. Senarai disusun mengikut abjad secara automatik.','Use "Insert reference list" in the References tool. The list is sorted alphabetically for you.'));
 const toc=`<div class="toc" contenteditable="false"></div>`;
 if(kind==='blank')return{html:`<h1>${ti}</h1><p><br></p>`,lay:{mg:'biasa',ls:1.5,ps:8,pn:true,thesis:false}};
 if(kind==='tugasan'){const t=TPL.tugasan;let s='',n=0;t.s.forEach(x=>{s+=h2(`${++n} ${x.h[L]}`,x.w.join('-'))+hint(x.g[L])});
  return{html:c(B('NAMA UNIVERSITI / KOLEJ','UNIVERSITY / COLLEGE NAME'),true)+c(B('FAKULTI / PUSAT PENGAJIAN','FACULTY / SCHOOL'))+gap+c(B('KOD KURSUS: NAMA KURSUS','COURSE CODE: COURSE NAME'),true)+gap+`<h1>${ti}</h1>`+gap+
   c(B('Disediakan oleh:','Prepared by:'),true)+c(B('Nama pelajar · No. matrik','Student name · Matric no.'))+gap+c(B('Disediakan untuk:','Prepared for:'),true)+c(B('Nama pensyarah','Lecturer name'))+gap+c(B('Tarikh hantar: ','Submission date: ')+'DD/MM/YYYY')+
   pb()+toc+pb()+s+refs,lay:{mg:'biasa',ls:1.5,ps:8,pn:true,thesis:false}}}
 if(kind==='laporan'){const t=TPL.laporan;let s='',n=0;t.s.slice(1).forEach(x=>{s+=h2(`${++n} ${x.h[L]}`,x.w.join('-'))+hint(x.g[L])});
  return{html:c(B('NAMA UNIVERSITI / ORGANISASI','UNIVERSITY / ORGANISATION NAME'),true)+gap+c(B('LAPORAN','REPORT'),true)+`<h1>${ti}</h1>`+gap+c(B('Disediakan oleh:','Prepared by:'),true)+c(B('Nama · No. matrik / jawatan','Name · Matric no. / position'))+gap+
   c(B('Disediakan untuk:','Prepared for:'),true)+c(B('Nama pensyarah / penyelia / jabatan','Lecturer / supervisor / department'))+gap+c(B('Tarikh: ','Date: ')+'DD/MM/YYYY')+
   pb()+h2(B('Abstrak','Abstract'),'150-250')+hint(t.s[0].g[L])+pb()+toc+pb()+s+refs+h2(B('Lampiran','Appendices'))+hint(B('Masukkan borang soal selidik, data mentah atau dokumen sokongan di sini.','Add questionnaires, raw data or supporting documents here.')),
   lay:{mg:'biasa',ls:1.5,ps:8,pn:true,thesis:false}}}
 if(kind==='tesis'){const t=TPL.tesis;let s='',n=0;t.s.forEach((x,i)=>{n++;s+=(i?pb():'')+H(x.h[L],x.w.join('-'));if(x.g)s+=hint(x.g[L]);(x.sub||[]).forEach((y,j)=>{s+=`<h3>${n}.${j+1} ${esc(y.h[L])}</h3>`+hint(y.g[L])})});
  return{html:`<h1>${esc(title.toUpperCase())}</h1>`+gap+gap+c(B('NAMA PENUH PELAJAR','STUDENT FULL NAME'),true)+gap+gap+
   c(B('Tesis ini dikemukakan sebagai memenuhi sebahagian daripada syarat penganugerahan Ijazah Sarjana Muda / Sarjana ____________','This thesis is submitted in partial fulfilment of the requirements for the award of the degree of Bachelor / Master of ____________'))+gap+
   c(B('FAKULTI ____________','FACULTY OF ____________'),true)+c(B('NAMA UNIVERSITI','UNIVERSITY NAME'),true)+gap+c(B('BULAN TAHUN','MONTH YEAR'),true)+
   pb()+H(B('Pengakuan','Declaration'))+hint(B('Saya akui karya ini adalah hasil kerja saya sendiri kecuali nukilan dan ringkasan yang tiap-tiap satunya telah saya jelaskan sumbernya. Tandatangan, nama dan tarikh.','I declare that this work is my own except for quotations and summaries, each of which has been acknowledged. Signature, name and date.'))+
   pb()+H(B('Penghargaan','Acknowledgements'))+hint(B('Ucapan terima kasih kepada penyelia, pensyarah, keluarga dan responden.','Thank your supervisor, lecturers, family and respondents.'))+
   pb()+H(B('Abstrak','Abstrak'),'250-350')+hint(B('Satu perenggan dalam Bahasa Melayu: tujuan, kaedah, dapatan utama dan kesimpulan.','One paragraph in Malay: aim, method, key findings and conclusion.'))+
   pb()+H('Abstract','250-350')+hint(B('Versi Bahasa Inggeris bagi abstrak di atas.','The English version of the abstract.'))+
   pb()+toc+pb()+H(B('Senarai jadual','List of tables'))+hint(B('Senaraikan setiap jadual dan nombor halamannya.','List each table and its page number.'))+H(B('Senarai rajah','List of figures'))+hint(B('Senaraikan setiap rajah dan nombor halamannya.','List each figure and its page number.'))+
   pb()+s+pb()+H(B('Rujukan','References'))+refs.slice(refs.indexOf('</h2>')+5)+pb()+H(B('Lampiran','Appendices'))+hint(B('Soal selidik, surat kebenaran, output analisis dan dokumen sokongan.','Questionnaire, permission letters, analysis output and supporting documents.')),
   lay:{mg:'tesis',ls:2,ps:0,pn:true,thesis:true}}}}
const FMT=[['blank','📄','Halaman kosong','Blank page','Kertas kosong, sedia untuk ditulis','An empty page, ready to write'],
 ['tugasan','📝','Tugasan','Assignment','Muka depan, kandungan, pengenalan hingga kesimpulan, rujukan','Cover page, contents, introduction to conclusion, references'],
 ['laporan','📊','Laporan','Report','Muka depan, abstrak, kandungan, bab laporan, rujukan, lampiran','Cover page, abstract, contents, report sections, references, appendices'],
 ['tesis','🎓','Tesis / disertasi','Thesis / dissertation','Format tesis lengkap: pengakuan, abstrak, Bab 1 hingga 5, margin kiri 4 cm, jarak baris 2.0','Full thesis format: declaration, abstract, Chapters 1 to 5, 4 cm left margin, double spacing']];
function newFmt(kind,title){const f=fmtDoc(kind,title);save();const d={id:uid(),title,style:doc.style||'apa',updated:Date.now(),refs:[],html:f.html,...f.lay};docs.push(d);load(d);save(true);renderDocs();closeDrawers();
 if(kind!=='blank')toast(T('Format siap ✓ Tekan pada tulisan kelabu dan mula menaip. Isi muka depan dengan maklumat anda.'))}

/* panduan 'Cara guna' dilipat (satu baris) supaya panel ringkas */
function foldHowto(){$$('.panel .howto').forEach(h=>{if(h.dataset.fold)return;h.dataset.fold=1;const d=document.createElement('details');d.className='hfold';const s=document.createElement('summary');s.innerHTML='ⓘ Cara guna';s.dataset.en='ⓘ How to use';d.appendChild(s);h.parentNode.insertBefore(d,h);d.appendChild(h);h.classList.remove('howto');h.classList.add('hbody')})}
/* ---------- state ---------- */
const ed=$('#ed');let started=false;
let DK='am.docs',docs=[],doc=null;
let mem=null; // senarai selepas segerak; diguna jika storan peranti penuh
function initDocs(){docs=mem&&mem.k===DK?mem.l:LS.get(DK,null);if(!Array.isArray(docs)||!docs.some(d=>!d.trash))docs=[...(Array.isArray(docs)?docs:[]),sampleDoc()];doc=docs.find(d=>d.id===LS.get(DK+'.cur','')&&!d.trash)||docs.find(d=>!d.trash);setTimeout(purgeTrash,4000)}
/* Segerak: d.base = versi awan (ms) yang menjadi asal salinan ini. d.updated > d.base bermaksud ada perubahan yang belum sampai ke awan. */
const isDirty=d=>!!d&&!d.demo&&!d.deleted&&(d.base==null||(d.updated||0)>d.base);
const stamp=d=>d.updated=Math.max(Date.now(),(d.updated||0)+1,(d.base||0)+1);
const sameDoc=(a,b)=>sigOf(a)===sigOf(b)&&(a.trash||0)===(b.trash||0);
let localOk=true;
/* Tulis ke peranti tanpa menindih dokumen yang lebih baharu dari tab lain. */
function persist(){const cur=LS.get(DK,[]),gone=window.AM_APP.gone();
 if(Array.isArray(cur))cur.forEach(c=>{if(!c||!c.id||gone.has(c.id))return;const i=docs.findIndex(d=>d.id===c.id);if(i<0)docs.push(c);else if(docs[i]!==doc&&(c.updated||0)>(docs[i].updated||0))docs[i]=c});
 localOk=LS.set(DK,docs);return localOk}
/* Dua versi berbeza: versi awan kekal pada id asal, versi peranti ini menjadi dokumen sendiri. Tiada yang dibuang. */
function forkDoc(l,remote,list){const old=l.id,data=LS.get('am.data:'+old,null);l.id=uid();delete l.base;l.title=(l.title||T('Tanpa tajuk'))+' '+T('(versi peranti ini)');stamp(l);if(data)LS.set('am.data:'+l.id,data);list.push(remote);
 setTimeout(()=>toast(T('Dokumen ini juga diedit di peranti lain. Kedua-dua versi disimpan dalam Dokumen saya.')),900)}
/* Antara muka untuk account.js */
window.AM_APP={
 toast(m){toast(m)},
 setKey(k){DK=k},
 merge(rows){if(started&&pending)save();let list=started?docs:LS.get(DK,null);if(!Array.isArray(list))list=[];const gone=new Set(LS.get(DK+'.gone',[]));list=list.filter(d=>d&&!gone.has(d.id));
  (rows||[]).forEach(r=>{const d=r.data;if(!d||!d.id||gone.has(d.id))return;const b=Date.parse(r.updated_at)||d.updated||0,i=list.findIndex(x=>x.id===d.id),l=list[i];
   const edited=l&&(l.base!=null?(l.updated||0)>l.base:(l.updated||0)>(d.updated||0));
   if(d.deleted){if(l&&!(edited&&l.base!=null))list.splice(i,1);return}
   const R={...d,base:b};if(!l){list.push(R);return}
   if(!edited){if(l.base!==b)list[i]=R;return}
   if(l.base===b)return;
   if(l.base==null||window.AM_ACC?.known?.(d.id,b)){l.base=b;return}
   if(sameDoc(l,d)){list[i]=R;return}
   forkDoc(l,R,list)});
  mem={k:DK,l:list};localOk=LS.set(DK,list);
  if(started){docs=list;if(!docs.includes(doc)){const n=docs.find(d=>d.id===doc.id&&!d.trash)||docs.find(d=>!d.trash);if(n)load(n);else{const s=sampleDoc();docs.push(s);load(s)}}else $('#docTitle').value=doc.title;renderDocs();setStat()}},
 conflict(l,data,base){if(started&&l===doc&&pending)save();forkDoc(l,{...data,base},docs);if(l===doc){$('#docTitle').value=l.title;SIG.set(l,sigOf({...l,html:curHtml()}));LS.set(DK+'.cur',l.id)}persist();renderDocs();setStat()},
 synced(d,base){d.base=base;if(!started)return;persist();setStat()},
 dirty(){return (window.AM_APP.all()||[]).filter(isDirty)},
 status(){setStat()},
 gone(){return new Set(LS.get(DK+'.gone',[]))},
 all(){return started?docs:mem&&mem.k===DK?mem.l:LS.get(DK,[])||[]},
 isStarted(){return started},
 key(){return DK}
};
window.AM_T=(s,v)=>T(s,v);window.AM_LANG=()=>lang;
try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(e){}
function unnest(){
 /* teks biasa di luar perenggan (dari versi lama) dijadikan perenggan */
 [...ed.childNodes].forEach(n=>{if(n.nodeType===3&&n.data.trim()){const p=document.createElement('p');n.before(p);p.append(n)}else if(n.nodeName==='DIV'&&!n.className&&!n.querySelector('p,div,table,ul,ol,h1,h2,h3,h4,blockquote')){const p=document.createElement('p');if(n.getAttribute('style'))p.setAttribute('style',n.getAttribute('style'));p.append(...n.childNodes);n.replaceWith(p)}});
 ed.querySelectorAll('td table,th table,h1 table,h2 table,h3 table,h1 .toc,h2 .toc,h3 .toc').forEach(t=>{let o=t;while(o.parentNode!==ed&&o.parentNode)o=o.parentNode;const cap=t.nextElementSibling?.classList.contains('cap')?t.nextElementSibling:null;o.after(t);if(cap)t.after(cap)})}
function load(d){doc=d;fixRefs(d);hist.length=0;progT=0;olHist=[];$('#olUndo').hidden=true;ed.innerHTML=d.html;unnest();$('#docTitle').value=d.title;$('#citeStyle').value=d.style||'apa';applyLayout(d);$('#demoNote').hidden=!d.demo;if(typeof selHintShow==='function')selHintShow();natPrev=null;$('#natUndo').disabled=true;refresh();SIG.set(d,sigOf({...d,html:curHtml(),title:$('#docTitle').value.trim()||T('Tanpa tajuk')}));renderDocs();LS.set(DK+'.cur',d.id);setStat()}
const SIG=new WeakMap(),sigOf=d=>[d.html,d.title,d.style,JSON.stringify(d.refs||[]),d.mg,d.ls,d.ps,d.pn,d.thesis,d.demo?1:0,JSON.stringify(d.script||null),d.brief||'',d.rubric||'',d.tgt||'',(d.sqOk||[]).join('|'),d.fn||'',d.fs||'',d.al||'',d.ind?1:0,JSON.stringify(d.fmt||null)].join('\u0001');
function demoCheck(){if(!doc.demo)return;const w=words(ed.innerText).length;if(doc.demoWc==null){doc.demoWc=w;return}if(Math.abs(w-doc.demoWc)>30||!['Teknik belajar berkesan','Effective study techniques'].includes($('#docTitle').value.trim())){delete doc.demo;delete doc.demoWc;$('#demoNote').hidden=true;if(typeof selHintShow==='function')selHintShow()}}
const curHtml=()=>ed.innerHTML.replace(/ class="([^"]*)"/g,(m,c)=>{const k=c.split(/\s+/).filter(x=>x&&x!=='flash'&&x!=='amflash').join(' ');return k?` class="${k}"`:''});
/* force: dokumen baharu/salinan mesti disimpan walaupun isinya belum diubah */
function save(force){pending=false;demoCheck();doc.html=curHtml();doc.title=$('#docTitle').value.trim()||T('Tanpa tajuk');const sg=sigOf(doc);if(force===true||sg!==SIG.get(doc)){stamp(doc);SIG.set(doc,sg);persist();window.AM_ACC?.push?.(doc)}LS.set(DK+'.cur',doc.id);setStat()}
/* Status jujur: "Disimpan" hanya jika kerja memang ada dalam peranti atau akaun. */
function showStat(k,t){const s=$('#saved');s.dataset.s=k;s.textContent=T(t);s.title=T(t)}
let warnedLost=false;
function setStat(){if(!doc||pending)return;const acc=window.AM_ACC,trial=!acc||acc.isTrial(),bad=!trial&&acc.cloudBad(doc.id);
 if(localOk){showStat(bad?'dev':'ok',bad?'Disimpan dalam peranti':'Disimpan');warnedLost=false;return}
 if(!trial&&!isDirty(doc)){showStat('ok','Disimpan');warnedLost=false;return}
 if(trial||bad){showStat('bad','Belum disimpan');if(!warnedLost){warnedLost=true;setTimeout(()=>toast(T('Dokumen ini BELUM disimpan: storan peranti penuh dan akaun tidak dapat dihubungi. Jangan tutup tab ini. Kami akan cuba lagi secara automatik.')),50)}return}
 showStat('busy','Menyimpan…')}
const unsafe=()=>!localOk&&docs.some(isDirty);
/* Semak versi awan selepas dokumen dibuka, supaya kita tidak mengedit salinan lama. */
async function freshen(){if(!started||!doc||!window.AM_ACC?.pull)return;const me=doc,r=await AM_ACC.pull(me.id);if(!r||r.data.deleted||doc!==me||r.base===me.base||AM_ACC.known(me.id,r.base))return;
 if(pending)return;if(isDirty(me)){AM_ACC.push(me);return}
 const i=docs.indexOf(me);if(i<0)return;docs[i]={...r.data,base:r.base};load(docs[i]);persist();toast(T('Dokumen dikemas kini dengan versi terbaru dari peranti lain.'))}
/* Tab lain dalam pelayar yang sama menyimpan perubahan */
addEventListener('storage',e=>{if(!started||e.key!==DK||!e.newValue)return;let L;try{L=JSON.parse(e.newValue)}catch(x){return}if(!Array.isArray(L))return;const gone=window.AM_APP.gone();
 L.forEach(c=>{if(!c||!c.id||gone.has(c.id))return;const i=docs.findIndex(d=>d.id===c.id),m=docs[i];if(!m){docs.push(c);return}
  if((c.updated||0)===(m.updated||0)){if((c.base||0)>(m.base||0))m.base=c.base;return}
  if((c.updated||0)<(m.updated||0)||(m===doc&&pending))return;window.AM_ACC?.know?.(c.id,c.updated);docs[i]=c;if(m===doc&&!c.trash)load(c)});renderDocs()});
let tmr;let pending=false;function dirty(){pending=true;showStat('busy','Menyimpan…');clearTimeout(tmr);tmr=setTimeout(()=>{save();renderDocs()},600)}
let rt;function refresh(){if(window.CSS?.highlights?.has('amsug')){const h=CSS.highlights.get('amsug');const r=[...h][0];if(!r||!ed.contains(r.startContainer)||r.collapsed)CSS.highlights.delete('amsug')}renumber();updateTOC();renderCites();renderOutline();renderStats();clearTimeout(rt);rt=setTimeout(()=>{if(curTab==='ai')runAI();if(curTab==='proof')runSug();if(curTab==='ai')natPreview()},500)}
ed.addEventListener('input',()=>{ed.querySelectorAll('p.hint').forEach(p=>{if(p.textContent.trim()||p.querySelector('img,table,span.cite'))p.classList.remove('hint')});dirty();refresh()});
$('#docTitle').addEventListener('input',dirty);

/* ---------- docs list ---------- */
function words(t){return t.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu)||[]}
let docQ='',docAll=false;
function renderDocs(){const box=$('#docList'),fmt=t=>new Date(t).toLocaleDateString(lang==='en'?'en-GB':'ms-MY',{day:'numeric',month:'short'});
 const all=docs.filter(d=>!d.trash).sort((a,b)=>b.updated-a.updated),q=docQ.trim().toLowerCase(),list=q?all.filter(d=>(d.title||'').toLowerCase().includes(q)):all,LIM=5,show=q||docAll?list:list.slice(0,LIM);
 if(!$('#docQ')&&all.length>LIM){box.insertAdjacentHTML('beforebegin',`<input id="docQ" class="inp docq" type="search" placeholder="${T('🔍 Cari dokumen…')}">`);$('#docQ').oninput=e=>{docQ=e.target.value;renderDocs()}}
 if($('#docQ'))$('#docQ').hidden=all.length<=LIM;
 box.innerHTML=show.map(d=>`<div class="dli${d.id===doc.id?' on':''}"><button class="dgo" data-id="${esc(d.id)}"><span class="dt">${esc(d.title)}</span><small>${d.id===doc.id?`<em>${T('Sedang dibuka')}</em> · `:''}${fmt(d.updated)} · ${docWords(d)} ${T('perkataan')}</small></button><button class="dm" data-dm="${esc(d.id)}" aria-label="${T('Lagi')}">⋯</button></div>`).join('')
  +(q&&!list.length?`<p class="pnote">${T('Tiada dokumen bernama “{q}”.',{q:esc(docQ)})}</p>`:'')
  +(!q&&list.length>LIM?`<button class="sbtn sm docmore" id="docMore">${docAll?T('Tunjuk 5 terbaru sahaja'):T('Lihat semua dokumen ({n})',{n:list.length})}</button>`:'');
 $$('#docList .dgo').forEach(b=>b.onclick=()=>{save();load(docs.find(d=>d.id===b.dataset.id));closeDrawers();freshen()});
 $$('#docList .dm').forEach(b=>b.onclick=()=>docMenu(docs.find(d=>d.id===b.dataset.dm)));
 if($('#docMore'))$('#docMore').onclick=()=>{docAll=!docAll;renderDocs()};
 const tn=docs.filter(d=>d.trash).length;let tb=$('#trashBtn');if(!tb){tb=document.createElement('button');tb.id='trashBtn';tb.type='button';tb.className='sbtn sm trashbtn';box.after(tb);tb.onclick=trashModal}tb.hidden=!tn;tb.textContent=T('🗑️ Tong sampah ({n})',{n:tn})}
function docMenu(d){if(!d)return;modal(`<h3>${esc(d.title)}</h3><div style="display:grid;gap:8px;margin-top:10px">${d.id!==doc.id?`<button class="sbtn pri" data-dmx="open">${T('Buka')}</button>`:''}<button class="sbtn" data-dmx="dup">📄 ${T('Buat salinan')}</button><button class="sbtn" data-dmx="del" style="color:var(--acc)">🗑️ ${T('Pindah ke Tong sampah')}</button><button class="sbtn" data-dmx="x">${T('Batal')}</button></div>`,b=>b.querySelectorAll('[data-dmx]').forEach(x=>x.onclick=()=>{const v=x.dataset.dmx;closeModal();if(v==='x')return;if(d.id!==doc.id){save();load(docs.find(y=>y.id===d.id)||d);freshen()}if(v==='dup')$('#dupDoc').click();else if(v==='del')$('#delDoc').click();else closeDrawers()}))}
function cleanImport(html){const t=document.createElement('template');t.innerHTML=html;const R=t.content;
 R.querySelectorAll('script,style,iframe,object,embed,link,meta').forEach(n=>n.remove());
 R.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||a.name==='id'||a.name==='class'||a.name==='style')n.removeAttribute(a.name)});
  if(n.tagName==='A'&&!n.getAttribute('href'))n.replaceWith(...n.childNodes);
  else if(n.tagName==='A'&&!/^https?:/i.test(n.getAttribute('href')))n.removeAttribute('href');
  else if(/^H[4-6]$/.test(n.tagName)){const p=document.createElement('p'),b=document.createElement('b');b.append(...n.childNodes);p.append(b);n.replaceWith(p)}});
 R.querySelectorAll('p').forEach(p=>{if(!p.textContent.trim()&&!p.querySelector('img'))p.remove()});
 R.querySelectorAll('p').forEach(p=>{const m=p.textContent.match(/^\s*(Jadual|Rajah|Table|Figure)\s+\d+(?!\.\d)\s*[:.\u2013-]\s*(.*)$/i);if(!m||p.closest('table'))return;const k=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase();p.className='cap';p.dataset.k=k;p.innerHTML=`<span class="capn" contenteditable="false">${esc(k)}:</span> ${esc(m[2])}`});
 const d=document.createElement('div');d.append(R);return d.innerHTML}
function cleanPaste(html){const t=document.createElement('template');t.innerHTML=html.replace(/<!--[\s\S]*?-->/g,'');const R=t.content,KEEP=/^(cite|cap|capn)$/;
 R.querySelectorAll('script,style,iframe,object,embed,link,meta,title,o\\:p,xml,form,input,button,select,textarea').forEach(n=>n.remove());
 R.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{const k=a.name;if(k==='class'){const c=[...n.classList].filter(x=>KEEP.test(x));c.length?n.setAttribute('class',c.join(' ')):n.removeAttribute('class')}else if(!/^(href|src|alt|colspan|rowspan|data-ids|data-k|contenteditable)$/.test(k))n.removeAttribute(k)});
  if(n.tagName==='A'&&!/^https?:/i.test(n.getAttribute('href')||''))n.removeAttribute('href');if(n.tagName==='IMG'&&!/^(data:image\/|https:)/i.test(n.getAttribute('src')||''))n.remove()});
 R.querySelectorAll('span:not(.cite):not(.capn),font,o\\:p,section,article,main,header,footer').forEach(n=>n.replaceWith(...n.childNodes));
 R.querySelectorAll('h1,h2,h3').forEach(h=>{if(!h.textContent.trim())h.remove()});R.querySelectorAll('h4,h5,h6').forEach(n=>{const p=document.createElement('p'),b=document.createElement('b');b.append(...n.childNodes);p.append(b);n.replaceWith(p)});
 const d=document.createElement('div');d.append(R);return d.innerHTML.trim()}
function pasteFrag(html){const s=getSelection();if(!s.rangeCount||!ed.contains(s.anchorNode))return false;const r=s.getRangeAt(0);r.deleteContents();
 const box=document.createElement('div');box.innerHTML=html;const BL=/^(P|H1|H2|H3|UL|OL|TABLE|BLOCKQUOTE|DIV|PRE)$/;
 const kids=[...box.childNodes];let last=null;const caretAfter=n=>{const q=document.createRange();if(n.nodeType===1&&BL.test(n.tagName)){q.selectNodeContents(n);q.collapse(false)}else{q.setStartAfter(n);q.collapse(true)}s.removeAllRanges();s.addRange(q)};
 if(!kids.some(n=>n.nodeType===1&&BL.test(n.tagName))){const f=document.createDocumentFragment();kids.forEach(n=>f.appendChild(n));last=f.lastChild;if(!last)return true;r.insertNode(f);caretAfter(last);return true}
 let blk=r.startContainer;while(blk&&blk.parentNode!==ed)blk=blk.parentNode;
 // group loose inline nodes into paragraphs
 const groups=[];let run=null;kids.forEach(n=>{if(n.nodeType===1&&BL.test(n.tagName)){run=null;groups.push(n)}else{if(n.nodeType===3&&!n.textContent.trim()&&!run)return;if(!run){run=document.createElement('p');groups.push(run)}run.appendChild(n)}});
 if(!blk||!BL.test(blk.tagName)||blk.tagName==='TABLE'){const ref=blk||null;groups.forEach(g=>ed.insertBefore(g,ref?ref.nextSibling:null)),last=groups[groups.length-1];caretAfter(last);return true}
 const tail=document.createRange();tail.setStart(r.startContainer,r.startOffset);tail.setEnd(blk,blk.childNodes.length);const tf=tail.extractContents();const nb=blk.cloneNode(false);nb.appendChild(tf);
 let first=groups[0],at=blk;if(first&&first.tagName==='P'&&blk.tagName==='P'){blk.append(...first.childNodes);groups.shift()}
 groups.forEach(g=>{at.after(g);at=g});last=at;
 const hasTail=nb.textContent.trim()||nb.querySelector('img,.cite');const mk=document.createTextNode('');
 if(hasTail&&last.tagName==='P'){last.appendChild(mk);last.append(...nb.childNodes)}else{(last.nodeType===1&&BL.test(last.tagName)&&last.tagName!=='TABLE'?last:at).appendChild?.(mk);if(hasTail)at.after(nb)}
 if(!blk.textContent.trim()&&!blk.querySelector('img,.cite')&&blk!==last)blk.remove();
 if(mk.parentNode){const q=document.createRange();q.setStartAfter(mk);q.collapse(true);s.removeAllRanges();s.addRange(q)}else caretAfter(last);
 return true}
ed.addEventListener('paste',e=>{const cd=e.clipboardData;if(!cd)return;const html=cd.getData('text/html'),txt=cd.getData('text/plain');if(!html&&!txt)return;e.preventDefault();snapDocHist();
 const inCap=(()=>{const s=getSelection();const n=s.anchorNode;return !!(n&&(n.nodeType===1?n:n.parentElement)?.closest('.cap,h1,h2,h3,td,th'))})();
 if(html&&!inCap){const c=cleanPaste(html);if(c&&pasteFrag(c)){changed();return}}
 document.execCommand('insertText',false,txt||'');changed()});
function shrinkImg(ct,b64){return new Promise(ok=>{const im=new Image();im.onload=()=>{const max=1200,sc=Math.min(1,max/im.naturalWidth),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',0.82))};im.onerror=()=>ok(`data:${ct};base64,${b64}`);im.src=`data:${ct};base64,${b64}`})}
$('#openFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>15*1024*1024){toast(T('Fail terlalu besar. Maksimum 15 MB.'));return}
 const name=f.name.replace(/\.[^.]+$/,'').slice(0,120)||T('Dokumen baharu');
 try{let html='';
  if(/\.docx$/i.test(f.name)){toast(T('Membuka fail…'));if(!window.mammoth)await loadScript('js/vendor/mammoth-1.13.0/mammoth.browser.min.js');
   const r=await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()},{styleMap:["p[style-name='Title'] => h1:fresh","p[style-name='Tajuk'] => h1:fresh","p[style-name='Heading 1'] => h2:fresh","p[style-name='Heading 2'] => h3:fresh","p[style-name='Heading 3'] => h3:fresh"],
    convertImage:mammoth.images.imgElement(img=>img.read('base64').then(b=>shrinkImg(img.contentType,b)).then(src=>({src})))});
   html=cleanImport(r.value)}
  else if(/\.(txt|md)$/i.test(f.name)||f.type==='text/plain'){const t=await f.text();html=t.split(/\r?\n\s*\r?\n/).map(p=>p.trim()).filter(Boolean).map(p=>`<p>${esc(p).replace(/\r?\n/g,'<br>')}</p>`).join('')}
  else if(/\.doc$/i.test(f.name)){toast(T('Fail .doc lama tidak disokong. Buka dalam Word dan simpan sebagai .docx dahulu.'));return}
  else{toast(T('Jenis fail tidak disokong. Guna .docx atau .txt.'));return}
  if(!html.trim()){toast(T('Fail ini kosong atau tidak dapat dibaca.'));return}
  if(!/<h1[\s>]/.test(html))html=`<h1>${esc(name)}</h1>`+html;
  const h1=(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)||[])[1],ttl=h1?h1.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim().slice(0,120):'';
  newDoc(ttl||name,html);closeDrawers();toast(T('Fail dibuka ✓ Sitasi dalam fail asal kekal sebagai teks biasa.'))}
 catch(err){console.error(err);toast(T('Fail tidak dapat dibuka. Pastikan ia fail Word (.docx) yang sah.'))}};
function newDoc(title,html){save();const d={id:uid(),title,style:doc.style||'apa',updated:Date.now(),refs:[],html,thesis:false};docs.push(d);load(d);save(true);renderDocs()}
$('#newDoc').onclick=()=>modal(`<h3>${T('Dokumen baharu')}</h3><div class="f"><label for="nfTitle">${T('Tajuk dokumen')}</label><input id="nfTitle" placeholder="${esc(T('cth: Kesan Media Sosial terhadap Pelajar'))}"></div>
 <div class="nfgrid">${FMT.map(([k,ic,ms,en,dm,de])=>`<button type="button" class="nfc" data-nf="${k}"><span class="nfi">${ic}</span><b>${lang==='en'?en:ms}</b><small>${lang==='en'?de:dm}</small></button>`).join('')}</div>
 <div class="row" style="margin-top:12px;justify-content:space-between"><button type="button" class="sbtn sm" id="ndWord">📂 ${T('Buka fail Word')}</button><button type="button" class="sbtn sm" id="ndTpl">🗂️ ${T('Templat lain (esei, amali, proposal…)')}</button></div>`,
 b=>{b.querySelector('#ndWord').onclick=()=>{closeModal();openWord()};b.querySelector('#ndTpl').onclick=()=>{closeModal();$('#tplBtn').click()};
  b.querySelectorAll('[data-nf]').forEach(x=>x.onclick=()=>{const k=x.dataset.nf,ti=b.querySelector('#nfTitle').value.trim()||T(k==='blank'?'Dokumen baharu':k==='laporan'?'Tajuk laporan':k==='tesis'?'Tajuk tesis':'Tajuk tugasan');closeModal();newFmt(k,ti)});
  setTimeout(()=>b.querySelector('#nfTitle')?.focus(),50)});
$('#dupDoc').onclick=()=>{save();const d=JSON.parse(JSON.stringify(doc));d.id=uid();delete d.base;d.title+=T(' (salinan)');d.updated=Date.now();docs.push(d);load(d);save(true);toast(T('Salinan dibuat dan dibuka.'))};
function hardDelete(d){const g=LS.get(DK+'.gone',[]);if(!g.includes(d.id)){g.push(d.id);LS.set(DK+'.gone',g.slice(-500))}window.AM_ACC?.remove?.(d.id);docs=docs.filter(x=>x!==d);LS.set(DK,docs)}
function purgeTrash(){const lim=Date.now()-30*864e5;docs.filter(d=>d.trash&&d.trash<lim).forEach(hardDelete);renderDocs()}
function toastAct(m,lbl,fn){toast(m);const t=document.querySelector('.toast');if(!t)return;const b=document.createElement('button');b.type='button';b.className='tundo';b.textContent=lbl;b.onclick=()=>{t.remove();fn()};t.appendChild(b)}
function restoreDoc(d){save();delete d.trash;stamp(d);persist();window.AM_ACC?.push?.(d);load(d);toast(T('“{t}” dipulihkan.',{t:d.title}))}
$('#delDoc').onclick=()=>{save();const d=doc;d.trash=Date.now();stamp(d);persist();window.AM_ACC?.push?.(d);let nx=docs.filter(x=>!x.trash).sort((a,b)=>b.updated-a.updated)[0];if(!nx){nx=sampleDoc();docs.push(nx)}load(nx);persist();
 toastAct(T('“{t}” dipindah ke Tong sampah.',{t:d.title}),T('↺ Pulihkan'),()=>restoreDoc(d))};
function trashModal(){const L=docs.filter(d=>d.trash).sort((a,b)=>b.trash-a.trash);if(!L.length){closeModal();renderDocs();return}
 modal(`<h3>🗑️ ${T('Tong sampah')}</h3><p class="pnote">${T('Dokumen di sini dipadam kekal selepas 30 hari.')}</p><div style="display:grid;gap:8px;margin-top:10px">${L.map((d,i)=>{const left=Math.max(0,30-Math.floor((Date.now()-d.trash)/864e5));return`<div class="trow"><div style="min-width:0"><b>${esc(d.title)}</b><small>${T('Dipadam kekal dalam {n} hari',{n:left})}</small></div><button class="sbtn sm pri" data-tr="${i}">${T('Pulihkan')}</button><button class="sbtn sm" data-tx="${i}" aria-label="${T('Padam kekal')}">✕</button></div>`}).join('')}</div><button class="sbtn" id="trClose" style="margin-top:12px;width:100%">${T('Tutup')}</button>`,b=>{
 b.querySelectorAll('[data-tr]').forEach(x=>x.onclick=()=>{closeModal();restoreDoc(L[x.dataset.tr]);closeDrawers()});
 b.querySelectorAll('[data-tx]').forEach(x=>x.onclick=()=>{const d=L[x.dataset.tx];confirmBox(T('Padam “{t}” secara kekal? Ia tidak boleh dipulihkan lagi.',{t:d.title}),T('Padam kekal'),()=>{hardDelete(d);renderDocs();trashModal()})});
 b.querySelector('#trClose').onclick=closeModal})}
$('#tplBtn').onclick=()=>modal(`<h3>${T('Pilih templat')}</h3><p class="pnote">${T('Templat dibuka sebagai dokumen baharu, dengan panduan kelabu di bawah setiap tajuk. Panduan hilang bila anda mula menaip.')}</p><div class="f"><label for="tTitle">${T('Tajuk')}</label><input id="tTitle" value="${esc(T('Tajuk tugasan'))}"></div>${Object.entries(TPL).map(([k,t])=>`<button class="tpl" data-k="${k}"><b>${t.n[LI()]}</b><span class="pnote">${t.d[LI()]}</span></button>`).join('')}<button class="sbtn" id="tC">${T('Tutup')}</button>`,b=>{b.querySelectorAll('.tpl').forEach(x=>x.onclick=()=>{const ti=b.querySelector('#tTitle').value.trim()||T('Tajuk tugasan');closeModal();newDoc(ti,tplHtml(x.dataset.k,ti))});b.querySelector('#tC').onclick=closeModal});

/* ---------- selection + toolbar ---------- */
let savedRange=null;
document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))savedRange=s.getRangeAt(0).cloneRange()});
function restore(){ed.focus();if(savedRange&&ed.contains(savedRange.startContainer)){const s=getSelection();s.removeAllRanges();s.addRange(savedRange)}}
function changed(){ed.dispatchEvent(new Event('input'))}
function insertNode(node){window.AM_SNAP?.();restore();const s=getSelection();if(!s.rangeCount||!ed.contains(s.anchorNode)){ed.appendChild(node)}else{const r=s.getRangeAt(0);if(node.classList?.contains('cite'))r.collapse(false);else r.deleteContents();r.insertNode(node);r.setStartAfter(node);r.collapse(true);s.removeAllRanges();s.addRange(r)}changed()}
/* Jadual dan jadual kandungan berdiri sendiri: letak di antara blok, bukan di dalam tajuk atau perenggan. */
function insertBlock(node){window.AM_SNAP?.();restore();const s=getSelection(),r=s.rangeCount&&ed.contains(s.anchorNode)?s.getRangeAt(0):null;let b=r&&r.startContainer===ed?ed.childNodes[r.startOffset]||ed.lastChild:r?.startContainer;while(b&&b.parentNode!==ed)b=b.parentNode;
 if(!b)ed.appendChild(node);
 else if(b.nodeName==='P'&&!b.textContent.trim()&&!b.querySelector('img,table'))b.before(node);
 else{const q=document.createRange();let top=false;if(b.nodeType===1&&b.contains(r.startContainer)&&/^(P|H2|H3)$/.test(b.nodeName)){q.setStart(b,0);q.setEnd(r.startContainer,r.startOffset);top=!q.toString().trim()&&!q.cloneContents().querySelector?.('img')}
  if(top)b.before(node);else b.after(node)}
 let nx=node.nextSibling;while(nx&&nx.nodeType===3&&!nx.data.trim())nx=nx.nextSibling;if(!nx||(nx.nodeType===1&&nx.matches('table,.pbr,.toc'))){nx=document.createElement('p');nx.innerHTML='<br>';node.after(nx)}
 const c=node.querySelector('th,td')||nx,k=document.createRange();k.selectNodeContents(c);k.collapse(c===nx);s.removeAllRanges();s.addRange(k);savedRange=k.cloneRange();changed()}
function curBlock(){let n=savedRange?.startContainer;while(n&&n.parentNode!==ed)n=n.parentNode;return n}
$$('#tb button').forEach(b=>b.addEventListener('mousedown',e=>e.preventDefault()));
$$('[data-cmd]').forEach(b=>b.onclick=()=>{restore();document.execCommand(b.dataset.cmd,false,null);changed()});
$('#fmtBlock').onchange=e=>{restore();document.execCommand('formatBlock',false,e.target.value);e.target.value='p';changed()};
$('#fontName').onchange=e=>{restore();document.execCommand('fontName',false,e.target.value);changed()};
$('#fontSize').onchange=e=>{restore();document.execCommand('fontSize',false,e.target.value);changed()};
$('#fore').oninput=e=>{restore();document.execCommand('foreColor',false,e.target.value);changed()};
$('#back').oninput=e=>{restore();document.execCommand('hiliteColor',false,e.target.value);changed()};
$('#insTable').onclick=()=>{const t=document.createElement('table'),c=T('Lajur');t.innerHTML=`<tr><th>${c} 1</th><th>${c} 2</th><th>${c} 3</th></tr>`+'<tr><td><br></td><td><br></td><td><br></td></tr>'.repeat(2);insertBlock(t)};
$('#insImg').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{const im=document.createElement('img');im.src=r.result.length>4e5?await shrinkImg(f.type,r.result.split(',')[1]):r.result;im.alt=f.name;insertNode(im);addCaption(T('Rajah'))};r.readAsDataURL(f);e.target.value=''};
function addCaption(k){const p=document.createElement('p');p.className='cap';p.dataset.k=k;p.innerHTML=`<span class="capn" contenteditable="false">${esc(k)}:</span> ${T('Tulis kapsyen di sini')}`;const b=curBlock();if(b&&b.nextSibling)ed.insertBefore(p,b.nextSibling);else ed.appendChild(p);changed()}
$('#insCap').onclick=()=>modal(`<h3>${T('Tambah kapsyen')}</h3><div class="row"><button class="sbtn pri" data-k="${T('Rajah')}">${T('Rajah')}</button><button class="sbtn pri" data-k="${T('Jadual')}">${T('Jadual')}</button><button class="sbtn" id="cx">${T('Batal')}</button></div>`,b=>{b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{closeModal();window.AM_SNAP?.();addCaption(x.dataset.k)});b.querySelector('#cx').onclick=closeModal});
$('#insToc').onclick=()=>{if(ed.querySelector('.toc')){toast(T('Jadual kandungan sudah ada'));return}const d=document.createElement('div');d.className='toc';d.contentEditable='false';insertBlock(d)};
function lay(d=doc){return{mg:d.mg||(d.thesis?'tesis':'biasa'),ls:+(d.ls||(d.thesis?2:1.5)),ps:d.ps??8,pn:d.pn!==false,fn:d.fn||'Times New Roman',fs:+(d.fs||12),al:d.al==='left'?'left':'justify',ind:!!d.ind}}
const LAYK=['mg','thesis','ls','ps','pn','fn','fs','al','ind','style'],layKeep=()=>Object.fromEntries(LAYK.map(k=>[k,doc[k]]));
/* inden baris pertama: perenggan biasa sahaja, bukan muka depan, kapsyen atau panduan */
const indentable=p=>p.matches('p:not(.cap):not(.sub):not(.hint):not(.hang)')&&!/center|right/.test(p.style.textAlign)&&p.textContent.trim().length>0;
function applyLayout(d=doc){if(!d)return;const L=lay(d),P=$('#page');if($('#rbMg')){$('#rbMg').value=L.mg;$('#rbLs').value=String(L.ls);$('#rbPs').value=String(L.ps);$('#rbPn').checked=L.pn}P.classList.toggle('thesis',L.mg==='tesis');P.classList.toggle('mg-sempit',L.mg==='sempit');P.style.lineHeight=L.ls;P.style.setProperty('--ps',L.ps+'pt');P.style.setProperty('--fn',`"${L.fn}","Times New Roman",serif`);P.style.setProperty('--fs',L.fs+'pt');P.style.setProperty('--al',L.al);ed.classList.toggle('ind',L.ind);if([...$('#fontName').options].some(o=>o.text===L.fn))$('#fontName').value=L.fn;ed.querySelectorAll('.pbr').forEach(x=>x.dataset.l=T('Pemisah halaman'))}
const MARG={biasa:[2.5,2.5,2.5,2.5],tesis:[2.5,2.5,2.5,4],sempit:[1.27,1.27,1.27,1.27]};
function insertPageBreak(){snapDocHist();let r=savedRange&&ed.contains(savedRange.startContainer)?savedRange:null;let blk=r?r.startContainer:null;while(blk&&blk.parentNode!==ed)blk=blk.parentNode;
 const pb=document.createElement('div');pb.className='pbr';pb.contentEditable='false';pb.dataset.l=T('Pemisah halaman');const np=document.createElement('p');np.innerHTML='<br>';
 if(blk){blk.after(pb);pb.after(np)}else{ed.append(pb,np)}const q=document.createRange();q.setStart(np,0);q.collapse(true);getSelection().removeAllRanges();getSelection().addRange(q);changed();toast(T('Pemisah halaman dimasukkan. Bahagian selepas ini bermula di halaman baharu dalam Word.'),true)}
function layoutModal(){const L=lay(),seg=(k,opts)=>`<div class="seg" data-k="${k}">${opts.map(([v,l])=>`<button type="button" class="${String(L[k])===String(v)?'on':''}" data-v="${v}">${l}</button>`).join('')}</div>`;
 modal(`<h3>${T('Susun atur halaman')}</h3><div class="lay">
 <button type="button" class="sbtn pri" id="lyThesis" style="width:100%">🎓 ${T('Format tesis (kiri 4 cm, jarak baris 2.0)')}</button>
 <label>${T('Margin')}</label>${seg('mg',[['biasa',T('Biasa (2.5 cm)')],['tesis',T('Tesis (kiri 4 cm)')],['sempit',T('Sempit (1.27 cm)')]])}
 <label>${T('Jarak baris')}</label>${seg('ls',[[1,'1.0'],[1.15,'1.15'],[1.5,'1.5'],[2,'2.0']])}
 <label>${T('Jarak selepas perenggan')}</label>${seg('ps',[[0,'0 pt'],[6,'6 pt'],[8,'8 pt'],[12,'12 pt']])}
 <label>${T('Nombor halaman dalam Word')}</label>${seg('pn',[[true,T('Ada')],[false,T('Tiada')]])}
 <button type="button" class="sbtn" id="lyPb" style="width:100%">📄 ${T('Masukkan pemisah halaman di kursor')}</button>
 <p class="pnote">${T('Pintasan: Ctrl + Enter untuk pemisah halaman. Tetapan ini disimpan dalam dokumen dan ikut fail Word.')}</p></div><button type="button" class="sbtn" id="lyClose" style="width:100%;margin-top:6px">${T('Tutup')}</button>`,b=>{
  b.querySelectorAll('.seg button').forEach(x=>x.onclick=()=>{const k=x.parentNode.dataset.k;let v=x.dataset.v;v=k==='mg'?v:k==='pn'?v==='true':+v;doc[k]=v;if(k==='mg')doc.thesis=v==='tesis';x.parentNode.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x));applyLayout();dirty()});
  b.querySelector('#lyThesis').onclick=()=>{doc.mg='tesis';doc.thesis=true;doc.ls=2;applyLayout();dirty();closeModal();toast(T('Format tesis: margin kiri 4 cm, jarak baris 2.0'))};
  b.querySelector('#lyPb').onclick=()=>{closeModal();insertPageBreak()};b.querySelector('#lyClose').onclick=closeModal})}
$('#thesisBtn').onmousedown=e=>e.preventDefault();$('#thesisBtn').onclick=layoutModal;
/* ribbon: Utama / Sisip / Susun atur */
$$('#rtabs [data-rb]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{$$('#rtabs [data-rb]').forEach(x=>x.classList.toggle('on',x===b));$$('#tb [data-rg]').forEach(g=>g.hidden=g.dataset.rg!==b.dataset.rb);$('#tb').scrollLeft=0}});
[['#rbMg','mg'],['#rbLs','ls'],['#rbPs','ps']].forEach(([id,k])=>$(id).onchange=e=>{let v=e.target.value;v=k==='mg'?v:+v;doc[k]=v;if(k==='mg')doc.thesis=v==='tesis';applyLayout();dirty()});
$('#rbPn').onchange=e=>{doc.pn=e.target.checked;applyLayout();dirty()};
$('#lyThesisQ').onmousedown=e=>e.preventDefault();$('#lyThesisQ').onclick=()=>{doc.mg='tesis';doc.thesis=true;doc.ls=2;applyLayout();dirty();toast(T('Format tesis: margin kiri 4 cm, jarak baris 2.0'))};
$('#insPb').onmousedown=e=>e.preventDefault();$('#insPb').onclick=()=>insertPageBreak();
$('#insCite').onmousedown=e=>e.preventDefault();$('#insCite').onclick=()=>{const r=savedRange&&ed.contains(savedRange.startContainer)?savedRange.cloneRange():null;if(!r){toast(T('Tekan dalam dokumen di tempat sitasi, kemudian tekan Sitasi.'));return}pickRef(r)};
ed.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();const s=getSelection();if(s.rangeCount)savedRange=s.getRangeAt(0).cloneRange();insertPageBreak()}});
function exitFocus(){if(!document.body.classList.contains('focus'))return;document.body.classList.remove('focus');$('#focusBtn').textContent=T('Fokus');toast(T('Mod Fokus ditutup supaya panel boleh dibuka.'))}
$('#focusBtn').onclick=()=>{document.body.classList.toggle('focus');$('#focusBtn').textContent=T(document.body.classList.contains('focus')?'Keluar fokus':'Fokus')};
function renumber(){const c={};ed.querySelectorAll('.cap').forEach(p=>{const k=p.dataset.k||T('Rajah');c[k]=(c[k]||0)+1;let s=p.querySelector('.capn');if(!s){s=document.createElement('span');s.className='capn';s.contentEditable='false';p.prepend(s)}const t=`${k} ${c[k]}:`;if(s.textContent!==t)s.textContent=t})}
function updateTOC(){const t=ed.querySelector('.toc');if(!t)return;const h=[...ed.querySelectorAll('h2,h3')].map(x=>`<div style="padding-left:${x.tagName==='H3'?18:0}px">${esc(x.textContent)}</div>`).join('');const html=`<b>${T('Kandungan')}</b>`+(h||`<div>${T('Tambah tajuk untuk isi kandungan')}</div>`);if(t.innerHTML!==html)t.innerHTML=html}

/* ---------- outline ---------- */
const isH=n=>n&&/^H[1-3]$/.test(n.tagName),lv=n=>+n.tagName[1];
function section(h){const out=[h];let n=h.nextSibling;while(n&&!(isH(n)&&lv(n)<=lv(h))){out.push(n);n=n.nextSibling}return out}
let olHist=[];function olSnap(){olHist.push(ed.innerHTML);if(olHist.length>20)olHist.shift();$('#olUndo').hidden=false}
function moveH(h,dir){olSnap();const hs=[...ed.children].filter(x=>isH(x)&&lv(x)<=lv(h));const i=hs.indexOf(h),sec=section(h);
 if(dir<0){const p=hs[i-1];if(!p||lv(p)<lv(h))return toast(T('Tidak boleh dialih lagi'));sec.forEach(n=>ed.insertBefore(n,p))}
 else{const nx=hs[i+1];if(!nx||lv(nx)<lv(h))return toast(T('Tidak boleh dialih lagi'));const ns=section(nx),after=ns[ns.length-1].nextSibling;sec.forEach(n=>ed.insertBefore(n,after))}changed()}
const olOpen=new Set();function renderOutline(){const hs=[...ed.children].filter(isH);const ol=$('#outline');if(ol.contains(document.activeElement))return;
 const par=[],kids={};let cur=-1;hs.forEach((h,i)=>{if(lv(h)<=2)cur=i;par[i]=lv(h)>2&&cur>=0&&lv(hs[cur])===2?cur:-1;if(par[i]>=0)kids[cur]=(kids[cur]||0)+1});
 ol.innerHTML=hs.length?hs.map((h,i)=>{const p=par[i],open=p<0||olOpen.has(hs[p].textContent);return `<li class="l${lv(h)}"${open?'':' hidden'}><button class="olgo" data-go="${i}" title="${T('Pergi ke tajuk ini')}">${esc(h.textContent)||'—'}</button>${kids[i]?`<button class="olx${olOpen.has(h.textContent)?' on':''}" data-ox="${i}" title="${T('Tunjuk subtopik')}">${kids[i]}<span>▾</span></button>`:''}<button class="olm" data-om="${i}" title="${T('Susun, tukar nama atau padam')}" aria-label="${T('Lagi')}">⋯</button></li>`}).join(''):`<li class="pnote">${T('Tiada tajuk lagi.')}</li>`;
 ol.querySelectorAll('[data-ox]').forEach(b=>b.onclick=()=>{const k=hs[b.dataset.ox].textContent;olOpen.has(k)?olOpen.delete(k):olOpen.add(k);renderOutline()});
 ol.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const h=hs[b.dataset.go];h.scrollIntoView({behavior:'smooth',block:'center'});h.classList.add('flash');setTimeout(()=>h.classList.remove('flash'),1200);closeDrawers()});
 ol.querySelectorAll('[data-om]').forEach(b=>b.onclick=()=>olMenu(hs[b.dataset.om]))}
function setLevel(h,tag){if(h.tagName.toLowerCase()===tag)return;olSnap();const n=document.createElement(tag);while(h.firstChild)n.appendChild(h.firstChild);h.replaceWith(n);changed()}
function olMenu(h){const L=lv(h),name=esc(h.textContent.slice(0,60));
 modal(`<h3>${name}</h3><div style="display:grid;gap:8px;margin-top:10px"><div style="display:flex;gap:8px"><input id="olName" value="${esc(h.textContent)}" style="flex:1;min-width:0;border:1.5px solid var(--line);border-radius:12px;padding:0 12px;min-height:44px;font-size:15px"><button class="sbtn pri" data-ol="ren">${T('Simpan nama')}</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="sbtn" data-ol="up">↑ ${T('Alih ke atas')}</button><button class="sbtn" data-ol="dn">↓ ${T('Alih ke bawah')}</button></div>${L!==2?`<button class="sbtn" data-ol="h2">${T('Jadikan Tajuk 1 (bab)')}</button>`:''}${L!==3?`<button class="sbtn" data-ol="h3">${T('Jadikan Tajuk 2 (subtopik)')}</button>`:''}<button class="sbtn" data-ol="del" style="color:var(--acc)">${T('Padam bab ini (tajuk + isi)')}</button><button class="sbtn" data-ol="x">${T('Batal')}</button></div><p class="pnote" style="margin-top:8px">${T('Bila bab dialih, semua isi di bawahnya ikut sekali.')}</p>`,b=>{
 b.querySelectorAll('[data-ol]').forEach(x=>x.onclick=()=>{const v=x.dataset.ol;const nn=b.querySelector('#olName')?.value.trim();closeModal();if(v==='ren'){if(nn&&nn!==h.textContent){olSnap();h.textContent=nn;changed();toast(T('Nama tajuk ditukar.'))}}else if(v==='up'||v==='dn'){moveH(h,v==='up'?-1:1);h.scrollIntoView({behavior:'smooth',block:'center'})}else if(v==='h2'||v==='h3')setLevel(h,v);else if(v==='del')confirmBox(T('Padam bab “{t}” beserta isinya?',{t:h.textContent.slice(0,60)}),T('Padam'),()=>{olSnap();section(h).forEach(n=>n.remove());changed();toast(T('Bab dipadam. Tekan Buat asal outline jika tersilap.'))})})})}
$('#olUndo').onclick=()=>{const v=olHist.pop();if(v==null)return;ed.innerHTML=v;$('#olUndo').hidden=!olHist.length;changed();toast(T('Dibuat asal'))};
$('#addH').onclick=()=>{const t=$('#newHT').value.trim();if(!t){$('#newHT').focus();toast(T('Taip nama bab dulu dalam kotak, kemudian tekan Tambah.'));return}olSnap();const h=document.createElement($('#newHL').value);h.textContent=t;const p=document.createElement('p');p.innerHTML='<br>';ed.append(h,p);$('#newHT').value='';changed();closeDrawers();setTimeout(()=>{h.scrollIntoView({behavior:'smooth',block:'center'});h.classList.add('flash');setTimeout(()=>h.classList.remove('flash'),1500)},250);toast(T('Bab “{t}” ditambah di hujung dokumen.',{t}))};
$('#newHT').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#addH').click()}};

/* ---------- stats ---------- */
const BLK=/^(P|DIV|H[1-6]|LI|UL|OL|TABLE|THEAD|TBODY|TR|TD|TH|BLOCKQUOTE|PRE|FIGURE|FIGCAPTION|SECTION|ARTICLE|HR)$/;
function docText(root=ed){const out=[];let b='';const end=()=>{if(b.trim())out.push(b);b=''};
 (function walk(n){n.childNodes.forEach(c=>{if(c.nodeType===3){b+=c.data;return}if(c.nodeType!==1||c.classList.contains('toc'))return;if(c.nodeName==='BR'){end();return}
  if(!BLK.test(c.nodeName)){walk(c);return}end();const k=out.length;walk(c);end();if(c.nodeName==='P'&&out.length===k)out.push('')})})(root);end();return out.join('\n')}
const wcMemo=new Map();
/* kiraan dalam senarai dokumen = kiraan di bawah halaman */
function docWords(d){if(d===doc&&started)return words(docText()).length;const m=wcMemo.get(d.id);if(m&&m.h===d.html)return m.n;const n=words(docText(new DOMParser().parseFromString(d.html||'','text/html').body)).length;wcMemo.set(d.id,{h:d.html,n});return n}
function renderStats(){const t=docText(),w=words(t).length;$('#stat').innerHTML=`<span><b>${w}</b> ${T('perkataan')}</span><span><b>${t.replace(/\s/g,'').length}</b> ${T('aksara')}</span><span>≈ <b>${Math.max(1,Math.ceil(w/300))}</b> ${T('halaman')}</span><span><b>${Math.max(1,Math.round(w/200))}</b> ${T('min bacaan')}</span>`}

/* ---------- citations ---------- */
function parseA(s){return String(s||'').split(';').map(a=>a.trim()).filter(Boolean).map(a=>{const i=a.indexOf(',');return i<0?{last:a,first:''}:{last:a.slice(0,i).trim(),first:a.slice(i+1).trim()}})}
const ini=f=>f.split(/[\s.]+/).filter(Boolean).map(p=>p.split('-').filter(Boolean).map(q=>q[0].toUpperCase()+'.').join('-')).join(' ');
const J=(a,two,many)=>a.length<2?(a[0]||''):a.length===2?a[0]+two+a[1]:a.slice(0,-1).join(', ')+many+a[a.length-1];
const dot=s=>/[.?!]$/.test(s)?s:s+'.';
const link=r=>r.doi?(/^https?:/.test(r.doi)?r.doi:'https://doi.org/'+r.doi.replace(/^doi:\s*/i,'')):'';
function fmtRef(r,st,n){const A=parseA(r.authors),y=esc(r.year||T('t.t.')),t=esc(r.title||T('Tanpa tajuk')),src=esc(r.source||''),v=esc(r.vol||''),is=esc(r.iss||''),pg=esc(String(r.pages||'').replace(/\s*[-‐‑–—]+\s*/g,'–')),L=esc(link(r)),artN=(pg.match(/^Article\s+(.+)$/i)||[])[1],J1=r.type==='jurnal',B=r.type==='buku';
 const fn=a=>esc((a.first?a.first+' ':'')+a.last),inv=a=>esc(a.last+(a.first?', '+a.first:''));
 if(st==='apa'){const au=J(A.map(a=>esc(a.last+(a.first?', '+ini(a.first):''))),', & ',', & ');if(!au){const tt=J1||!B?dot(t):`<i>${dot(t)}</i>`;let s=`${tt} (${y}). `;if(J1)s+=`<i>${src}</i>${v?`, <i>${v}</i>`:''}${is?`(${is})`:''}${pg?`, ${pg}`:''}.`;else s+=src?dot(src):'';return s+(L?' '+L:'')}let s=`${dot(au)} (${y}). `;
  if(J1)s+=`${dot(t)} <i>${src}</i>${v?`, <i>${v}</i>`:''}${is?`(${is})`:''}${pg?`, ${pg}`:''}.`;else if(B)s+=`<i>${dot(t)}</i> ${src?dot(src):''}`;else s+=`<i>${t}</i>. ${src?dot(src):''}`;return s+(L?' '+L:'')}
 if(st==='harvard'){const au=J(A.map(a=>esc(a.last+(a.first?', '+ini(a.first).replace(/\. /g,'.'):''))),' and ',' and ');let s=au?`${au} (${y}) `:`<i>${t}</i> (${y}) `;if(!au){s+=src?dot(src):'';return s+(L?` ${T('Tersedia di:')} ${L}`:'')}
  if(J1)s+=`‘${t}’, <i>${src}</i>${v?`, ${v}`:''}${is?`(${is})`:''}${artN?`, article ${artN}`:pg?`, pp. ${pg}`:''}.${L?` doi: ${L}`:''}`;else if(B)s+=`<i>${t}</i>. ${src?dot(src):''}`;else s+=`<i>${t}</i>. ${src?dot(src):''}${L?` ${T('Tersedia di:')} ${L}`:''}`;return s}
 if(st==='mla'){const au=A.length===0?'':A.length===1?inv(A[0]):A.length===2?`${inv(A[0])}, and ${fn(A[1])}`:`${inv(A[0])}, et al`;let s=au?dot(au)+' ':'';
  if(J1)s+=`“${dot(t)}” <i>${src}</i>${v?`, vol. ${v}`:''}${is?`, no. ${is}`:''}, ${y}${artN?`, article ${artN}`:pg?`, pp. ${pg}`:''}.`;else if(B)s+=`<i>${dot(t)}</i> ${src?src+', ':''}${y}.`;else s+=`“${dot(t)}” <i>${src}</i>, ${y}.`;return s+(L?' '+L+'.':'')}
 if(st==='ieee'){const au=J(A.map(a=>esc((a.first?ini(a.first)+' ':'')+a.last)),' and ',', and ');let s=`[${n}] ${au?au+', ':''}`;
  if(J1)s+=`“${t},” <i>${src}</i>${v?`, vol. ${v}`:''}${is?`, no. ${is}`:''}${artN?`, Art. no. ${artN}`:pg?`, pp. ${pg}`:''}, ${y}${L?`, doi: ${esc((r.doi||'').replace(/^https?:\/\/doi.org\//,''))}`:''}.`;else if(B)s+=`<i>${t}</i>. ${src?src+', ':''}${y}.`;else s+=`“${t},” <i>${src}</i>, ${y}.${L||r.url?` ${T('[Dalam talian]. Tersedia:')} ${L||esc(r.url)}`:''}`;return s}
 const names=A.map((a,i)=>i?fn(a):inv(a));const au=J(names,', and ',', and ');if(!au){let s=`${J1||!B?`“${dot(t)}”`:`<i>${dot(t)}</i>`} ${y}. `;s+=J1?`<i>${src}</i>${v?' '+v:''}${is?` (${is})`:''}${pg?`: ${artN||pg}`:''}.`:(src?dot(src):'');return s+(L?' '+L+'.':'')}let s=`${dot(au)} ${y}. `;
 if(J1)s+=`“${dot(t)}” <i>${src}</i>${v?' '+v:''}${is?` (${is})`:''}${pg?`: ${artN||pg}`:''}.`;else if(B)s+=`<i>${dot(t)}</i> ${src?dot(src):''}`;else s+=`“${dot(t)}” ${src?dot(src):''}`;return s+(L?' '+L+'.':'')}
function shortName(r,st){const A=parseA(r.authors);if(!A.length)return esc(r.title||T('Tanpa nama')).split(' ').slice(0,3).join(' ');const amp=st==='apa'?' &amp; ':' and ',L=A.map(x=>esc(x.last));if(A.length===1)return L[0];if(A.length===2)return L[0]+amp+L[1];if(A.length===3&&st==='harvard')return `${L[0]}, ${L[1]} and ${L[2]}`;if(A.length===3&&st==='chicago')return `${L[0]}, ${L[1]}, and ${L[2]}`;return L[0]+' et al.'}
function ieeeOrder(){const o=[];ed.querySelectorAll('.cite').forEach(c=>(c.dataset.ids||'').split(',').forEach(id=>{if(id&&!o.includes(id))o.push(id)}));doc.refs.forEach(r=>{if(!o.includes(r.id))o.push(r.id)});return o}
function renderCites(){const st=doc.style||'apa',o=ieeeOrder(),by=Object.fromEntries(doc.refs.map(r=>[r.id,r]));
 ed.querySelectorAll('.cite').forEach(c=>{const ids=(c.dataset.ids||'').split(',').filter(id=>by[id]);if(!ids.length){c.remove();return}let h;
  if(st==='ieee')h='['+ids.map(id=>o.indexOf(id)+1).sort((a,b)=>a-b).join(', ')+']';
  else h='('+ids.slice().sort((p,q)=>{const k=r=>(parseA(r.authors).map(x=>x.last).join(' ')||r.title||'').toLowerCase();return k(by[p]).localeCompare(k(by[q]))||String(by[p].year||'').localeCompare(String(by[q].year||''))}).map(id=>{const r=by[id],n=shortName(r,st),y=esc(r.year||T('t.t.'));return st==='mla'?n:st==='chicago'?`${n} ${y}`:`${n}, ${y}`}).join('; ')+')';
  if(c.innerHTML!==h)c.innerHTML=h});
 const list=st==='ieee'?o.map(id=>by[id]).filter(Boolean):doc.refs.slice().sort((a,b)=>{const k=r=>(parseA(r.authors).map(x=>x.last).join(' ')||r.title||'').toLowerCase();return k(a).localeCompare(k(b))||String(a.year||'').localeCompare(String(b.year||''))||String(a.title||'').localeCompare(String(b.title||''))});
 $('#biblio').innerHTML=list.length?`<h2>${T(st==='mla'?'Karya yang dipetik':'Rujukan')}</h2>`+list.map(r=>`<p>${fmtRef(r,st,o.indexOf(r.id)+1)}</p>`).join(''):'';
 {const n=doc.refs.length;$('#refEmpty').hidden=!!n;$('#refHow').hidden=!n;$$('#refHow .refmulti').forEach(x=>x.hidden=n<2);$('#addRefBtn').hidden=!n;if(!n){const dl=docRefLines().length;$('#reDoc').hidden=!dl;$('#reDoc').textContent='📄 '+T('Ambil {n} rujukan dari senarai dalam dokumen',{n:dl})}}
 $('#refList').innerHTML=doc.refs.length?doc.refs.map(r=>`<div class="ref"><div class="t">${fmtRef(r,st,o.indexOf(r.id)+1)}</div><div class="row"><label class="mc" title="${T('Pilih untuk sitasi bersama')}"><input type="checkbox" data-mc="${esc(r.id)}"></label><button class="sbtn sm pri" data-cite="${esc(r.id)}">${T('Sitasi')}</button><button class="sbtn sm" data-edit="${esc(r.id)}">Edit</button><button class="sbtn sm" data-del="${esc(r.id)}">${T('Buang')}</button><button class="sbtn sm" data-where="${esc(r.id)}">📍 ${T('Di mana?')}</button><button class="sbtn sm" data-relr="${esc(r.id)}">${T('Berkaitan')}</button>${r.abstract?`<button class="sbtn sm" data-sumr="${esc(r.id)}">${T('Ringkas')}</button>`:''}</div></div>`).join(''):`<p class="pnote">${T('Belum ada rujukan. Tekan + Tambah rujukan di bawah.')}</p>`;
 $$('[data-cite]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>cite(b.dataset.cite)});
 $$('[data-edit]').forEach(b=>b.onclick=()=>editRef(b.dataset.edit));
 $$('[data-relr]').forEach(b=>b.onclick=()=>related(doc.refs.find(r=>r.id===b.dataset.relr)));
 $$('[data-where]').forEach(b=>b.onclick=()=>findCites(b.dataset.where));
 $$('[data-sumr]').forEach(b=>b.onclick=()=>{const r=doc.refs.find(x=>x.id===b.dataset.sumr);openJournal(`${r.title}\n\n${r.abstract}`,r.title)});
 $$('[data-mc]').forEach(c=>{c.onmousedown=e=>e.preventDefault();c.onchange=mcUpd});mcUpd();
 $$('[data-del]').forEach(b=>b.onclick=()=>confirmBox(T('Buang rujukan ini? Sitasinya dalam teks juga dibuang.'),T('Buang'),()=>{doc.refs=doc.refs.filter(r=>r.id!==b.dataset.del);ed.querySelectorAll('.cite').forEach(c=>{c.dataset.ids=(c.dataset.ids||'').split(',').filter(x=>x!==b.dataset.del).join(',')});changed()}))}
function mcUpd(){const n=$$('[data-mc]:checked').length;$('#mcBar').hidden=!n;$('#mcN').textContent=T('{n} rujukan dipilih',{n})}
$('#mcBtn').onmousedown=e=>e.preventDefault();
$('#mcBtn').onclick=()=>{const ids=$$('[data-mc]:checked').map(c=>c.dataset.mc);if(!ids.length)return;cite(ids);$$('[data-mc]').forEach(c=>c.checked=false);mcUpd()};
$('#mcClr').onclick=()=>{$$('[data-mc]').forEach(c=>c.checked=false);mcUpd()};
function citePoint(r0){const r=r0.cloneRange(),wide=!r0.collapsed;r.collapse(false);let nt=false;const c=r.endContainer;
 if(wide&&c.nodeType===3){let o=r.endOffset;const d=c.data;while(o>0&&/[\s\u00a0]/.test(d[o-1]))o--;
  if(!(o>0&&/[.!?]/.test(d[o-1]))){const m=/[.!?](?=[\s\u00a0]|$)/.exec(d.slice(o));let e=m?o+m.index+1:o;if(!m)while(e<d.length&&!/[\s\u00a0]/.test(d[e]))e++;r.setStart(c,e);r.setEnd(c,e)}else{r.setStart(c,o);r.setEnd(c,o)}}if(c.nodeType===3){let o=r.endOffset;while(o>0&&/\s/.test(c.data[o-1]))o--;if(o>0&&/[.!?]/.test(c.data[o-1])){r.setStart(c,o-1);r.setEnd(c,o-1);nt=true}}return[r,nt]}
function cite(id,noTrail){GD.cite=Date.now();const add=[].concat(id);
 /* jangan sekali-kali padam teks yang disorot: sitasi diletak di hujung sorotan */
 if(savedRange&&!savedRange.collapsed&&ed.contains(savedRange.startContainer)){const[r,nt]=citePoint(savedRange);savedRange=r;noTrail=noTrail||nt;const sel=getSelection();sel.removeAllRanges();sel.addRange(r)}
 /* kursor di hujung ayat: letak sitasi sebelum noktah */
 else if(savedRange&&ed.contains(savedRange.startContainer)){const r=savedRange.cloneRange();let c=r.startContainer,o=r.startOffset;if(c.nodeType===1&&o>0&&c!==ed&&c.childNodes[o-1]?.nodeType===3){c=c.childNodes[o-1];o=c.data.length}
  if(c.nodeType===3){let k=o;while(k>0&&/[\s\u00a0]/.test(c.data[k-1]))k--;if(k>1&&/[.!?]/.test(c.data[k-1])&&!/^[\s\u00a0]*[^\s\u00a0]/.test(k===o?'':c.data.slice(o))){r.setStart(c,k-1);r.collapse(true);savedRange=r;noTrail=true}}}
 const s=savedRange;let n=s&&s.startContainer;while(n&&n!==ed){if(n.classList&&n.classList.contains('cite')){const ids=n.dataset.ids.split(',');add.forEach(i=>{if(!ids.includes(i))ids.push(i)});n.dataset.ids=ids.join(',');changed();flashCite(n);toast(T('Sitasi ditambah. Lihat yang berkelip kuning dalam dokumen.'));closeDrawers();return}n=n.parentNode}
 const sp=document.createElement('span');sp.className='cite';sp.contentEditable='false';sp.dataset.ids=add.join(',');restore();insertNode(sp);{const pv=sp.previousSibling;if(pv&&pv.nodeType===3&&pv.data&&!/[\s\u00a0(\[]$/.test(pv.data))pv.data+=' '}if(!noTrail&&!/^[\s\u00a0,.;:!?)\]]/.test(sp.nextSibling?.textContent||''))sp.after(document.createTextNode('\u00a0'));changed();toast(T('Sitasi dimasukkan. Lihat yang berkelip kuning dalam dokumen.'));closeDrawers();flashCite(sp)}
function flashCite(el){setTimeout(()=>{el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),3200)},250)}
const citeIdx={};function findCites(id){const L=[...ed.querySelectorAll('.cite')].filter(c=>(c.dataset.ids||'').split(',').includes(id));if(!L.length){toast(T('Rujukan ini belum disitasi dalam dokumen.'));return}const i=(citeIdx[id]=((citeIdx[id]??-1)+1)%L.length);closeDrawers();flashCite(L[i]);toast(T('Sitasi {i} daripada {n}. Tekan lagi untuk seterusnya.',{i:i+1,n:L.length}))}
$('#citeStyle').onchange=e=>{doc.style=e.target.value;changed()};
const RF=['rType:type','rAu:authors','rYr:year','rTi:title','rSrc:source','rVol:vol','rIss:iss','rPg:pages','rDoi:doi'].map(x=>x.split(':'));
function editRef(id){const r=doc.refs.find(x=>x.id===id);$('#rId').value=id;RF.forEach(([f,k])=>$('#'+f).value=r[k]||'');$('#refFormWrap').open=true;$('#refFormSum').textContent=T('Edit rujukan');$('#refForm').scrollIntoView({block:'start'})}
$('#refForm').addEventListener('submit',e=>{e.preventDefault();const r={};RF.forEach(([f,k])=>r[k]=$('#'+f).value.trim());if(!r.title){toast(T('Isi tajuk dahulu'));return}
 const id=$('#rId').value;if(id){Object.assign(doc.refs.find(x=>x.id===id),r)}else{r.id='r'+uid();doc.refs.push(r)}
 $('#refForm').reset();$('#rId').value='';$('#refFormWrap').open=false;$('#refFormSum').textContent=T('+ Tambah rujukan');changed();toast(T('Rujukan disimpan'))});
function fromCrossref(it){return{type:/book/.test(it.type)?'buku':'jurnal',authors:(it.author||[]).map(a=>(a.family||a.name||'')+(a.given?', '+a.given:'')).join('; '),year:String(it.issued?.['date-parts']?.[0]?.[0]||it.published?.['date-parts']?.[0]?.[0]||''),title:(it.title||[''])[0],source:(it['container-title']||[])[0]||it.publisher||'',vol:it.volume||'',iss:it.issue||'',pages:(it.page||'').replace('-','–'),doi:it.DOI||''}}
$('#rDoiFill').onclick=async()=>{const d=$('#rDoi').value.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//,'');if(!d){toast(T('Masukkan DOI dahulu'));return}
 try{const j=await (await fetch('https://api.crossref.org/works/'+encodeURIComponent(d))).json();const r=fromCrossref(j.message);RF.forEach(([f,k])=>$('#'+f).value=r[k]||'');toast(T('Maklumat diisi dari DOI'))}catch(err){toast(T('Tidak dapat menghubungi Crossref di sini. Isi secara manual.'))}};

/* ---------- search ---------- */
let sResults=[];
$('#sMine').onmousedown=e=>e.preventDefault();
$('#sMine').onclick=()=>{let tx=savedRange&&!savedRange.collapsed?savedRange.toString():'';
 if(!tx.trim()&&savedRange&&ed.contains(savedRange.startContainer)){let n=savedRange.startContainer;while(n&&n.parentNode!==ed&&!(n.nodeType===1&&/^(P|LI|TD)$/.test(n.tagName)))n=n.parentNode;const full=n?.textContent||'';if(full){const pre=(n.nodeType===1?(()=>{const r=document.createRange();r.selectNodeContents(n);r.setEnd(savedRange.startContainer,savedRange.startOffset);return r.toString().length})():0);const parts=full.split(/(?<=[.!?])\s+/);let acc=0;for(const p of parts){if(pre<=acc+p.length+1){tx=p;break}acc+=p.length+1}if(!tx)tx=parts[parts.length-1]}}
 if(!tx.trim()){toast(T('Dalam dokumen, pilih (select) ayat anda dengan tetikus atau jari, atau tekan di dalam ayat itu. Kemudian tekan Guna ayat saya.'));return}
 const kw=[...new Set(words(tx).map(w=>w.toLowerCase()).filter(w=>w.length>=4&&!STOP.has(w)))].sort((a,b)=>b.length-a.length).slice(0,6);
 $('#sQ').value=kw.join(' ');$('#sForm').requestSubmit()};
$('#sSort').onchange=()=>{if($('#sQ').value.trim())$('#sForm').requestSubmit()};
/* ---------- AI style ---------- */
const PH=[
["in today's fast-paced world","today"],["in today's world","today"],["in today's digital age","today"],["plays a pivotal role","is central"],["play a pivotal role","matter"],["plays a crucial role","matters"],["play a crucial role","matter"],["plays a vital role","matters"],["it is important to note that",""],["it is worth noting that",""],["moreover,","also,"],["furthermore,",""],["additionally,",""],["in addition,",""],["delve into","examine"],["delves into","examines"],["a testament to","evidence of"],["underscoring","showing"],["underscores","shows"],["fosters","builds"],["to foster","to build"],["foster a","build a"],["fostering","building"],["navigate the complexities of","handle"],["ever-evolving","changing"],["seamlessly","smoothly"],["to leverage","to use"],["leverages","uses"],["leveraging","using"],["utilize","use"],["utilizes","uses"],["in the realm of","in"],["a myriad of","many"],["plethora of","range of"],["multifaceted","complex"],["transformative","transformative"],["ultimately,","in the end,"],["in conclusion,","overall,"],["not only","not only"],["holistic","overall"],["robust","robust"],["paramount","essential"],["tapestry","mix"],
["in today's rapidly evolving world","today"],["in today's rapidly changing world","today"],["in today's modern world","today"],["in today's digital era","today"],["in the modern era","today"],["plays an important role","matters"],["play an important role","matter"],["plays a significant role","matters"],["play a significant role","matter"],["plays a key role","matters"],["play a key role","matter"],["play a vital role","matter"],["it is essential to note that",""],["it is worth mentioning that",""],["it should be noted that",""],["it is evident that",""],["it is clear that",""],["it is undeniable that",""],["there is no doubt that",""],["it can be said that",""],["needless to say,",""],["in order to","to"],["due to the fact that","because"],["despite the fact that","although"],["a wide range of","many"],["a wide array of","many"],["a diverse range of","many"],["delving into","examining"],["showcases","shows"],["showcasing","showing"],["underscore","show"],["highlights the importance of","shows the value of"],["utilizing","using"],["utilized","used"],["utilise","use"],["utilises","uses"],["utilising","using"],["navigating the complexities of","handling"],["sheds light on","explains"],["shed light on","explain"],["revolutionized","changed"],["revolutionised","changed"],["revolutionizing","changing"],["revolutionising","changing"],["intricate","complex"],["pivotal","key"],["in essence,",""],["serves as a","is a"],["to sum up,","overall,"],["unprecedented","unprecedented"],
["dalam era globalisasi ini","kini"],["dalam dunia yang serba moden ini","kini"],["dalam era yang serba mencabar ini","kini"],["memainkan peranan yang penting","berperanan penting"],["memainkan peranan penting","berperanan penting"],["memainkan peranan yang amat penting","berperanan besar"],["tidak dapat dinafikan bahawa",""],["tidak dapat dinafikan lagi bahawa",""],["tambahan pula,","selain itu,"],["di samping itu,",""],["oleh hal yang demikian,","oleh itu,"],["secara keseluruhannya,","ringkasnya,"],["konklusinya,","kesimpulannya,"],["sesungguhnya,",""],["bukan sahaja","bukan sahaja"],["holistik","menyeluruh"],["aspek yang amat penting","aspek penting"],["merupakan satu","ialah"],["adalah merupakan","ialah"],["dalam usaha untuk","untuk"],["seiring dengan arus pemodenan","kini"],["bagai aur dengan tebing","saling bergantung"],["mutakhir ini","kini"],["ibarat","seperti"],
["dalam era globalisasi","kini"],["pada era globalisasi ini","kini"],["dalam era digital ini","kini"],["dalam era digital hari ini","kini"],["pada era digital ini","kini"],["dalam era moden ini","kini"],["pada zaman moden ini","kini"],["dalam era teknologi ini","kini"],["pada zaman yang serba moden ini","kini"],["pada zaman serba moden ini","kini"],["dalam dunia moden hari ini","kini"],["dewasa ini","kini"],["memainkan peranan yang sangat penting","berperanan besar"],["memainkan peranan yang signifikan","berperanan penting"],["memainkan peranan yang besar","berperanan besar"],["memainkan peranan utama","berperanan utama"],["memainkan peranan sangat penting","berperanan besar"],["tidak dapat disangkal bahawa",""],["tidak dapat disangkal lagi bahawa",""],["tidak boleh dinafikan bahawa",""],["perlu diingatkan bahawa",""],["perlu ditegaskan bahawa",""],["perlu diambil perhatian bahawa",""],["adalah jelas bahawa",""],["jelaslah bahawa",""],["seperti yang kita sedia maklum,",""],["seperti yang sedia maklum,",""],["tambahan lagi,",""],["selain daripada itu,","selain itu,"],["justeru itu,","oleh itu,"],["oleh yang demikian,","oleh itu,"],["sehubungan dengan itu,","oleh itu,"],["secara kesimpulannya,","kesimpulannya,"],["sebagai kesimpulannya,","kesimpulannya,"],["dalam konteks ini,",""],["adalah penting untuk","penting untuk"],["memberi impak yang besar kepada","banyak mempengaruhi"],["memberi impak yang besar terhadap","banyak mempengaruhi"],["memberikan impak yang besar kepada","banyak mempengaruhi"],["memberikan impak yang besar terhadap","banyak mempengaruhi"],["memberi impak yang signifikan terhadap","banyak mempengaruhi"],["memberikan impak yang signifikan terhadap","banyak mempengaruhi"],["merupakan salah satu","ialah salah satu"],["yang merupakan satu","iaitu"],["yang merupakan salah satu","iaitu salah satu"],["bagi memastikan bahawa","supaya"],["dengan adanya","dengan"],["transformatif","transformatif"]];
function phraseList(){const lines=id=>($(id).value||'').split('\n').map(s=>s.trim()).filter(Boolean),ig=new Set(lines('#aiIgnore').map(s=>s.toLowerCase())),extra=lines('#aiCustom').map(s=>[s,null]);return PH.concat(extra).filter(([p])=>!ig.has(p.toLowerCase()))}
const reFor=p=>new RegExp('(?<![\\p{L}])'+p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['’]")+'(?![\\p{L}])','giu');
function analyze(text,min=25){const w=words(text),n=w.length;const sens=+$('#aiSens').value||1;let hits=0;const found={};
 phraseList().forEach(([p])=>{const m=text.match(reFor(p));if(m){hits+=m.length;found[p.toLowerCase()]=(found[p.toLowerCase()]||0)+m.length}});
 const sents=text.split(/(?<=[.!?])\s+|\n+/).map(s=>words(s).length).filter(x=>x>2);
 const mean=sents.reduce((a,b)=>a+b,0)/(sents.length||1),sd=Math.sqrt(sents.reduce((a,b)=>a+(b-mean)**2,0)/(sents.length||1)),cv=mean?sd/mean:0;
 const sample=w.slice(0,300).map(x=>x.toLowerCase()),ttr=sample.length?new Set(sample).size/sample.length:0;
 const per100=n?hits/n*100:0;const ph=clamp(per100*14*sens),rh=sents.length>2?clamp((0.6-cv)/0.45*100):40,vo=clamp((0.78-ttr)/0.35*100);
 return{n,hits,per100,mean,cv,ttr,found,score:n<min?null:Math.round(clamp(0.6*ph+0.25*rh+0.15*vo)),parts:{ph:Math.round(ph),rh:Math.round(rh),vo:Math.round(vo)}}}
const level=s=>T(s==null?'Teks terlalu pendek':s<25?'Rendah':s<50?'Sederhana':s<75?'Tinggi':'Sangat tinggi');
function textNodes(root){const out=[],w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.cite,.toc,.capn')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;while(n=w.nextNode())out.push(n);return out}
function highlight(on){if(!window.CSS||!CSS.highlights)return;CSS.highlights.delete('ai');if(!on)return;const rs=[];
 textNodes(ed).forEach(t=>phraseList().forEach(([p])=>{for(const m of t.data.matchAll(reFor(p))){const g=new Range();g.setStart(t,m.index);g.setEnd(t,m.index+m[0].length);rs.push(g)}}));
 CSS.highlights.set('ai',new Highlight(...rs))}
function paras(){return[...ed.querySelectorAll('p,li')].filter(p=>!p.closest('.toc')&&!p.classList.contains('cap')&&words(p.textContent).length>=12)}
function runAI(){const a=analyze(docText());$('#aiScore').textContent=a.score??'–';$('#aiLvl').textContent=level(a.score);$('#aiMeter').style.setProperty('--v',(a.score||0)+'%');
 $('#aiKv').innerHTML=`<div><b>${a.n}</b><span>${T('perkataan disemak')}</span></div><div><b>${a.hits} · ${a.per100.toFixed(1)}</b><span>${T('frasa klise (per 100 perkataan)')}</span></div><div><b>${a.mean.toFixed(1)}</b><span>${T('purata perkataan setiap ayat')}</span></div><div><b>${T(a.cv<.35?'Rata':a.cv<.55?'Sederhana':'Pelbagai')} · ${a.cv.toFixed(2)}</b><span>${T('ritma ayat (variasi)')}</span></div><div><b>${(a.ttr*100).toFixed(0)}%</b><span>${T('kepelbagaian kosa kata')}</span></div><div><b>${a.parts.ph}/${a.parts.rh}/${a.parts.vo}</b><span>${T('skor frasa / ritma / kosa kata')}</span></div>`;
 highlight($('#aiHi').checked);
 const ps=paras().map(p=>({p,a:analyze(p.textContent)})).filter(x=>x.a.score!=null).sort((x,y)=>y.a.score-x.a.score).slice(0,5);
 $('#aiParas').innerHTML=ps.length?ps.map((x,i)=>`<div class="item"><span class="tag">${T('Skor gaya {n}',{n:x.a.score})}</span><q>${esc(x.p.textContent.slice(0,160))}${x.p.textContent.length>160?'…':''}</q><div class="row"><button class="sbtn sm" data-pg="${i}">${T('Lihat')}</button><button class="sbtn sm pri" data-pf="${i}">${T('Baiki')}</button><button class="sbtn sm" data-pw="${i}">${T('Tulis sendiri')}</button></div></div>`).join(''):`<p class="pnote">${T('Tiada perenggan yang cukup panjang.')}</p>`;
 $$('[data-pg]').forEach(b=>b.onclick=()=>{ps[b.dataset.pg].p.scrollIntoView({behavior:'smooth',block:'center'});closeDrawers()});
 $$('#aiParas [data-pw]').forEach(b=>b.onclick=()=>{const r=document.createRange();r.selectNodeContents(ps[b.dataset.pw].p);wsOpen(r)});
 $$('[data-pf]').forEach(b=>b.onclick=()=>{natPrev=ed.innerHTML;$('#natUndo').disabled=false;const c=naturalize(ps[b.dataset.pf].p);toast(c?T('{n} frasa dibaiki',{n:c}):T('Tiada frasa klise untuk dibaiki'));changed()})}
$('#aiRun').onclick=runAI;$('#aiHi').onchange=()=>highlight($('#aiHi').checked);{const S=LS.get('am.aiset',{});if(S.s)$('#aiSens').value=S.s;if(S.c)$('#aiCustom').value=S.c;if(S.i)$('#aiIgnore').value=S.i;
 const sv=()=>{LS.set('am.aiset',{s:$('#aiSens').value,c:$('#aiCustom').value,i:$('#aiIgnore').value});runAI()};$('#aiSens').oninput=sv;$('#aiCustom').oninput=sv;$('#aiIgnore').oninput=sv;
 $('#aiReset').onclick=()=>{$('#aiSens').value=1;$('#aiCustom').value='';$('#aiIgnore').value='';sv();toast(T('Tetapan semakan diset semula.'))}}

/* ---------- natural ---------- */
let natPrev=null;
/* tukar frasa dalam teks biasa. \u0001 = frasa di awal ayat dibuang; \u0002…\u0003 mengapit teks ganti */
const NATP=PH.filter(([p,r])=>r.toLowerCase()!==p.toLowerCase()).sort((a,b)=>b[0].length-a[0].length).map(([p,r])=>[reFor(p),r]);
function natStr(s){let n=0;NATP.forEach(([re,r])=>{s=s.replace(re,m=>{n++;const cap=m[0]!==m[0].toLowerCase();if(!r)return cap?'\u0001':'';return'\u0002'+(cap?r[0].toUpperCase()+r.slice(1):r)+'\u0003'})});
 s=s.replace(/\u0001[\s\u0001]*(\u0002?)(\p{L})/gu,(m,k,c)=>k+c.toUpperCase()).replace(/\u0001\s*/g,'').replace(/(?<!\p{L})(a)n?( \u0002)([a-z])/giu,(m,a,k,c)=>a+(/[aeio]/i.test(c)?'n':'')+k+c).replace(/ {2,}/g,' ').replace(/ ([,.])/g,'$1');return[s,n]}
function naturalize(root){let count=0;textNodes(root).forEach(t=>{const[x,n]=natStr(t.data),s=x.replace(/[\u0002\u0003]/g,'');count+=n;if(s!==t.data)t.data=s});return count}
function natPreview(){const before=analyze(docText());$('#natBefore').textContent=before.score??'–';const clone=ed.cloneNode(true);naturalize(clone);const after=analyze(docText(clone));$('#natAfter').textContent=after.score??'–';
 const f=Object.entries(before.found).filter(([p])=>{const x=PH.find(y=>y[0].toLowerCase()===p);return x&&x[1].toLowerCase()!==p});
 $('#natList').innerHTML=f.length?`<h4>${T('Akan ditukar')}</h4>`+f.map(([p,c])=>{const r=PH.find(y=>y[0].toLowerCase()===p)[1];return`<div class="item">“${esc(p)}” → ${r?`“${esc(r)}”`:`<i>${T('dibuang')}</i>`} <span class="pnote">×${c}</span></div>`}).join(''):`<div class="natok">✓ ${T('Tulisan anda dah natural. Tiada frasa klise untuk dibaiki, jadi tak perlu tekan Baiki.')}</div>`;$('#natRun').disabled=!f.length}
$('#natRun').onclick=()=>{natPrev=ed.innerHTML;const c=naturalize(ed);$('#natUndo').disabled=false;toast(c?T('{n} frasa dibaiki',{n:c}):T('Tiada frasa klise dalam dokumen. Tulisan anda dah natural.'));changed();natPreview()};
$('#natSel').onmousedown=e=>e.preventDefault();
$('#natSel').onclick=()=>{if(!savedRange||savedRange.collapsed){toast(T('Pilih teks dalam dokumen dahulu'));return}let n=savedRange.commonAncestorContainer;if(n.nodeType===3)n=n.parentNode;while(n!==ed&&n.parentNode!==ed&&!/^(P|LI|TD|TH|H[1-3])$/.test(n.tagName))n=n.parentNode;if(n===ed){n=savedRange.startContainer;while(n.parentNode!==ed)n=n.parentNode}
 const cl=n.cloneNode(true),c=naturalize(cl);if(!c){toast(T('Ayat ini tiada frasa klise, jadi tiada apa nak dibaiki. Nak tulis semula ayat? Guna Natural writing.'));return}
 const pairs=PH.filter(([p,r])=>r.toLowerCase()!==p.toLowerCase());let bh=esc(n.textContent);pairs.forEach(([p])=>{bh=bh.replace(reFor(p),m=>`<del>${m}</del>`)});
 const sb=analyze(n.textContent).score,sa=analyze(cl.textContent).score;
 const cid=x=>[...x.querySelectorAll('.cite')].map(c=>c.dataset.ids||'').sort().join('|'),nums=x=>{const y=x.cloneNode(true);y.querySelectorAll('.cite,.capn').forEach(c=>c.remove());return (y.textContent.match(/\d+(?:[.,]\d+)*/g)||[]).sort().join('|')};
 const okC=cid(n)===cid(cl),okN=nums(n)===nums(cl),nC=n.querySelectorAll('.cite').length;
 const badge=(ok,t,tb)=>`<span class="kbadge ${ok?'ok':'warn'}">${ok?'✓':'⚠'} ${ok?t:tb}</span>`;
 const badges=`<div class="kbadges">${nC?badge(okC,T('Sitasi kekal'),T('Sitasi berubah')):''}${badge(okN,T('Nombor kekal'),T('Nombor berubah'))}${badge(true,T('Hanya frasa klise diubah'),'')}</div>`;
 modal(`<h3>${T('Sebelum → selepas')}</h3><p class="pnote">${T('{n} frasa klise akan dibaiki. Sitasi dan nombor tidak diubah.',{n:c})}${sb!=null&&sa!=null?' '+T('Skor gaya AI: {a} → {b}',{a:sb,b:sa}):''}</p>
  <div class="ba2"><div><b>${T('Sebelum')}</b><p>${bh}</p></div><div><b>${T('Selepas')}</b><p>${esc(cl.textContent)}</p></div></div>${badges}
  <div class="row" style="margin-top:12px"><button class="sbtn pri" id="nbGo">${T('Ganti dalam dokumen')}</button><button class="sbtn" id="nbX">${T('Batal')}</button></div>`,b=>{
  b.querySelector('#nbX').onclick=closeModal;b.querySelector('#nbGo').onclick=()=>{closeModal();natPrev=ed.innerHTML;snapDocHist();beginMark&&beginMark(true);naturalize(n);$('#natUndo').disabled=false;changed();toast(T('{n} frasa dibaiki',{n:c}),true)}})};
$('#natUndo').onclick=()=>{if(natPrev==null)return;ed.innerHTML=natPrev;natPrev=null;$('#natUndo').disabled=true;changed();toast(T('Dibuat asal'))};

/* ---------- rephrase ---------- */
let rpRange=null;
function buildPrompt(){buildPrompt0();const tn=$('#rpTone').value;$$('#rpChips [data-tn]').forEach(b=>b.classList.toggle('on',b.dataset.tn===tn));const x=$('#rpExtra')?.value.trim(),p=$('#rpPrompt');if(x&&p.value){p.value=p.value.replace(/\n\n(Text|Teks):\n/,(m,w)=>(lang==='en'?` Additional instruction: ${x}.`:` Arahan tambahan: ${x}.`)+m)}}
function buildPrompt0(){const t=$('#rpIn').value.trim(),tn=$('#rpTone').value,lg=$('#rpLang').value;if(!t){$('#rpPrompt').value='';return}
 if(tn==='tr_en'||tn==='tr_ms'){const to=tn==='tr_en';$('#rpPrompt').value=lang==='en'?`Translate the following text into ${to?'English':'Malay (Bahasa Melayu)'} for a university assignment. Keep the meaning and an academic tone. Keep all numbers and in-text citations in brackets exactly as they are, and keep the same paragraph breaks. Return only the translation.\n\nText:\n${t}`:`Terjemah teks berikut ke ${to?'Bahasa Inggeris':'Bahasa Melayu'} untuk assignment universiti. Kekalkan maksud dan nada akademik. Kekalkan semua nombor dan sitasi dalam kurungan sama seperti asal, dan kekalkan pembahagian perenggan. Beri hanya terjemahan.\n\nTeks:\n${t}`;return}
 if(lang==='en'){if(tn==='proof'){$('#rpPrompt').value=`Proofread the following text. Correct only spelling, grammar and punctuation. Do not change the style, meaning, technical terms, numbers or in-text citations in brackets. Keep the same paragraph breaks${{sama:'',ms:'. Answer in Malay',en:'. Answer in English'}[lg]}. Return only the corrected text.\n\nText:\n${t}`;return}const tone={humanize:'a natural style, as if written by the student themselves: vary sentence length, use plain and direct words, and remove clichés and unnecessary linking words',akademik:'a formal academic tone',parafrasa:'different wording and sentence structure (a paraphrase) with the same meaning',mudah:'simpler, easier-to-understand language',ringkas:'a more concise version',panjang:'a more detailed explanation'}[tn]||'a formal academic tone',ln={sama:', in the same language as the original',ms:', in Malay',en:', in English'}[lg];
  $('#rpPrompt').value=`Rewrite the following text in ${tone}${ln}. Keep the original meaning, all numbers, technical terms and in-text citations in brackets unchanged. Do not add new facts, figures or sources. Avoid clichés such as "in today's fast-paced world" or "plays a pivotal role". Return only the rewritten text.\n\nText:\n${t}`}
 else{if(tn==='proof'){$('#rpPrompt').value=`Semak dan betulkan ejaan, tatabahasa dan tanda baca teks berikut sahaja. Jangan ubah gaya, maksud, istilah, nombor atau sitasi dalam kurungan. Kekalkan pembahagian perenggan yang sama. Beri hanya teks yang telah dibetulkan.\n\nTeks:\n${t}`;return}const tone={humanize:'gaya yang semula jadi seperti ditulis sendiri oleh pelajar: pelbagaikan panjang ayat, guna perkataan yang biasa dan terus, serta buang frasa klise dan penanda wacana yang berlebihan',akademik:'nada akademik yang formal',parafrasa:'susunan ayat dan pilihan perkataan yang berbeza (parafrasa) tetapi maksud yang sama',mudah:'bahasa yang lebih mudah difahami',ringkas:'versi yang lebih ringkas dan padat',panjang:'huraian yang lebih terperinci'}[tn]||'nada akademik yang formal',ln={sama:', dalam bahasa yang sama dengan teks asal',ms:', dalam Bahasa Melayu',en:', dalam bahasa Inggeris'}[lg];
  $('#rpPrompt').value=`Tulis semula teks berikut dengan ${tone}${ln}. Kekalkan maksud asal, semua nombor, istilah teknikal dan sitasi dalam kurungan tanpa perubahan. Jangan tambah fakta, angka atau sumber baharu. Elakkan frasa klise seperti "dalam era globalisasi ini" atau "memainkan peranan penting". Beri hanya teks yang telah ditulis semula.\n\nTeks:\n${t}`}}
const AIURL={chatgpt:['https://chatgpt.com/','https://chatgpt.com/?q='],claude:['https://claude.ai/new','https://claude.ai/new?q='],gemini:['https://gemini.google.com/app',''],copilot:['https://copilot.microsoft.com/','']};
$$('.aibtn').forEach(a=>{a.addEventListener('pointerdown',()=>{buildPrompt();const v=$('#rpPrompt').value,[base,q]=AIURL[a.dataset.ai]||['#',''];a.href=v&&q&&v.length<3500?q+encodeURIComponent(v):base});
 a.addEventListener('click',e=>{buildPrompt();const v=$('#rpPrompt').value;if(!v){e.preventDefault();toast(T('Guna teks dipilih dahulu'));return}
  const [base,q]=AIURL[a.dataset.ai]||['#',''];a.href=q&&v.length<3500?q+encodeURIComponent(v):base;
  try{navigator.clipboard.writeText(v).then(()=>toast(T('Arahan disalin. Tampal (Ctrl+V) di laman AI jika kotak kosong, kemudian hantar.')),()=>{})}catch(x){}})});
['rpIn','rpTone','rpLang','rpExtra'].forEach(i=>$('#'+i).addEventListener('input',buildPrompt));$$('#rpChips [data-tn]').forEach(b=>b.onclick=()=>{$('#rpTone').value=b.dataset.tn;buildPrompt()});$('#rpTone').onchange=buildPrompt;$('#rpLang').onchange=buildPrompt;
$('#rpGrab').onmousedown=e=>e.preventDefault();
$('#rpGrab').onclick=()=>{if(!savedRange||savedRange.collapsed){toast(T('Pilih teks dalam dokumen dahulu'));return}rpRange=savedRange.cloneRange();$('#rpIn').value=rpRange.toString();buildPrompt()};
$('#rpCopy').onclick=async()=>{buildPrompt();try{await navigator.clipboard.writeText($('#rpPrompt').value);toast(T('Arahan disalin. Tampal di ChatGPT, Claude, Gemini atau Copilot.'))}catch(e){$('#rpPrompt').select();toast(T('Pilih dan salin arahan secara manual'))}};
$('#rpOut').addEventListener('input',()=>{const a=$('#rpIn').value,b=$('#rpOut').value;if(!b){$('#rpCheck').textContent='';return}const nums=s=>(s.match(/\d+(?:[.,]\d+)?/g)||[]).sort().join(','),cits=s=>(s.match(/\([^()]*\d{4}[^()]*\)|\[\d+(?:,\s*\d+)*\]/g)||[]).sort().join('|');const msg=[];if(nums(a)!==nums(b))msg.push(T('Nombor berbeza daripada teks asal.'));if(cits(a)!==cits(b))msg.push(T('Sitasi berbeza daripada teks asal.'));$('#rpCheck').innerHTML=msg.length?`<b style="color:var(--acc)">${T('Semak:')} </b>`+msg.join(' '):`<b style="color:var(--ok)">${T('Nombor dan sitasi kekal.')}</b>`});
function findText(b,str){const tn=[],w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let q;while(q=w.nextNode())tn.push(q);let all='',map=[];tn.forEach(t=>{map.push([t,all.length]);all+=t.data});const norm=x=>x.replace(/\s+/g,' ');let i=all.indexOf(str);
 if(i<0){const A=norm(all),S=norm(str).trim(),j=A.indexOf(S);if(j<0)return null;let k=0,c=0;while(c<j&&k<all.length){if(/\s/.test(all[k])){while(k+1<all.length&&/\s/.test(all[k+1]))k++}k++;c++}i=k;let e=i,c2=0;while(c2<S.length&&e<all.length){if(/\s/.test(all[e])){while(e+1<all.length&&/\s/.test(all[e+1]))e++}e++;c2++}str=all.slice(i,e)}
 const at=o=>{for(let n=map.length-1;n>=0;n--)if(o>=map[n][1])return[map[n][0],Math.min(o-map[n][1],map[n][0].data.length)]};const r=document.createRange(),a=at(i),z=at(i+str.length);if(!a||!z)return null;r.setStart(a[0],a[1]);r.setEnd(z[0],z[1]);return r}
function findMulti(txt){const lines=txt.split(/\n+/).map(x=>x.trim()).filter(Boolean);if(!lines.length)return null;const blocks=[...ed.querySelectorAll('h1,h2,h3,p,li,td,th')].filter(b=>!b.closest('.toc')&&!b.querySelector('p,li'));
 if(lines.length===1){for(const b of blocks){const r=findText(b,lines[0]);if(r)return r}return null}
 for(let i=0;i<blocks.length;i++){const a=findText(blocks[i],lines[0]);if(!a)continue;for(let j=i+1;j<blocks.length&&j<=i+lines.length+3;j++){const z=findText(blocks[j],lines[lines.length-1]);if(z){const r=document.createRange();r.setStart(a.startContainer,a.startOffset);r.setEnd(z.endContainer,z.endOffset);return r}}}return null}

/* sambung semula sitasi selepas teks ditulis semula / diterjemah */
function citeMap(root){const m=new Map();(root.querySelectorAll?root.querySelectorAll('.cite'):[]).forEach(c=>{const t=c.textContent.trim();if(t&&c.dataset.ids)m.set(t,c.dataset.ids)});return m}
function relinkCites(map,scope){if(!map||!map.size)return 0;let n=0;const root=scope||ed;
 for(const [txt,ids] of map){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentElement.closest('.cite,.toc')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});const hits=[];let t;while(t=w.nextNode()){let i=t.data.indexOf(txt);if(i>=0)hits.push([t,i])}
  hits.forEach(([t,i])=>{const r=document.createRange();r.setStart(t,i);r.setEnd(t,i+txt.length);const sp=document.createElement('span');sp.className='cite';sp.contentEditable='false';sp.dataset.ids=ids;sp.textContent=txt;r.deleteContents();r.insertNode(sp);n++})}
 return n}
$('#rpApply').onclick=()=>{const b=$('#rpOut').value.trim();if(!b){$('#rpPaste').click();return}beginMark(true);
 const inT=$('#rpIn').value.trim(),nm=x=>x.replace(/\s+/g,' ').trim();let r=rpRange&&ed.contains(rpRange.startContainer)&&!rpRange.collapsed&&(!inT||nm(rpRange.toString())===nm(inT))?rpRange:null;
 if(!r&&inT)r=findMulti(inT);
 if(!r&&savedRange&&!savedRange.collapsed&&ed.contains(savedRange.startContainer))r=savedRange.cloneRange();
 if(!r){toast(T('Pilih ayat dalam dokumen yang nak diganti, kemudian tekan Ganti sekali lagi'));return}
 const sc=rpScores(),cmap=citeMap(r.cloneContents()); const s=getSelection();ed.focus();s.removeAllRanges();s.addRange(r);const ps=b.split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
 if(ps.length>1)document.execCommand('insertHTML',false,ps.map(x=>`<p>${esc(x).replace(/\n/g,'<br>')}</p>`).join(''));else document.execCommand('insertText',false,b);
 relinkCites(cmap);rpRange=null;$('#rpOut').value='';$('#rpIn').value='';buildPrompt();$('#rpCheck').textContent='';rpShow();changed();toast(T('Teks diganti')+(sc?` · ${L2('Skor gaya AI','AI-style score')} ${sc.a!=null?sc.a+' → ':''}${sc.b}`:''))};
document.addEventListener('selectionchange',()=>{if(curTab!=='reph')return;const s=getSelection();if(!s.rangeCount||s.isCollapsed||!ed.contains(s.anchorNode))return;const t=s.toString().trim();if(!t)return;rpRange=s.getRangeAt(0).cloneRange();if($('#rpIn').value!==s.toString()){$('#rpIn').value=s.toString();buildPrompt()}});

/* ---------- suggestions ---------- */
const WORDY=[["in order to","to"],["due to the fact that","because"],["a large number of","many"],["at this point in time","now"],["in spite of the fact that","although"],["has the ability to","can"],["for the purpose of","for"],["pada masa kini","kini"],["bagi tujuan untuk","untuk"],["adalah merupakan","ialah"],["dalam usaha untuk","untuk"],["oleh sebab yang demikian","oleh itu"],["walaupun bagaimanapun","walau bagaimanapun"],["di antara satu sama lain","antara satu sama lain"],["sangat penting sekali","sangat penting"]];
const INF=[["a lot of","many"],["gonna","going to"],["kinda","somewhat"],["stuff","materials"],["guys","people"],["tak","tidak"],["nak","hendak"],["je","sahaja"],["dah","sudah"],["takde","tiada"],["camne","bagaimana"],["sbb","sebab"],["dgn","dengan"],["utk","untuk"]];
const CONTR=[["don't","do not"],["can't","cannot"],["won't","will not"],["isn't","is not"],["aren't","are not"],["doesn't","does not"],["didn't","did not"],["wasn't","was not"],["weren't","were not"],["haven't","have not"],["hasn't","has not"],["couldn't","could not"],["shouldn't","should not"],["wouldn't","would not"],["it's","it is"],["that's","that is"],["there's","there is"],["they're","they are"],["we're","we are"],["you're","you are"],["i'm","I am"],["let's","let us"]];
const STOP=new Set('yang dan untuk dengan dalam pada kepada adalah ialah oleh dari daripada akan telah boleh tidak juga lebih atau ini itu tersebut mereka kita kami saya anda the and for with that this from have been were their which there about into more also such these those other than when what where while being would could should will shall into upon pelajar'.split(' '));
function applyFix(p,a,r,all){let n=0;textNodes(p).forEach(t=>{if(!all&&n)return;t.data=t.data.replace(reFor(a),m=>{if(!all&&n)return m;n++;const cap=m[0]!==m[0].toLowerCase();return cap?r[0].toUpperCase()+r.slice(1):r})});return n}
let sugItems=[],sugDone=[],sugDoc=null;
const HLS=window.CSS&&CSS.highlights;
function rangeIn(p,s){if(!p||!ed.contains(p))return null;const key=String(s||'').slice(0,80);const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n,txt='';const map=[];while(n=w.nextNode()){map.push([n,txt.length]);txt+=n.data}
 let i=key?txt.indexOf(key):-1;if(i<0){const r=document.createRange();r.selectNodeContents(p);return r}const j=i+String(s).length;const at=pos=>{for(let k=map.length-1;k>=0;k--)if(map[k][1]<=pos)return [map[k][0],Math.min(pos-map[k][1],map[k][0].data.length)]};
 const r=document.createRange();const[a1,o1]=at(i),[a2,o2]=at(Math.min(j,txt.length));r.setStart(a1,o1);r.setEnd(a2,o2);return r}
function sugMark(r,ok){if(!HLS||!r)return;CSS.highlights.delete('amsug');CSS.highlights.delete('amsugok');CSS.highlights.set(ok?'amsugok':'amsug',new Highlight(r))}
function sugShow(p,s,ok){const r=rangeIn(p,s);(p||{}).scrollIntoView?.({behavior:'smooth',block:'center'});sugMark(r,ok);closeDrawers()}
function runSug(){if(sugDoc!==doc){sugDoc=doc;sugDone=[];sugItems=[]}const key=x=>x.k+'\u0001'+x.s,prev=sugItems;sugItems=[];const all=docText();paras().concat([...ed.querySelectorAll('td')]).forEach(p=>{const t=p.textContent;
 t.split(/(?<=[.!?])\s+/).forEach(s=>{const n=words(s).length;if(n>30)sugItems.push({k:'Ayat panjang',p,s,msg:T('{n} perkataan. Cuba pecahkan kepada dua ayat.',{n})})});
 WORDY.forEach(([a,b])=>{if(reFor(a).test(t))sugItems.push({k:'Frasa berjela',p,s:a,fix:[a,b],msg:T('Guna “{b}”.',{b})})});
 INF.forEach(([a,b])=>{if(reFor(a).test(t))sugItems.push({k:'Tidak formal',p,s:a,fix:[a,b],msg:T('Guna “{b}” dalam penulisan akademik.',{b})})});
 CONTR.forEach(([a,b])=>{if(reFor(a).test(t))sugItems.push({k:'Singkatan',p,s:a,fix:[a,b],msg:T('Guna “{b}” dalam penulisan akademik.',{b})})});
 const sents=t.split(/(?<=[.!?])\s+/);
 sents.forEach(se=>{const c={};words(se).map(w=>w.toLowerCase()).filter(w=>w.length>=5&&!STOP.has(w)).forEach(w=>c[w]=(c[w]||0)+1);Object.entries(c).filter(([,n])=>n>=2).slice(0,1).forEach(([w,n])=>sugItems.push({k:'Perkataan berulang',p,s:se,msg:T('“{w}” diulang {n} kali dalam satu ayat. Cuba guna perkataan lain.',{w,n})}))});
 for(let i=1;i<sents.length;i++){const f=x=>(words(x)[0]||'').toLowerCase();if(f(sents[i]).length>=3&&f(sents[i])===f(sents[i-1]))sugItems.push({k:'Permulaan ayat berulang',p,s:sents[i],msg:T('Dua ayat berturut-turut bermula dengan “{w}”. Cuba ubah permulaan ayat.',{w:words(sents[i])[0]})})}
 if(/(?<![\p{L}])(I|[Ww]e|[Oo]ur|[Mm]y|[Ss]aya|[Kk]ami|[Kk]ita)(?![\p{L}])/u.test(t))sugItems.push({k:'Kata ganti diri',p,s:(t.match(/(?<![\p{L}])(I|[Ww]e|[Oo]ur|[Mm]y|[Ss]aya|[Kk]ami|[Kk]ita)(?![\p{L}])/u)||[''])[0],msg:T('Penulisan akademik biasanya mengelak “saya/kami/kita” atau “I/we”. Semak sama ada sesuai.')});
 const pv=t.match(/\b(is|are|was|were|be|been|being)\s+\w+ed\b/gi)||[];pv.slice(0,2).forEach(m=>sugItems.push({k:'Ayat pasif',p,s:m,msg:T('Pertimbangkan ayat aktif jika pelaku penting.')}));
 const pm=t.match(/(?<![\p{L}])di\p{L}{3,}\s+oleh(?![\p{L}])/giu)||[];pm.slice(0,2).forEach(m=>sugItems.push({k:'Ayat pasif',p,s:m,msg:T('Pertimbangkan ayat aktif jika pelaku penting.')}))});
 const w=words(all),sl=all.split(/(?<=[.!?])\s+|\n+/).filter(s=>words(s).length>2),avg=w.length/(sl.length||1),lng=w.filter(x=>x.length>=12).length/(w.length||1)*100;
 const read=T(avg<=16&&lng<12?'Mudah dibaca':avg<=22?'Sederhana':'Sukar dibaca');
 {const now=new Set(sugItems.map(key));prev.forEach(x=>{if(!now.has(key(x))&&!sugDone.some(d=>key(d)===key(x)))sugDone.unshift({...x,at:Date.now()})});sugDone=sugDone.filter(d=>!now.has(key(d))).slice(0,30)}
 $('#sugSum').textContent=T('{n} cadangan',{n:sugItems.length});
 $('#sugKv').innerHTML=`<div><b>${read}</b><span>${T('tahap kebolehbacaan')}</span></div><div><b>${avg.toFixed(1)}</b><span>${T('purata perkataan setiap ayat')}</span></div><div><b>${lng.toFixed(0)}%</b><span>${T('perkataan panjang (12+ huruf)')}</span></div><div><b>${sugItems.filter(x=>x.k==='Ayat panjang').length}</b><span>${T('ayat lebih 30 perkataan')}</span></div>`;
 $('#sugList').innerHTML=sugItems.length?sugItems.map((x,i)=>`<div class="item"><span class="tag">${T(x.k)}</span><q>${esc(x.s.slice(0,140))}${x.s.length>140?'…':''}</q><div>${esc(x.msg)}</div><div class="row" style="margin-top:8px"><button class="sbtn sm" data-sg="${i}">${T('Tunjuk dalam dokumen')}</button>${x.fix?`<button class="sbtn sm pri" data-sf="${i}">${T('Betulkan')}</button>`:(['Ayat panjang','Perkataan berulang','Permulaan ayat berulang','Ayat pasif'].includes(x.k)?`<button class="sbtn sm pri" data-sr="${i}">✏️ ${T('Tulis semula')}</button>`:'')}</div></div>`).join(''):`<p class="pnote">${T('Tiada cadangan. Bagus!')}</p>`;
 $('#sugList').insertAdjacentHTML('beforeend',sugDone.length?`<h4 class="sugdh">✓ ${T('Dah dibaiki ({n})',{n:sugDone.length})}</h4>`+sugDone.map((x,i)=>`<div class="item done"><span class="tag ok">✓ ${T('Dah dibaiki')}</span><q>${esc(x.s.slice(0,120))}${x.s.length>120?'…':''}</q><div class="pnote">${T(x.k)}</div><div class="row" style="margin-top:6px"><button class="sbtn sm" data-sd="${i}">${T('Tunjuk dalam dokumen')}</button></div></div>`).join(''):'');
 $$('[data-sg]').forEach(b=>b.onclick=()=>{const x=sugItems[b.dataset.sg];sugShow(x.p,x.s,false)});
 $$('[data-sd]').forEach(b=>b.onclick=()=>{const x=sugDone[b.dataset.sd];sugShow(x.p,null,true)});
 $$('[data-sr]').forEach(b=>b.onmousedown=e=>e.preventDefault());
 $$('[data-sr]').forEach(b=>b.onclick=()=>{const x=sugItems[b.dataset.sr];let r=rangeIn(x.p,x.s);if(x.k==='Ayat pasif'&&r){const t=x.p.textContent,i=t.indexOf(x.s);const st=Math.max(t.lastIndexOf('.',i)+1,0),en=t.indexOf('.',i+x.s.length);r=rangeIn(x.p,t.slice(st,en<0?t.length:en+1).trim())}
  if(!r)return;const s=getSelection();s.removeAllRanges();s.addRange(r);savedRange=r.cloneRange();x.p.scrollIntoView({block:'center'});$('#selBar [data-sa=reph]').click()});
 $$('[data-sf]').forEach(b=>b.onclick=()=>{const x=sugItems[b.dataset.sf],[a,r]=x.fix;applyFix(x.p,a,r,false);changed();runSug();toast(T('Dibetulkan'))});
 const nf=sugItems.filter(x=>x.fix).length;$('#sugAll').hidden=!nf;$('#sugAll').textContent=T('Betulkan semua yang mudah ({n})',{n:nf});$('#sugManual').hidden=!!nf||!sugItems.length}
$('#sugAll').onclick=()=>{let n=0;const done=new Set();sugItems.filter(x=>x.fix).forEach(x=>{const k=x.fix[0]+'|'+x.fix[1];n+=applyFix(x.p,x.fix[0],x.fix[1],true);done.add(k)});changed();runSug();toast(n?T('{n} pembetulan dibuat',{n}):T('Tiada yang boleh dibetulkan automatik'))};
$('#sugRun').onclick=runSug;

/* ---------- tabs + drawers ---------- */
let curTab='refs';
const TALIAS={nat:'ai',sug:'proof'};
function showTab(t){t=TALIAS[t]||t;curTab=t;$$('#tabs button').forEach(x=>x.classList.toggle('on',x.dataset.t===t));$('#tabs button.on')?.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});$$('.panel .pbody').forEach(p=>p.hidden=p.id!=='p-'+t);if(t==='ai')runAI();else highlight(false);if(t==='proof')runSug();if(t==='ai')natPreview();if(t==='reph')buildPrompt();if(t==='idea')ideaRefresh();if(t==='slide')slidePreview()}
$$('#tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
{const tb=$('#tabs'),tw=$('#tabwrap');
 const upd=()=>{const max=tb.scrollWidth-tb.clientWidth-2;tw.classList.toggle('atstart',tb.scrollLeft<=2);tw.classList.toggle('atend',tb.scrollLeft>=max);$('#tabL').disabled=tb.scrollLeft<=2;$('#tabR').disabled=tb.scrollLeft>=max};
 tb.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);new ResizeObserver(upd).observe(tb);
 $('#tabL').onclick=()=>tb.scrollBy({left:-tb.clientWidth*0.6,behavior:'smooth'});
 $('#tabR').onclick=()=>tb.scrollBy({left:tb.clientWidth*0.6,behavior:'smooth'});
 tb.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&tb.scrollWidth>tb.clientWidth){tb.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 let down=false,sx=0,sl=0,moved=false;
 tb.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;sx=e.clientX;sl=tb.scrollLeft});
 addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;if(!moved&&Math.abs(dx)>5){moved=true;tb.classList.add('drag')}if(moved)tb.scrollLeft=sl-dx});
 addEventListener('pointerup',()=>{if(down){down=false;tb.classList.remove('drag')}});
 tb.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
 setTimeout(upd,300)}
function navOn(id){$$('.bnav button').forEach(b=>b.classList.toggle('on',b.id===id))}
function closeDrawers(){$('#side').classList.remove('open');$('#panel').classList.remove('open');$('#dbg').classList.remove('open');navOn('bnEd')}
$('#bnDocs').onclick=()=>{exitFocus();closeDrawers();$('#side').classList.add('open');$('#dbg').classList.add('open');navOn('bnDocs')};
$('#bnTools').onclick=()=>{exitFocus();closeDrawers();$('#panel').classList.add('open');$('#dbg').classList.add('open');navOn('bnTools')};
$('#bnEd').onclick=()=>{const was=$('#side').classList.contains('open')||$('#panel').classList.contains('open');closeDrawers();if(was)return;
 ed.focus();const sel=getSelection();if(savedRange&&ed.contains(savedRange.startContainer)){sel.removeAllRanges();sel.addRange(savedRange)}else{const r=document.createRange();r.selectNodeContents(ed);r.collapse(false);sel.removeAllRanges();sel.addRange(r);(sel.focusNode&&sel.focusNode.parentElement||ed).scrollIntoView({block:'center',behavior:'smooth'})}
 toast(T('✍️ Tekan mana-mana ayat untuk mula menaip'))};$('#dbg').onclick=closeDrawers;

/* ---------- export ---------- */
$('#expBtn').onclick=e=>{e.stopPropagation();$('#expMenu').hidden=!$('#expMenu').hidden};
document.addEventListener('click',()=>$('#expMenu').hidden=true);
function loadScript(src){return new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=no;document.head.appendChild(e)})}
async function exportDocx(){
 const V='js/vendor/docx-9.16.0/';
 if(!window.docx)await loadScript(V+'index.iife.js');
 if(!window.docxMath)await loadScript(V+'math.iife.js');
 if(!window.docxHtml)await loadScript(V+'html.iife.js');
 const c=$('#page').cloneNode(true);c.querySelectorAll('#demoNote,#selHint,.selhint').forEach(n=>n.remove());c.querySelectorAll('[data-hint]').forEach(n=>{n.removeAttribute('data-hint');n.classList.remove('hint')});c.querySelectorAll('.flash,.amflash').forEach(n=>n.classList.remove('flash','amflash'));c.querySelectorAll('[contenteditable]').forEach(n=>n.removeAttribute('contenteditable'));
 const LY=lay(),lh=LY.ls,MG=MARG[LY.mg];
 if(LY.ind)c.querySelectorAll('#ed>p').forEach(p=>{if(indentable(p))p.style.textIndent='0.5in'});
 const css=`body{font-family:"${LY.fn}";font-size:${LY.fs}pt}h1{font-size:${LY.fs+6}pt;font-weight:bold;text-align:center;color:#000}h2{font-size:${LY.fs+2}pt;font-weight:bold;color:#000}h3{font-size:${LY.fs}pt;font-weight:bold;font-style:italic;color:#000}p,li{text-align:${LY.al};line-height:${+(lh*1.2).toFixed(3)};margin:0 0 ${LY.ps}pt}.pbr{break-after:page}h1{margin:0 0 4pt}h2{margin:16pt 0 6pt}h3{margin:12pt 0 4pt}.toc{margin:6pt 0 12pt}.sub,.cap{text-align:center}.capn{font-weight:bold}.cite{color:#000}#biblio p{text-align:left;margin-left:0.5in;text-indent:-0.5in}table{border-collapse:collapse}td,th{border:1px solid #999;padding:4px}`;
 const children=docxHtml.htmlToContent(c.innerHTML,{stylesheet:css,maxImageWidth:LY.mg==='tesis'?560:LY.mg==='sempit'?660:600});
 const D=docx,cm=v=>Math.round(v*567);
 const d=new D.Document({creator:'AssignMate',title:doc.title,styles:{default:{document:{run:{font:LY.fn,size:LY.fs*2}}}},
  sections:[{properties:{page:{margin:{top:cm(MG[0]),right:cm(MG[1]),bottom:cm(MG[2]),left:cm(MG[3])}}},...(LY.pn?{footers:{default:new D.Footer({children:[new D.Paragraph({alignment:D.AlignmentType.CENTER,children:[new D.TextRun({children:[D.PageNumber.CURRENT],size:22})]})]})}}:{}),children}]});
 const blob=await D.Packer.toBlob(d);
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=((doc.title||T('tugasan')).replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'AssignMate')+'.docx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
 toast(T('Fail Word (.docx) dimuat turun ✓'))}
function exportHtml(){const c=$('#page').cloneNode(true);c.querySelectorAll('#demoNote,#selHint,.selhint').forEach(n=>n.remove());c.querySelectorAll('[data-hint]').forEach(n=>{n.removeAttribute('data-hint');n.classList.remove('hint')});c.querySelectorAll('.flash,.amflash').forEach(n=>n.classList.remove('flash','amflash'));c.querySelectorAll('[contenteditable]').forEach(n=>n.removeAttribute('contenteditable'));const LY=lay(),m=MARG[LY.mg].map(x=>x+'cm').join(' ');
 if(LY.ind)c.querySelectorAll('#ed>p').forEach(p=>{if(indentable(p))p.style.textIndent='1.27cm'});
 return`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${esc(doc.title)}</title><style>@page{margin:${m}}body{font-family:"${LY.fn}",serif;font-size:${LY.fs}pt;line-height:${LY.ls}}h1{font-size:${LY.fs+6}pt;text-align:center}h2{font-size:${LY.fs+2}pt}h3{font-size:${LY.fs}pt;font-style:italic}p{text-align:${LY.al};margin:0 0 ${LY.ps}pt}.pbr{page-break-after:always;border:0}.cap{text-align:center}.sub{text-align:center}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4pt}img{max-width:100%}#biblio p{margin-left:2em;text-indent:-2em}.toc{margin:0 0 12pt}.toc b{font-size:13pt}</style></head><body>${c.innerHTML}</body></html>`}
$$('[data-exp]').forEach(b=>b.onclick=async()=>{save();const k=b.dataset.exp;$('#expMenu').hidden=true;if(window.AM_ACC?.isTrial?.()){AM_ACC.upsell();return}
 if(k==='ppt'){showTab('slide');$('#panel').classList.add('open');$('#dbg').classList.add('open');navOn('bnTools');return}
 if(k==='doc'){try{toast(T('Menyediakan fail Word…'));await exportDocx()}catch(e){console.error(e);toast(T('Fail Word tidak dapat dibuat. Cuba lagi.'))}}
 if(k==='txt'||k==='web'){const nm=((doc.title||T('tugasan')).replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'AssignMate');const txt=k==='txt'?(docText()+'\n\n'+$('#biblio').innerText).replace(/\n{3,}/g,'\n\n'):exportHtml();const bl=new Blob([k==='txt'?'\ufeff'+txt:txt],{type:k==='txt'?'text/plain;charset=utf-8':'text/html;charset=utf-8'});const x=document.createElement('a');x.href=URL.createObjectURL(bl);x.download=nm+(k==='txt'?'.txt':'.html');document.body.appendChild(x);x.click();setTimeout(()=>{URL.revokeObjectURL(x.href);x.remove()},2000);toast(T('Fail dimuat turun ✓'))}
 if(k==='html'||k==='text'){try{await navigator.clipboard.writeText(k==='html'?exportHtml():docText()+'\n\n'+$('#biblio').innerText);toast(T('Disalin. Tampal ke Word atau Google Docs.'))}catch(e){toast(T('Tidak dapat menyalin di paparan ini'))}}
 if(k==='print'){try{window.print()}catch(e){toast(T('Cetakan disekat di paparan ini'))}}});
const ps=document.createElement('style');ps.textContent='@media print{.top,.tbw,.side,.panel,.stat,.bnav,#demoNote,#landing{display:none!important}.grid{display:block;padding:0}.canvas{padding:0}.page{box-shadow:none;max-width:none;padding:0}.page::before{display:none}::highlight(ai){background:none}}';document.head.appendChild(ps);

/* ---------- penyelidikan: OpenAlex, berkaitan, import, jadual sorotan, jurnal, tatabahasa ---------- */
const OA='https://api.openalex.org',OAM='mailto=assignmate@users.noreply.github.com';
const OAF='select=id,doi,title,display_name,publication_year,authorships,primary_location,biblio,cited_by_count,abstract_inverted_index,open_access,type';
function oaAbstract(inv){if(!inv)return'';const w=[];for(const [k,arr] of Object.entries(inv))arr.forEach(i=>{w[i]=k});return w.filter(x=>x!=null).join(' ')}
function fromOA(it){const au=(it.authorships||[]).slice(0,20).map(a=>{const n=(a.author?.display_name||'').trim().split(/\s+/);const l=n.pop()||'';return l+(n.length?', '+n.join(' '):'')}).filter(Boolean).join('; ');
 const b=it.biblio||{};
 return{type:/book/.test(it.type||'')?'buku':'jurnal',authors:au,year:String(it.publication_year||''),title:(it.title||it.display_name||'').replace(/<[^>]+>/g,''),source:it.primary_location?.source?.display_name||'',vol:b.volume||'',iss:b.issue||'',
  pages:b.first_page?(b.first_page+(b.last_page&&b.last_page!==b.first_page?'–'+b.last_page:'')):'',doi:(it.doi||'').replace(/^https?:\/\/doi\.org\//,''),cited:it.cited_by_count,abstract:oaAbstract(it.abstract_inverted_index).slice(0,4000),oa:it.open_access?.oa_url||''}}
async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()}
function worksHtml(list,key){return list.map((r,i)=>`<div class="ref"><div class="t">${fmtRef(r,'apa',i+1)}</div>
 <div class="pnote" style="margin:0 0 6px">${r.cited!=null?T('Dipetik {n} kali',{n:r.cited}):''}${r.oa&&/^https?:/.test(r.oa)?` · <a href="${esc(r.oa)}" target="_blank" rel="noopener">${T('PDF percuma ↗')}</a>`:''}${r.doi?` · <a href="${esc(link(r))}" target="_blank" rel="noopener">DOI ↗</a>`:''}</div>
 ${r.abstract?`<details class="abs"><summary>${T('Abstrak')}</summary><p>${esc(r.abstract)}</p></details>`:''}
 <div class="row"><button class="sbtn sm pri" data-w${key}="${i}" data-c="1">${T('Tambah & sitasi')}</button><button class="sbtn sm" data-w${key}="${i}">${T('Tambah')}</button>${r.abstract?`<button class="sbtn sm" data-s${key}="${i}">${T('Ringkas')}</button>`:''}</div></div>`).join('')}
function addRef(r,andCite){const x={...r,id:'r'+uid()};delete x.cited;delete x.oa;doc.refs.push(x);changed();if(andCite)cite(x.id);else toast(T('Ditambah ke senarai rujukan'));return x}
function bindWorks(root,list,key){root.querySelectorAll(`[data-w${key}]`).forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{if(key==='rel')closeModal();addRef(list[b.getAttribute('data-w'+key)],!!b.dataset.c)}});
 root.querySelectorAll(`[data-s${key}]`).forEach(b=>b.onclick=()=>{const r=list[b.getAttribute('data-s'+key)];if(key==='rel')closeModal();openJournal(`${r.title}\n\n${r.abstract}`,r.title)})}
$('#sForm').addEventListener('submit',async e=>{e.preventDefault();const q=$('#sQ').value.trim();if(!q)return;const qe=encodeURIComponent(q);$('#scholar').href='https://scholar.google.com/scholar?q='+qe;$('#semsch').href='https://www.semanticscholar.org/search?q='+qe;$('#corelink').href='https://core.ac.uk/search?q='+qe;
 const types=[$('#sJ').checked&&'article',$('#sB').checked&&'book|book-chapter'].filter(Boolean);if(!types.length){toast(T('Pilih Jurnal atau Buku'));return}
 const so={new:'&sort=publication_date:desc',cited:'&sort=cited_by_count:desc'}[$('#sSort').value]||'';
 $('#sRes').innerHTML=`<p class="pnote">${T('Mencari…')}</p>`;sResults=[];let failed=false;
 try{const j=await getJSON(`${OA}/works?search=${qe}&per-page=12&filter=type:${types.join('|')}${so}&${OAF}&${OAM}`);sResults=(j.results||[]).map(fromOA)}
 catch(err){try{const so2={new:'&sort=published&order=desc',cited:'&sort=is-referenced-by-count&order=desc'}[$('#sSort').value]||'';const j=await getJSON('https://api.crossref.org/works?rows=10&filter=type:journal-article&select=DOI,title,author,issued,container-title,volume,issue,page,type,publisher,is-referenced-by-count&query='+qe+so2);sResults=j.message.items.map(it=>({...fromCrossref(it),cited:it['is-referenced-by-count']}))}catch(e2){failed=true}}
 if(!sResults.length){$('#sRes').innerHTML=`<p class="pnote">${T(failed?'Carian tidak dapat dihubungi dari paparan ini. Ia berfungsi apabila AssignMate dibuka di laman anda sendiri. Sementara itu, guna pautan Google Scholar di atas.':'Tiada hasil. Cuba kata kunci lain.')}</p>`;return}
 $('#sRes').innerHTML=worksHtml(sResults,'add');bindWorks($('#sRes'),sResults,'add')});

/* kertas berkaitan */
async function related(r){modal(`<h3>${T('Kertas berkaitan')}</h3><p class="pnote">${esc(r.title||'')}</p><div id="relRes"><p class="pnote">${T('Mencari…')}</p></div><button class="sbtn" id="relX" style="margin-top:8px">${T('Tutup')}</button>`,b=>b.querySelector('#relX').onclick=closeModal);
 const fail=()=>{const el=$('#relRes');if(el)el.innerHTML=`<p class="pnote">${T('Tiada kertas berkaitan ditemui, atau carian tidak dapat dihubungi.')}</p><p class="pnote"><a href="https://www.connectedpapers.com/search?q=${encodeURIComponent(r.title||'')}" target="_blank" rel="noopener">Connected Papers ↗</a> · <a href="https://www.semanticscholar.org/search?q=${encodeURIComponent(r.title||'')}" target="_blank" rel="noopener">Semantic Scholar ↗</a></p>`};
 try{let w=null;const sel='select=id,related_works,referenced_works';
  if(r.doi){try{w=await getJSON(`${OA}/works/doi:${encodeURIComponent(r.doi)}?${sel}&${OAM}`)}catch(e){w=null}}
  if(!w&&r.title){const s=await getJSON(`${OA}/works?search=${encodeURIComponent(r.title)}&per-page=1&${sel}&${OAM}`);w=s.results?.[0]}
  const ids=[...new Set([...(w?.related_works||[]),...(w?.referenced_works||[])])].map(x=>x.split('/').pop()).slice(0,25);
  if(!ids.length)return fail();
  const j=await getJSON(`${OA}/works?filter=openalex:${ids.join('|')}&per-page=25&sort=cited_by_count:desc&${OAF}&${OAM}`);
  const list=(j.results||[]).map(fromOA).slice(0,15),el=$('#relRes');if(!el)return;if(!list.length)return fail();
  el.innerHTML=worksHtml(list,'rel');bindWorks(el,list,'rel')}catch(e){fail()}}

/* jadual sorotan literatur */
/* ambil senarai rujukan yang ditaip dalam dokumen */
function docRefLines(){const kids=[...ed.children];let start=-1;
 for(let i=kids.length-1;i>=0;i--){const t=kids[i].textContent.replace(/^[\d.\s]+/,'').trim().toLowerCase();if(/^(references?|rujukan|senarai rujukan|bibliografi|bibliography|works cited|karya yang dipetik)$/.test(t)&&(/^H[1-3]$/.test(kids[i].tagName)||t.length<25)){start=i;break}}
 if(start<0)return[];const out=[];for(let i=start+1;i<kids.length;i++){const n=kids[i];if(/^H[1-3]$/.test(n.tagName))break;(n.matches('ul,ol')?[...n.querySelectorAll('li')]:[n]).forEach(x=>{const t=x.textContent.replace(/\s+/g,' ').trim();if(t.length>15)out.push(t)})}return out}
/* ", 49(2), 12–20" atau ", 49, Article 100737": jilid, isu, halaman / nombor artikel */
const VIP=String.raw`,\s*(\d+)\s*(?:\(([^)]+)\))?\s*(?:,\s*((?:(?:Article|Artikel|Art\.)(?:\s*(?:no|number|nombor)\.?)?\s*)?\w+(?:\s*[–-]\s*\w+)?))?\s*`;
const pgFix=p=>(p||'').replace(/\s*-\s*/,'–').replace(/^(article|artikel|art\.)(\s*(no|number|nombor)\.?)?\s*/i,'Article ');
/* rujukan lama yang tersalah dibaca sebagai buku/web kerana ada "Article 100737" */
function fixRefs(d){(d.refs||[]).forEach(r=>{if(r.type==='jurnal'||r.vol||!/,\s*\d+\s*(\([^)]+\))?,\s*(Article|Artikel|Art\.)\s*\S+\s*$/i.test(r.source||''))return;const m=r.source.match(new RegExp('^(.+?)'+VIP+'$','i'));if(m)Object.assign(r,{type:'jurnal',source:m[1].trim(),vol:m[2],iss:m[3]||'',pages:pgFix(m[4])})})}
function parseRefLine(l){const doi=(l.match(/10\.\d{4,9}\/[^\s"<>]+/)||[''])[0].replace(/[.)]+$/,''),url=doi?'':(l.match(/https?:\/\/\S+/)||[''])[0].replace(/[.)]+$/,'');
 const m=l.match(/^(.+?)\s*\((\d{4}[a-z]?|n\.d\.|t\.t\.)[^)]*\)\.?\s*(.+)$/i);if(!m)return null;
 let au=m[1].replace(/,?\s*&\s*/g,', ').trim().replace(/[.,]$/,'');const parts=au.split(/,\s*/);const names=[];for(let i=0;i<parts.length;i+=2)names.push(parts[i]+(parts[i+1]?', '+parts[i+1]:''));
 let rest=m[3].replace(/https?:\/\/\S+/g,'').replace(/\bdoi:\s*\S+/i,'').trim().replace(/\.\s*$/,'');let title=rest,source='',vol='',iss='',pages='';
 const adv=/[.,]\s*Advance online publication$/i.test(rest);if(adv)rest=rest.replace(/[.,]\s*Advance online publication$/i,'');
 const jm=rest.match(new RegExp('^(.*[.?!][”"’]?)\\s+([^.?!]+?)'+VIP+'$','i'));
 if(jm){title=jm[1].replace(/\.$/,'').trim();source=jm[2].trim();vol=jm[3];iss=jm[4]||'';pages=pgFix(jm[5])}
 else{const k=rest.lastIndexOf('. ');if(k>0){title=rest.slice(0,k).trim();source=rest.slice(k+2).trim()}}
 return{type:vol||adv?'jurnal':/https?:/.test(l)&&!vol?'web':'buku',authors:names.join('; '),year:/^\d/.test(m[2])?m[2]:'',title,source:source.replace(/\.$/,'').trim(),vol,iss,pages,doi:doi||url}}
async function importFromDoc(){const lines=docRefLines();if(!lines.length){toast(T('Tiada bahagian References / Rujukan ditemui dalam dokumen.'));return 0}
 let n=0;const seen=new Set(doc.refs.map(r=>(r.title||'').toLowerCase()));
 for(const l of lines){let r=parseRefLine(l);if(!r)continue;if(seen.has(r.title.toLowerCase()))continue;seen.add(r.title.toLowerCase());doc.refs.push({...r,id:'r'+uid()});n++}
 if(n)changed();toast(n?T('{n} rujukan diambil dari dokumen anda. Semak setiap satu dalam tab Rujukan.',{n}):T('Senarai rujukan dalam dokumen tidak dapat dibaca. Guna Import rujukan atau tambah sendiri.'));return n}
function litMatrix(){if(!doc.refs.length){const has=docRefLines().length;
  modal(`<h3>${T('Belum ada rujukan dalam senarai')}</h3><p class="pnote">${T('Jadual sorotan literatur diisi dari senarai Rujukan dalam app. Pilih satu cara:')}</p><div class="hub" style="grid-template-columns:1fr">
   ${has?`<button class="hubi" id="mxDoc"><span class="hic">📋</span><span><b>${T('Ambil dari senarai References dalam dokumen saya')}</b><small>${T('{n} rujukan dijumpai dalam dokumen',{n:has})}</small></span></button>`:''}
   <button class="hubi" id="mxEmpty"><span class="hic">📊</span><span><b>${T('Masukkan jadual kosong')}</b><small>${T('5 baris kosong untuk diisi sendiri')}</small></span></button>
   <button class="hubi" id="mxSearch"><span class="hic">🔎</span><span><b>${T('Cari rujukan dahulu')}</b><small>${T('Cari jurnal, tambah, kemudian buat jadual')}</small></span></button></div>
   <button class="sbtn" id="mxX" style="margin-top:10px">${T('Tutup')}</button>`,b=>{
   b.querySelector('#mxX').onclick=closeModal;b.querySelector('#mxSearch').onclick=()=>{closeModal();openTool('search')};
   b.querySelector('#mxEmpty').onclick=()=>{closeModal();litMatrix.empty=true;litMatrix()};
   const d=b.querySelector('#mxDoc');if(d)d.onclick=async()=>{closeModal();if(await importFromDoc())litMatrix()}});
  if(!litMatrix.empty)return}
 const en=lang==='en',Hd=en?['No.','Author (Year)','Title','Objective','Methodology','Findings']:['Bil.','Pengarang (Tahun)','Tajuk','Objektif','Metodologi','Dapatan'];
 const t=document.createElement('table');
 t.innerHTML=`<tr>${Hd.map(h=>`<th>${h}</th>`).join('')}</tr>`+(litMatrix.empty?[1,2,3,4,5].map(i=>`<tr><td>${i}</td><td><br></td><td><br></td><td><br></td><td><br></td><td><br></td></tr>`).join(''):doc.refs.map((r,i)=>`<tr><td>${i+1}</td><td><span class="cite" contenteditable="false" data-ids="${esc(r.id)}"></span></td><td>${esc(r.title||'')}</td><td><br></td><td><br></td><td><br></td></tr>`).join(''));litMatrix.empty=false;
 restore();const sel=getSelection();let top=sel.rangeCount&&ed.contains(sel.anchorNode)?sel.anchorNode:null;while(top&&top.parentNode!==ed)top=top.parentNode;
 if(top)top.after(t);else ed.appendChild(t);const cap=document.createElement('p');cap.className='cap';cap.dataset.k=T('Jadual');cap.innerHTML=`<span class="capn" contenteditable="false">${esc(T('Jadual'))}:</span> ${esc(T('Sorotan literatur'))}`;t.after(cap);changed();closeDrawers();
 toast(T('Jadual dimasukkan. Isi Objektif, Metodologi dan Dapatan, atau guna tab Jurnal → "Untuk jadual sorotan literatur".'))}
$('#matBtn').onmousedown=e=>e.preventDefault();$('#matBtn').onclick=()=>litMatrix();$('#docRefBtn').onclick=()=>importFromDoc();

/* import rujukan */
function nameFix(a){a=a.replace(/[{}]/g,'').trim();if(!a)return'';if(a.includes(','))return a;const p=a.split(/\s+/);const l=p.pop();return l+(p.length?', '+p.join(' '):'')}
function parseBib(t){const out=[];const re=/@(\w+)\s*\{/g;let m;
 while(m=re.exec(t)){let i=re.lastIndex,d=1;while(i<t.length&&d>0){if(t[i]==='{')d++;else if(t[i]==='}')d--;i++}
  const body=t.slice(re.lastIndex,i-1).replace(/^[^,]*,/,'');re.lastIndex=i;const ty=m[1].toLowerCase(),f={};
  const fr=/(\w+)\s*=\s*(\{((?:[^{}]|\{[^{}]*\})*)\}|"([^"]*)"|(\d+))/g;let g;while(g=fr.exec(body))f[g[1].toLowerCase()]=(g[3]??g[4]??g[5]??'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim();
  if(!f.title)continue;out.push({type:ty==='book'||ty==='inbook'||ty==='incollection'?'buku':ty==='misc'||ty==='online'||ty==='webpage'?'web':'jurnal',authors:(f.author||'').split(/\s+and\s+/i).map(nameFix).filter(Boolean).join('; '),year:(f.year||'').slice(0,4),title:f.title,source:f.journal||f.booktitle||f.publisher||f.howpublished||'',vol:f.volume||'',iss:f.number||'',pages:(f.pages||'').replace(/-+/,'–'),doi:f.doi||f.url||''})}
 return out}
function parseRis(t){const out=[];let cur=null;t.split(/\r?\n/).forEach(l=>{const m=l.match(/^([A-Z][A-Z0-9])\s{1,2}-\s?(.*)$/);if(!m)return;const [,k,v]=m;
 if(k==='TY'){cur={ty:v.trim(),au:[],t:'',src:'',y:'',vol:'',iss:'',sp:'',ep:'',doi:'',pb:''};return}if(!cur)return;
 if(k==='ER'){if(cur.t)out.push({type:/BOOK|CHAP/.test(cur.ty)?'buku':/ELEC|WEB/.test(cur.ty)?'web':'jurnal',authors:cur.au.map(nameFix).join('; '),year:cur.y,title:cur.t,source:cur.src||cur.pb,vol:cur.vol,iss:cur.iss,pages:cur.sp?(cur.sp+(cur.ep?'–'+cur.ep:'')):'',doi:cur.doi});cur=null;return}
 if(k==='AU'||k==='A1')cur.au.push(v.trim());else if(k==='TI'||k==='T1')cur.t=cur.t||v.trim();else if(['JO','JF','T2','JA','BT'].includes(k))cur.src=cur.src||v.trim();else if(k==='PY'||k==='Y1'||k==='DA')cur.y=cur.y||(v.match(/\d{4}/)||[''])[0];else if(k==='VL')cur.vol=v.trim();else if(k==='IS')cur.iss=v.trim();else if(k==='SP')cur.sp=v.trim();else if(k==='EP')cur.ep=v.trim();else if(k==='DO')cur.doi=v.trim();else if(k==='UR'&&!cur.doi)cur.doi=v.trim();else if(k==='PB')cur.pb=v.trim()});return out}
async function byDOI(d){try{return fromOA(await getJSON(`${OA}/works/doi:${encodeURIComponent(d)}?${OAF}&${OAM}`))}catch(e){const j=await getJSON('https://api.crossref.org/works/'+encodeURIComponent(d));return fromCrossref(j.message)}}
async function byISBN(i){const j=await getJSON('https://openlibrary.org/search.json?limit=1&fields=title,author_name,first_publish_year,publisher&isbn='+i);const d=j.docs?.[0];if(!d)throw 0;return{type:'buku',authors:(d.author_name||[]).slice(0,4).map(nameFix).join('; '),year:String(d.first_publish_year||''),title:d.title||'',source:(d.publisher||[])[0]||'',vol:'',iss:'',pages:'',doi:''}}
async function runImport(text){const msg=$('#impMsg');let items=[],fails=0;
 if(/@\w+\s*\{/.test(text)||/^TY\s{1,2}-/m.test(text))items=[...parseBib(text),...parseRis(text)];
 else{const lines=text.split(/[\n,;]+/).map(s=>s.trim()).filter(Boolean);let n=0;
  for(const l of lines){n++;msg.textContent=T('Mengimport {i} / {n}…',{i:n,n:lines.length});const doi=(l.match(/10\.\d{4,9}\/[^\s"<>]+/)||[])[0],isbn=l.replace(/[^0-9Xx]/g,'');
   try{if(doi)items.push(await byDOI(doi.replace(/[.)]+$/,'')));else if(isbn.length===10||isbn.length===13)items.push(await byISBN(isbn));else fails++}catch(e){fails++}}}
 items.forEach(r=>{const x={...r,id:'r'+uid()};delete x.cited;delete x.oa;doc.refs.push(x)});if(items.length)changed();
 msg.textContent=T('{n} rujukan diimport.',{n:items.length})+(fails?' '+T('{n} tidak dapat dikenal pasti.',{n:fails}):'');if(items.length)toast(T('{n} rujukan diimport.',{n:items.length}))}
$('#impBtn').onclick=()=>modal(`<h3>${T('Import rujukan')}</h3><p class="pnote">${T('Tampal senarai DOI (satu setiap baris), ISBN buku, atau kandungan fail BibTeX / RIS dari Mendeley, Zotero atau Google Scholar.')}</p>
 <textarea id="impT" class="inp" rows="7" placeholder="10.1111/j.1467-9280.2006.01693.x&#10;9780123456789"></textarea>
 <label class="apick" for="impF" style="margin-top:8px">${T('📎 Atau pilih fail .bib / .ris')}</label><input type="file" id="impF" accept=".bib,.ris,.txt,text/plain" hidden>
 <div class="row" style="margin-top:10px"><button class="sbtn pri" id="impGo">${T('Import')}</button><button class="sbtn" id="impX">${T('Tutup')}</button></div><p class="pnote" id="impMsg"></p>`,b=>{
 b.querySelector('#impX').onclick=closeModal;b.querySelector('#impF').onchange=async e=>{const f=e.target.files[0];if(f){b.querySelector('#impT').value=await f.text()}};
 b.querySelector('#impGo').onclick=async()=>{const t=b.querySelector('#impT').value.trim();if(!t)return;b.querySelector('#impGo').disabled=true;await runImport(t);b.querySelector('#impGo').disabled=false}});

/* tab Jurnal: muat PDF, ringkas, persamaan */
function openJournal(text,title){$('#jText').value=text;$('#jInfo').textContent=title?T('Dimuatkan: {t}',{t:title.slice(0,80)}):'';showTab('jur');$('#panel').classList.add('open');$('#dbg').classList.add('open');navOn('bnTools')}
async function pdfText(file){const base=new URL('js/vendor/pdfjs-5.7.284/',location.href).href;const pdfjs=await import(base+'pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';
 const pdf=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise,n=Math.min(pdf.numPages,60),out=[];
 for(let i=1;i<=n;i++){const tc=await (await pdf.getPage(i)).getTextContent();out.push(tc.items.map(it=>it.str+(it.hasEOL?'\n':' ')).join(''))}
 return{text:out.join('\n\n').replace(/[ \t]+/g,' ').replace(/-\n(\p{Ll})/gu,'$1').replace(/\n{3,}/g,'\n\n').trim(),pages:pdf.numPages}}
$('#jFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>30*1024*1024){toast(T('Fail terlalu besar. Maksimum 30 MB.'));return}
 $('#jInfo').textContent=T('Membaca fail…');
 try{let t,p='';if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){const r=await pdfText(f);t=r.text;p=r.pages}else t=await f.text();
  if(words(t).length<30){$('#jInfo').textContent=T('Teks tidak dapat dibaca. PDF ini mungkin imej imbasan. Cuba tampal abstrak secara manual.');return}
  $('#jText').value=t;$('#jInfo').textContent=T('Dimuatkan: {t}',{t:f.name})+(p?' · '+T('{n} halaman',{n:p}):'')+' · '+T('{n} perkataan',{n:words(t).length});$('#jPick').textContent='✓ '+f.name}
 catch(err){console.error(err);$('#jInfo').textContent=T('PDF tidak dapat dibaca. Cuba tampal teks secara manual.')}};
function jBuild(){let t=$('#jText').value.trim();if(!t)return'';const md=$('#jMode').value,en=$('#jLang').value==='en';let cut='';if(t.length>30000){t=t.slice(0,30000);cut=en?'\n[Text truncated]':'\n[Teks dipotong]'}
 const ask=en?{ringkas:'Summarise this journal article with these headings: Objective, Methodology (design, sample, instruments, analysis), Main findings, Limitations, and Relevance for a student assignment.',matriks:'Give one short sentence each for: Author (Year), Objective, Methodology, Findings, so I can put it in a literature review matrix table.',poin:'List the 5 to 8 most important points that a student could paraphrase and cite in an assignment, each with the page or section if available.',mudah:'Explain what this article is about in simple language, as if to a first-year university student, in about 150 words.'}[md]
  :{ringkas:'Ringkaskan artikel jurnal ini dengan tajuk berikut: Objektif, Metodologi (reka bentuk, sampel, instrumen, analisis), Dapatan utama, Batasan, dan Kaitan untuk assignment pelajar.',matriks:'Beri satu ayat ringkas bagi setiap satu: Pengarang (Tahun), Objektif, Metodologi, Dapatan, supaya saya boleh masukkan ke dalam jadual sorotan literatur.',poin:'Senaraikan 5 hingga 8 poin paling penting yang boleh diparafrasa dan dipetik oleh pelajar dalam assignment, beserta halaman atau bahagian jika ada.',mudah:'Terangkan apa isi artikel ini dengan bahasa yang mudah, seperti kepada pelajar tahun satu universiti, dalam lebih kurang 150 patah perkataan.'}[md];
 return `${ask} ${en?'Use only information in the text below. Do not invent facts, figures or references.':'Guna maklumat dalam teks di bawah sahaja. Jangan reka fakta, angka atau rujukan.'} ${en?'Answer in English.':'Jawab dalam Bahasa Melayu.'}\n\n${en?'Article text':'Teks artikel'}:\n${t}${cut}`}
$$('.aibtn2').forEach(a=>{a.addEventListener('pointerdown',()=>{const v=jBuild(),[base,q]=AIURL[a.dataset.ai]||['#',''];a.href=v&&q&&v.length<3500?q+encodeURIComponent(v):base});
 a.addEventListener('click',e=>{const v=jBuild();if(!v){e.preventDefault();toast(T('Muat naik atau tampal teks jurnal dahulu'));return}const [base,q]=AIURL[a.dataset.ai]||['#',''];a.href=q&&v.length<3500?q+encodeURIComponent(v):base;
  try{navigator.clipboard.writeText(v).then(()=>toast(T('Arahan disalin. Tampal (Ctrl+V) di laman AI jika kotak kosong, kemudian hantar.')),()=>{})}catch(x){}})});
$('#jCopy').onclick=async()=>{const v=jBuild();if(!v){toast(T('Muat naik atau tampal teks jurnal dahulu'));return}try{await navigator.clipboard.writeText(v);toast(T('Arahan disalin.'))}catch(e){toast(T('Pilih dan salin arahan secara manual'))}};
function findRange(p,s){for(const t of textNodes(p)){const i=t.data.indexOf(s);if(i>=0){const r=document.createRange();r.setStart(t,i);r.setEnd(t,i+s.length);return r}}return null}
$('#jSim').onclick=()=>{const src=$('#jText').value;if(words(src).length<30){toast(T('Muat naik atau tampal teks jurnal dahulu'));return}
 const sw=words(src).map(w=>w.toLowerCase()),grams=new Set();for(let i=0;i+5<=sw.length;i++)grams.add(sw.slice(i,i+5).join(' '));
 const res=[];let total=0;paras().concat([...ed.querySelectorAll('td')]).forEach(p=>p.textContent.split(/(?<=[.!?])\s+/).forEach(s=>{const w=words(s).map(x=>x.toLowerCase());if(w.length<8)return;total++;let hit=0,tot=0;for(let i=0;i+5<=w.length;i++){tot++;if(grams.has(w.slice(i,i+5).join(' ')))hit++}const pct=tot?Math.round(hit/tot*100):0;if(pct>=25)res.push({p,s:s.trim(),pct})}));
 res.sort((a,b)=>b.pct-a.pct);const el=$('#jSimRes');
 el.innerHTML=`<div class="kv"><div><b>${res.length} / ${total}</b><span>${T('ayat terlalu sama')}</span></div><div><b>${total?Math.round(res.length/total*100):0}%</b><span>${T('bahagian dokumen')}</span></div></div>`+
  (res.length?res.slice(0,30).map((x,i)=>`<div class="item"><span class="tag">${T('{n}% sama',{n:x.pct})}</span><q>${esc(x.s.slice(0,180))}${x.s.length>180?'…':''}</q><div class="row"><button class="sbtn sm" data-sg2="${i}">${T('Lihat')}</button><button class="sbtn sm pri" data-sr2="${i}">${T('Tulis semula')}</button></div></div>`).join(''):`<p class="pnote">${T('Tiada ayat yang terlalu sama. Bagus!')}</p>`);
 el.querySelectorAll('[data-sg2]').forEach(b=>b.onclick=()=>{res[b.dataset.sg2].p.scrollIntoView({behavior:'smooth',block:'center'});closeDrawers()});
 el.querySelectorAll('[data-sr2]').forEach(b=>b.onclick=()=>{const x=res[b.dataset.sr2];rpRange=findRange(x.p,x.s);$('#rpIn').value=x.s;$('#rpTone').value='parafrasa';buildPrompt();showTab('reph');if(!rpRange)toast(T('Pilih ayat itu dalam dokumen dan tekan Guna teks dipilih sebelum Ganti.'))})};

/* tatabahasa English (LanguageTool) */
function exactRange(p,a,at){const t=p.textContent;if(at==null||t.substr(at,a.length)!==a){const L=c=>!!c&&/[\p{L}\p{N}]/u.test(c),ok=[];for(let i=t.indexOf(a);i>=0;i=t.indexOf(a,i+1))if(!(L(a[0])&&L(t[i-1]))&&!(L(a[a.length-1])&&L(t[i+a.length])))ok.push(i);if(ok.length!==1)return null;at=ok[0]}
 const r=document.createRange(),w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n,pos=0,on=false;while(n=w.nextNode()){const e=pos+n.data.length;if(e>at&&pos<at+a.length){if(n.parentElement.closest('.cite,.toc,.capn'))return null;if(!on){r.setStart(n,at-pos);on=true}if(e>=at+a.length){r.setEnd(n,at+a.length-pos);return r}}pos=e}return null}
/* at = kedudukan kesilapan dalam perenggan; tanpa padanan yang pasti, jangan ubah apa-apa */
function applyExact(p,a,r,at){const g=ed.contains(p)?exactRange(p,a,at):null;if(!g)return false;g.deleteContents();g.insertNode(document.createTextNode(r));p.normalize();return true}
$('#gBtn').onclick=async()=>{const ps=[...ed.querySelectorAll('h2,h3,p,li,td')].filter(p=>!p.closest('.toc')&&!p.querySelector('p,li')&&p.textContent.trim());
 let text='',map=[];for(const p of ps){const t=p.textContent;if(text.length+t.length>18000)break;map.push({p,start:text.length,end:text.length+t.length});text+=t+'\n\n'}
 if(!text.trim()){toast(T('Tiada teks untuk disemak'));return}
 const ms=(text.match(/(?<![\p{L}])(yang|dan|dengan|untuk|dalam|adalah|ini|itu|kepada|pelajar)(?![\p{L}])/giu)||[]).length,ws=words(text).length;
 const el=$('#gList');el.innerHTML=`<p class="pnote">${T('Menyemak…')}</p>`;$('#gBtn').disabled=true;
 try{const r=await fetch('https://api.languagetool.org/v2/check',{method:'POST',body:new URLSearchParams({text,language:'en-GB'})});if(!r.ok)throw new Error(r.status);const j=await r.json();
  const items=(j.matches||[]).slice(0,60).map(m=>{const e=map.find(x=>m.offset>=x.start&&m.offset<x.end);if(!e)return null;const err=text.substr(m.offset,m.length),rep=m.replacements?.[0]?.value;return{p:e.p,err,rep,at:m.offset-e.start,msg:m.message,ctx:m.context?.text||err}}).filter(Boolean);
  el.innerHTML=(ms/ws>0.06?`<p class="pnote">⚠️ ${T('Dokumen ini nampak dalam Bahasa Melayu. Semakan ini hanya tepat untuk English.')}</p>`:'')+(items.length?items.map((x,i)=>`<div class="item"><span class="tag">${T('Tatabahasa')}</span><q>${esc(x.ctx)}</q><div>${esc(x.msg)}${x.rep?` → <b>${esc(x.rep)}</b>`:''}</div><div class="row" style="margin-top:6px"><button class="sbtn sm" data-gl="${i}">${T('Lihat')}</button>${x.rep?`<button class="sbtn sm pri" data-gf="${i}">${T('Betulkan')}</button>`:''}</div></div>`).join(''):`<p class="pnote">${T('Tiada kesalahan tatabahasa ditemui. Bagus!')}</p>`);
  el.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>{items[b.dataset.gl].p.scrollIntoView({behavior:'smooth',block:'center'});closeDrawers()});
  el.querySelectorAll('[data-gf]').forEach(b=>b.onclick=()=>{const x=items[b.dataset.gf];if(applyExact(x.p,x.err,x.rep,x.at)){shiftAt(items,x);b.closest('.item').remove();changed();toast(T('Dibetulkan'))}else toast(T('Teks itu sudah berubah. Semak semula.'))})}
 catch(err){el.innerHTML=`<p class="pnote">${T('Semakan tatabahasa tidak dapat dihubungi. Cuba lagi sebentar.')}</p>`}
 $('#gBtn').disabled=false};

/* ---------- bahagian dokumen (untuk Insight, Kuliah, Slide) ---------- */
function docSections(){const out=[];let cur={h:'',lvl:1,items:[]};const push=()=>{if(cur.h||cur.items.length)out.push(cur)};
 for(const n of ed.children){if(n.matches('.toc,.cap'))continue;const tx=n.textContent.replace(/\s+/g,' ').trim();
  if(n.tagName==='H1'||n.classList.contains('sub'))continue;
  if(/^H[23]$/.test(n.tagName)){push();cur={h:tx,lvl:n.tagName==='H2'?2:3,el:n,items:[]};continue}
  if(n.tagName==='UL'||n.tagName==='OL'){[...n.querySelectorAll('li')].forEach(li=>{const t=li.textContent.replace(/\s+/g,' ').trim();if(t)cur.items.push({k:'li',t})});continue}
  if(n.tagName==='TABLE'){cur.items.push({k:'table',rows:[...n.rows].map(r=>[...r.cells].map(c=>c.textContent.replace(/\s+/g,' ').trim()))});continue}
  const img=n.tagName==='IMG'?n:n.querySelector?.('img');if(img){cur.items.push({k:'img',src:img.src,w:img.naturalWidth||800,h:img.naturalHeight||600});if(!tx)continue}
  if(tx)cur.items.push({k:'p',t:tx})}
 push();return out}
const docTitle=()=>ed.querySelector('h1')?.textContent.trim()||doc.title||'AssignMate';
const secText=s=>s.items.map(i=>i.k==='table'?i.rows.map(r=>r.join(' | ')).join('\n'):i.k==='img'?'':(i.k==='li'?'• ':'')+i.t).filter(Boolean).join('\n');
const wc=s=>words(secText(s)).length;
function caretSection(){const secs=docSections();let node=savedRange&&ed.contains(savedRange.startContainer)?savedRange.startContainer:null;while(node&&node.parentNode!==ed)node=node.parentNode;
 let h=null;for(let n=node;n;n=n.previousElementSibling)if(/^H[23]$/.test(n.tagName)){h=n;break}
 return secs.find(s=>s.el&&s.el===h)||secs[secs.length-1]||null}
function clip(t,n){return t.length>n?t.slice(0,n)+'\n[…]':t}
function wireAI(cls,build,empty){$$('.'+cls).forEach(a=>{const set=()=>{const v=build(),[base,q]=AIURL[a.dataset.ai]||['#',''];a.href=v&&q&&v.length<3500?q+encodeURIComponent(v):base;return v};
 a.addEventListener('pointerdown',set);a.addEventListener('click',e=>{const v=set();if(!v){e.preventDefault();toast(T(empty));return}
  try{navigator.clipboard.writeText(v).then(()=>toast(T('Arahan disalin. Tampal (Ctrl+V) di laman AI jika kotak kosong, kemudian hantar.')),()=>{})}catch(x){}})})}
function wireCopy(id,build,empty){$(id).onclick=async()=>{const v=build();if(!v){toast(T(empty));return}try{await navigator.clipboard.writeText(v);toast(T('Arahan disalin.'))}catch(e){toast(T('Pilih dan salin arahan secara manual'))}}}

/* ---------- Insight ---------- */
const REFSEC=/^(\d+(\.\d+)*\s*)?(rujukan|references?|bibliogra|karya yang dipetik|works cited|lampiran|appendi)/i;
function ideaSec(){const secs=docSections().filter(x=>x.h),v=$('#idSec').value;return secs[+v]||null}
function ideaRefresh(){const s0=caretSection(),secs=docSections().filter(x=>x.h);
 {const cur=$('#idSec').value,curH=secs[+cur]?.h;let def=$('#idSec').dataset.user===doc.id&&curH?secs.findIndex(x=>x.h===curH):-1;if(def<0)def=secs.findIndex(x=>s0&&x.el===s0.el&&!REFSEC.test(x.h));if(def<0&&curH)def=secs.findIndex(x=>x.h===curH);if(def<0){const nr=secs.map((x,i)=>[x,i]).filter(([x])=>!REFSEC.test(x.h));def=nr.length?nr[nr.length-1][1]:0}
  $('#idSec').innerHTML=secs.length?secs.map((x,i)=>`<option value="${i}">${x.lvl===3?'\u00a0\u00a0\u00a0↳ ':''}${esc(x.h.slice(0,60))} (${wc(x)} ${T('perkataan')})</option>`).join(''):`<option value="">${T('Tiada tajuk dalam dokumen')}</option>`;if(secs.length)$('#idSec').value=String(def)}
 if($('#idMode').value==='gaps'){const sl=$('#idSec');sl.insertAdjacentHTML('afterbegin',`<option value="all">${T('Seluruh dokumen')}</option>`);sl.value='all';sl.disabled=true}
 const s=ideaSec();
 $('#idBrief').value=doc.brief||'';
 $('#idPos').innerHTML=s?`${T('Anda sedang di bahagian:')} <b>${esc(s.h||T('(tiada tajuk)'))}</b> · ${T('{n} perkataan',{n:wc(s)})}`:T('Tekan di dalam dokumen dahulu.');
 const tot=secs.map((x,i)=>{if(x.lvl!==2)return wc(x);let n=wc(x);for(let j=i+1;j<secs.length&&secs[j].lvl===3;j++)n+=wc(secs[j]);return n});
 const anyW=secs.some(x=>x.el?.dataset.w);
 $('#idStat').innerHTML=secs.length?(anyW?`<p class="pnote">${T('Sasaran ialah panduan umum. Ikut syarat pensyarah atau universiti anda.')}</p>`:'')+secs.map((x,i)=>{const n=tot[i],w=(x.el?.dataset.w||'').split('-').map(Number);let tag='',tgt='';
  if(w.length===2&&w[1]){tgt=` / ${w[0]}–${w[1]}`;tag=n<w[0]?`<span class="tag warn">${T('pendek')}</span>`:n>w[1]?`<span class="tag warn">${T('panjang')}</span>`:`<span class="tag ok">✓</span>`}
  else if(x.lvl!==2||!secs[i+1]||secs[i+1].lvl!==3)tag=n<60?`<span class="tag warn">${T('pendek')}</span>`:'';
  return`<div class="istat${x.lvl===3?' sub3':''}"><span>${esc(x.h)}</span><span>${n}${tgt} ${tag}</span></div>`}).join(''):`<p class="pnote">${T('Tiada tajuk lagi. Guna Tajuk 1 / Tajuk 2 untuk setiap bahagian.')}</p>`}
$('#idBrief').addEventListener('input',()=>{doc.brief=$('#idBrief').value;changed()});
$('#idSec').onchange=()=>{$('#idSec').dataset.user=doc.id};
$$('#idChoice [data-im]').forEach(b=>b.onclick=()=>{$$('#idChoice [data-im]').forEach(x=>x.classList.toggle('on',x===b));$('#idMode').value=b.dataset.im;const g=b.dataset.im==='gaps',s=$('#idSec');s.querySelector('[value=all]')?.remove();if(g){s.dataset.prev=s.value;s.insertAdjacentHTML('afterbegin',`<option value="all">${T('Seluruh dokumen')}</option>`);s.value='all'}else if(s.dataset.prev!=null)s.value=s.dataset.prev;s.disabled=g});
function ideaPrompt(){const s=ideaSec()||caretSection(),secs=docSections(),en=$('#idLang').value==='en',md=$('#idMode').value;
 if(!secs.length||!words(docText()).length)return'';
 const outline=secs.filter(x=>x.h).map(x=>`${x.lvl===3?'   - ':'- '}${x.h} (${wc(x)} ${en?'words':'perkataan'})`).join('\n');
 const brief=(doc.brief||'').trim(),sec=s?.h||'';
 const task=en?{next:`Suggest what I should write next in the section "${sec}". Give 3 to 5 idea points as an outline (not full paragraphs), in a logical order, and for each point say what kind of evidence or source I should look for, with search keywords.`,points:`List the key points that the section "${sec}" should contain, as a short outline with one line of explanation each.`,questions:`List 5 to 8 questions that the section "${sec}" should answer, so I can check my writing is complete.`,gaps:`Check the overall structure of my document${brief?' against the assignment question':''}. Say which parts are missing, too short, in the wrong order or not answering the question, and what to add. Use bullet points.`}[md]
  :{next:`Cadangkan apa yang patut saya tulis seterusnya dalam bahagian "${sec}". Beri 3 hingga 5 poin idea dalam bentuk rangka (bukan perenggan penuh), dalam susunan yang logik, dan bagi setiap poin nyatakan jenis bukti atau sumber yang perlu saya cari, beserta kata kunci carian.`,points:`Senaraikan poin penting yang patut ada dalam bahagian "${sec}", dalam bentuk rangka ringkas dengan satu baris penerangan bagi setiap poin.`,questions:`Senaraikan 5 hingga 8 soalan yang patut dijawab oleh bahagian "${sec}", supaya saya boleh semak tulisan saya lengkap.`,gaps:`Semak struktur keseluruhan dokumen saya${brief?' berbanding soalan tugasan':''}. Nyatakan bahagian yang tiada, terlalu pendek, susunan yang salah atau tidak menjawab soalan, dan apa yang perlu ditambah. Guna poin.`}[md];
 const rule=en?'Do not write full paragraphs for me; I will write in my own words. Do not invent references or statistics; suggest search keywords instead. Answer in English.':'Jangan tulis perenggan penuh untuk saya; saya akan tulis dengan ayat sendiri. Jangan reka rujukan atau statistik; cadangkan kata kunci carian sahaja. Jawab dalam Bahasa Melayu.';
 const ctx=md==='gaps'?clip(secs.map(x=>(x.h?`## ${x.h}\n`:'')+secText(x)).join('\n\n'),6000):clip(s?secText(s):'',3000);
 return`${task} ${rule}\n\n${en?'Title':'Tajuk'}: ${docTitle()}\n${brief?`${en?'Assignment question / instructions':'Soalan tugasan / arahan pensyarah'}: ${clip(brief,800)}\n`:''}\n${en?'Outline':'Struktur'}:\n${outline||'-'}\n\n${md==='gaps'?(en?'Document':'Dokumen'):(en?'What I have written in this section':'Apa yang sudah saya tulis dalam bahagian ini')}:\n${ctx||'-'}`}
wireAI('aiIdea',ideaPrompt,'Tulis sedikit dalam dokumen dan tekan di bahagian yang anda sedang tulis');wireCopy('#idCopy',ideaPrompt,'Tulis sedikit dalam dokumen dan tekan di bahagian yang anda sedang tulis');

/* ---------- Mod Kuliah ---------- */
$('#kuSel').onmousedown=e=>e.preventDefault();
$('#kuSel').onclick=()=>{if(!savedRange||savedRange.collapsed){toast(T('Pilih teks dalam dokumen dahulu'));return}$('#kuIn').value=savedRange.toString()};
$('#kuSec').onmousedown=e=>e.preventDefault();
$('#kuSec').onclick=()=>{const s=caretSection();if(!s){toast(T('Tekan di dalam dokumen dahulu.'));return}$('#kuIn').value=(s.h?s.h+'\n':'')+secText(s)};
$('#kuAll').onclick=()=>{$('#kuIn').value=docSections().map(x=>(x.h?x.h+'\n':'')+secText(x)).join('\n\n')};
function kuPrompt(){let t=$('#kuIn').value.trim();if(!t)return'';const en=$('#kuLang').value==='en',lv=$('#kuLvl').value;t=clip(t,9000);
 const L=en?{sekolah:'a secondary school student',diploma:'a diploma or matriculation student',ijazah:'a first-year degree student'}[lv]:{sekolah:'pelajar sekolah menengah',diploma:'pelajar diploma atau matrikulasi',ijazah:'pelajar ijazah tahun satu'}[lv];
 const parts=en?['1. The main idea in 2 sentences','2. A step-by-step explanation in the simplest language, short sentences, no jargon (explain any term you must use)',$('#kuEx').checked&&'3. Two everyday-life examples or analogies','4. Key terms with their simple meaning','5. A 3-point summary to remember',$('#kuQz').checked&&'6. A 5-question multiple-choice quiz (A to D), with the answers and a one-line reason at the very end',$('#kuFc').checked&&'7. 8 flashcards in the form "Q: … / A: …" for revision',$('#kuPr').checked&&'8. 5 questions a lecturer might ask about this during a presentation, with short model answers']
  :['1. Idea utama dalam 2 ayat','2. Penerangan langkah demi langkah dalam bahasa paling mudah, ayat pendek, tanpa jargon (terangkan istilah jika perlu guna)',$('#kuEx').checked&&'3. Dua contoh atau analogi dari kehidupan harian','4. Istilah penting dengan maksud mudah','5. Ringkasan 3 poin untuk diingat',$('#kuQz').checked&&'6. Kuiz 5 soalan aneka pilihan (A hingga D), dengan jawapan dan sebab satu baris di bahagian paling akhir',$('#kuFc').checked&&'7. 8 kad imbas dalam bentuk "S: … / J: …" untuk ulang kaji',$('#kuPr').checked&&'8. 5 soalan yang mungkin ditanya pensyarah semasa pembentangan, dengan jawapan contoh yang ringkas'];
 return en?`You are a friendly, patient lecturer. Explain the text below to ${L} so they truly understand it. Use this structure:\n${parts.filter(Boolean).join('\n')}\nStay with the content of the text and do not add unrelated facts. If something in the text looks wrong or unclear, point it out politely. Answer in English.\n\nText:\n${t}`
  :`Anda seorang pensyarah yang mesra dan sabar. Terangkan teks di bawah kepada ${L} supaya mereka betul-betul faham. Guna struktur ini:\n${parts.filter(Boolean).join('\n')}\nKekal dengan isi teks dan jangan tambah fakta yang tiada kaitan. Jika ada bahagian teks yang nampak salah atau kurang jelas, nyatakan dengan sopan. Jawab dalam Bahasa Melayu.\n\nTeks:\n${t}`}
wireAI('aiKu',kuPrompt,'Masukkan teks untuk diterangkan dahulu');wireCopy('#kuCopy',kuPrompt,'Masukkan teks untuk diterangkan dahulu');

/* ---------- Slide ---------- */
let slAiSlides=null;
function shortPoint(t){t=t.replace(/\s+/g,' ').trim();const s=(t.match(/^.+?[.!?](?=\s|$)/)||[t])[0];const w=s.split(' ');return w.length>22?w.slice(0,20).join(' ').replace(/[,;:]$/,'')+'…':s}
function autoSlides(){const slides=[];
 for(const s of docSections()){const pts=[],notes=[];let first=true;const flush=(force)=>{if(pts.length||force){slides.push({t:(s.h||T('Pengenalan'))+(first?'':' '+T('(samb.)')),b:pts.splice(0),n:notes.join('\n')});first=false}};
  for(const it of s.items){if(it.k==='p'||it.k==='li'){pts.push(it.k==='li'?it.t:shortPoint(it.t));notes.push(it.t);if(pts.length>=6)flush()}
   else if(it.k==='table'&&it.rows.length){flush();slides.push({t:s.h||T('Jadual'),table:it.rows.slice(0,14)});first=false}
   else if(it.k==='img'){flush();slides.push({t:s.h||T('Rajah'),img:it});first=false}}
  flush(first&&s.h&&s.lvl===2&&!s.items.length)}
 return slides}
function parseAiSlides(txt){const out=[];let cur=null;txt.split(/\r?\n/).forEach(l=>{const raw=l.trim().replace(/\*\*/g,'');if(!raw)return;
 const m=raw.match(/^(?:#+\s*)?(?:slide|slaid)\s*\d*\s*[:.)\-–—]\s*(.+)$/i)||raw.match(/^#{1,3}\s+(.+)$/);
 if(m){cur={t:m[1].trim(),b:[],n:''};out.push(cur);return}if(!cur)return;
 const n=raw.match(/^(?:nota|notes?|speaker notes?|nota penyampai)\s*[:：]\s*(.*)$/i);if(n){cur.n=(cur.n?cur.n+' ':'')+n[1];cur.inN=true;return}
 const b=raw.match(/^(?:[-•*▪●]|\d+[.)])\s+(.+)$/);if(b&&!cur.inN){cur.b.push(b[1]);return}
 if(cur.inN)cur.n+=' '+raw;else cur.b.push(raw)});
 return out.filter(s=>s.t&&(s.b.length||s.n)).map(s=>({t:s.t,b:s.b.slice(0,8),n:s.n}))}
function slideList(){const base=slAiSlides||autoSlides(),list=[{title:true,t:docTitle(),b:[ed.querySelector('p.sub')?.textContent.trim()||'']},...base];
 if($('#slRefs').checked){const refs=[...$('#biblio').querySelectorAll('p')].map(p=>p.textContent.replace(/\s+/g,' ').trim()).filter(Boolean);for(let i=0;i<refs.length;i+=6)list.push({t:T('Rujukan')+(i?' '+T('(samb.)'):''),b:refs.slice(i,i+6),refs:true})}
 if($('#slEnd').checked)list.push({end:true,t:T('Terima kasih'),b:[T('Soalan?')]});return list}
const THEMES={blue:{n:'Biru',bg:'3346FF',fg:'FFFFFF',cbg:'FFFFFF',ct:'101436',tx:'2A2F55',ac:'FFCF3D'},dark:{n:'Gelap',bg:'101436',fg:'FFFFFF',cbg:'101436',ct:'FFFFFF',tx:'D9DCF2',ac:'FFCF3D'},light:{n:'Putih',bg:'FFFFFF',fg:'101436',cbg:'FFFFFF',ct:'101436',tx:'333333',ac:'3346FF'},green:{n:'Hijau',bg:'0F766E',fg:'FFFFFF',cbg:'F0FDF9',ct:'0F3D38',tx:'1F4F49',ac:'F59E0B'},pink:{n:'Merah jambu',bg:'BE185D',fg:'FFFFFF',cbg:'FFF5F9',ct:'4A0D2B',tx:'5B2140',ac:'FDE047'},purple:{n:'Ungu',bg:'5B21B6',fg:'FFFFFF',cbg:'FAF7FF',ct:'2E1065',tx:'3B2A63',ac:'34D399'},paper:{n:'Kertas klasik',bg:'F5EFE3',fg:'3B2F2F',cbg:'FBF8F1',ct:'3B2F2F',tx:'4A4040',ac:'B4532A',f:'Georgia'},mono:{n:'Hitam minimal',bg:'111111',fg:'FFFFFF',cbg:'FFFFFF',ct:'111111',tx:'333333',ac:'111111'}};
const lum=h=>{const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const onCol=h=>lum(h)>.35?'101436':'FFFFFF';
function curTheme(){const st=LS.get('am.slth',{k:'blue'});if(st.k!=='custom')return{...(THEMES[st.k]||THEMES.blue),k:st.k};
 const m=(st.main||'#3346ff').slice(1).toUpperCase(),a=(st.acc||'#ffcf3d').slice(1).toUpperCase(),dark=lum(m)<.35;return{k:'custom',n:'Sendiri',bg:m,fg:onCol(m),cbg:'FFFFFF',ct:dark?m:'111111',tx:'333333',ac:a,f:st.font||'Arial'}}
function thGrid(){const st=LS.get('am.slth',{k:'blue'});$('#thGrid').innerHTML=Object.entries(THEMES).map(([k,t])=>`<button type="button" class="thb${st.k===k?' on':''}" data-th="${k}" aria-pressed="${st.k===k}"><span class="thm" style="background:#${t.bg};color:#${t.fg};font-family:${t.f||'Arial'}"><i style="background:#${t.ac}"></i>Aa</span><span>${T(t.n)}</span></button>`).join('')+`<button type="button" class="thb${st.k==='custom'?' on':''}" data-th="custom" aria-pressed="${st.k==='custom'}"><span class="thm thcus">🎨</span><span>${T('Buat sendiri')}</span></button>`;
 $$('[data-th]').forEach(b=>b.onclick=()=>{const v=b.dataset.th,cur=LS.get('am.slth',{});LS.set('am.slth',{...cur,k:v});$('#thCustom').hidden=v!=='custom';thGrid();slidePreview()});
 $('#thCustom').hidden=st.k!=='custom';if(st.main)$('#thMain').value=st.main;if(st.acc)$('#thAcc').value=st.acc;if(st.font)$('#thFont').value=st.font}
['thMain','thAcc','thFont'].forEach(id=>$('#'+id).addEventListener('input',()=>{LS.set('am.slth',{k:'custom',main:$('#thMain').value,acc:$('#thAcc').value,font:$('#thFont').value});slidePreview()}));
function logoUI(){const L=LS.get('am.sllogo',null);$('#slLogoX').hidden=!L;$('#slLogoPick').textContent=L?'🖼️ '+T('Tukar logo'):'🖼️ '+T('Tambah logo (pilihan)')}
$('#slLogo').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const im=new Image();im.onload=()=>{const r=Math.min(1,400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);LS.set('am.sllogo',{src:c.toDataURL('image/png'),w:c.width,h:c.height});URL.revokeObjectURL(im.src);logoUI();slidePreview()};im.onerror=()=>toast(T('Gambar tidak dapat dibaca.'));im.src=URL.createObjectURL(f)};
$('#slLogoX').onclick=()=>{LS.set('am.sllogo',null);logoUI();slidePreview()};
function thumb(s,th,i,logo){const big=s.title||s.end,F=th.f||'Arial',lg=logo?`<img class="tlogo${big?' big':''}" src="${logo.src}" alt="">`:'';
 if(big)return`<div class="sth" style="background:#${th.bg};color:#${th.fg};font-family:${F}"><span class="snum">${i+1}</span><i class="sbar" style="background:#${th.ac}"></i><b>${esc(s.t)}</b>${s.b?.[0]?`<small>${esc(s.b[0])}</small>`:''}${lg}</div>`;
 const body=s.table?`<div class="sph">${T('Jadual')} · ${s.table.length} ${T('baris')}</div>`:s.img?`<div class="sph">${T('Gambar')}</div>`:`<ul>${(s.b||[]).filter(Boolean).slice(0,4).map(x=>`<li>${esc(x.length>70?x.slice(0,70)+'…':x)}</li>`).join('')}</ul>`;
 return`<div class="sth c" style="background:#${th.cbg};color:#${th.tx};font-family:${F}"><span class="snum">${i+1}</span><i class="sside" style="background:#${th.ac}"></i><b style="color:#${th.ct}">${esc(s.t)}</b>${body}${lg}</div>`}
function slidePreview(){const l=slideList(),th=curTheme(),logo=LS.get('am.sllogo',null),secs=docSections().filter(x=>x.h).length;
 $('#slAiOn').hidden=!slAiSlides;
 $('#slInfo').textContent=slAiSlides?T('{n} slide daripada jawapan AI.',{n:l.length}):T('Assignment anda jadi {n} slide: slide tajuk, satu untuk setiap tajuk ({h} tajuk), jadual atau gambar, rujukan dan penutup.',{n:l.length,h:secs});
 $('#slList').innerHTML=l.map((s,i)=>thumb(s,th,i,logo)).join('')}
['slRefs','slEnd','slNotes'].forEach(id=>$('#'+id).addEventListener('change',slidePreview));
thGrid();logoUI();
async function makePptx(){await loadScript('js/vendor/pptxgenjs-4.0.1/pptxgen.bundle.js');const th=curTheme(),notes=$('#slNotes').checked,logo=LS.get('am.sllogo',null),hdr=onCol(th.ac);
 const P=new PptxGenJS();P.layout='LAYOUT_WIDE';P.title=docTitle();const F=th.f||'Arial';
 const addLogo=(sl,big)=>{if(!logo)return;const H=big?1.0:0.5,W=H*logo.w/logo.h;try{sl.addImage({data:logo.src,x:13.33-W-(big?0.6:0.3),y:big?0.5:7.5-H-0.25,w:W,h:H})}catch(e){}};
 const SC=doc.script?.slides||{};let si=0;
 for(const s0 of slideList()){si++;const s=SC[si]?{...s0,n:SC[si]}:s0;const sl=P.addSlide();if((s.title||s.end)&&notes&&SC[si])sl.addNotes(SC[si]);
  if(s.title||s.end){sl.background={color:th.bg};sl.addShape(P.ShapeType.rect,{x:0.8,y:s.end?3.1:2.3,w:1.2,h:0.12,fill:{color:th.ac},line:{color:th.ac}});
   sl.addText(s.t,{x:0.8,y:s.end?1.6:2.6,w:11.7,h:s.end?1.3:1.9,fontFace:F,fontSize:s.end?44:38,bold:true,color:th.fg,valign:s.end?'bottom':'top',fit:'shrink'});
   if(s.b?.[0])sl.addText(s.b[0],{x:0.8,y:s.end?3.4:4.6,w:11.7,h:0.8,fontFace:F,fontSize:20,color:th.fg});addLogo(sl,true);continue}
  sl.background={color:th.cbg};sl.addShape(P.ShapeType.rect,{x:0,y:0,w:0.18,h:7.5,fill:{color:th.ac},line:{color:th.ac}});
  sl.addText(s.t,{x:0.6,y:0.35,w:logo?11.2:12.1,h:0.95,fontFace:F,fontSize:28,bold:true,color:th.ct,fit:'shrink',valign:'middle'});
  if(s.table){const alt=lum(th.cbg)<.35?'1C2250':'F4F5FF';const rows=s.table.map((r,i)=>r.map(c=>({text:c.length>160?c.slice(0,160)+'…':c,options:{bold:i===0,fill:{color:i===0?th.ac:alt},color:i===0?hdr:th.tx}})));
   sl.addTable(rows,{x:0.6,y:1.45,w:12.1,fontFace:F,fontSize:rows.length>8||rows[0].length>4?10:13,border:{type:'solid',pt:0.5,color:'9AA0C8'},valign:'top',autoPage:true,autoPageRepeatHeader:true})}
  else if(s.img){const r=Math.min(12.1/s.img.w,5.6/s.img.h),w=s.img.w*r,h=s.img.h*r;try{sl.addImage({data:s.img.src,x:(13.33-w)/2,y:1.5,w,h})}catch(e){}}
  else sl.addText((s.b||[]).map(x=>({text:x,options:{bullet:s.refs?false:{indent:18},breakLine:true,paraSpaceAfter:s.refs?6:10}})),{x:0.7,y:1.45,w:11.9,h:5.4,fontFace:F,fontSize:s.refs?13:20,color:th.tx,valign:'top',fit:'shrink'});
  addLogo(sl,false);if(notes&&s.n)sl.addNotes(s.n)}
 const name=(doc.title||'AssignMate').replace(/[^\p{L}\p{N} _.-]+/gu,'').trim().slice(0,60)||'AssignMate';await P.writeFile({fileName:name+'.pptx'})}
$('#slGo').onclick=async()=>{save();if(window.AM_ACC?.isTrial?.()){AM_ACC.upsell();return}if(!docSections().some(s=>s.items.length)){toast(T('Dokumen masih kosong'));return}
 $('#slGo').disabled=true;toast(T('Menyediakan slide…'));try{await makePptx()}catch(e){console.error(e);toast(T('Slide tidak dapat dibuat. Cuba lagi.'))}$('#slGo').disabled=false};
function slPrompt(){const secs=docSections();if(!words(docText()).length)return'';const en=$('#slLang').value==='en',n=$('#slN').value;
 const body=clip(secs.map(x=>(x.h?`## ${x.h}\n`:'')+secText(x)).join('\n\n'),12000);
 return en?`Turn my assignment below into ${n} presentation slides (not counting the title slide). Use ONLY the content of my assignment; do not add new facts. Keep in-text citations such as (Author, Year) as they are. Each slide: a short title, 3 to 5 bullet points of no more than 12 words, and speaker notes of 2 to 3 sentences. Reply in English, in exactly this format and nothing else:\n\nSLIDE: Title\n- point\n- point\nNOTES: what to say\n\nTitle: ${docTitle()}\n\nAssignment:\n${body}`
  :`Tukarkan assignment saya di bawah kepada ${n} slide pembentangan (tidak termasuk slide tajuk). Guna isi assignment saya SAHAJA; jangan tambah fakta baharu. Kekalkan sitasi dalam teks seperti (Pengarang, Tahun). Setiap slide: tajuk pendek, 3 hingga 5 poin tidak lebih 12 patah perkataan, dan nota penyampai 2 hingga 3 ayat. Jawab dalam Bahasa Melayu, ikut format ini sahaja tanpa teks lain:\n\nSLIDE: Tajuk\n- poin\n- poin\nNOTA: apa yang perlu dicakap\n\nTajuk: ${docTitle()}\n\nAssignment:\n${body}`}
wireAI('aiSl',slPrompt,'Dokumen masih kosong');
function useAiSlides(txt){const l=parseAiSlides(txt);if(!l.length)return false;slAiSlides=l;slidePreview();toast(T('{n} slide dari jawapan AI',{n:l.length}));setTimeout(()=>$('#slList').scrollIntoView({behavior:'smooth',block:'start'}),100);return true}
$('#slUse').onclick=()=>{if(!useAiSlides($('#slAi').value))toast(T('Format jawapan AI tidak dikenali. Pastikan setiap slide bermula dengan "SLIDE:".'))};
$('#slPaste').onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(e){}t=(t||'').trim();
 if(!t){$('#slAi').closest('details').open=true;$('#slAi').focus();toast(T('Tak dapat baca jawapan yang disalin. Tampal dalam kotak, kemudian tekan Guna jawapan ini.'));return}
 if(/^Tukarkan assignment saya|^Turn my assignment/.test(t)){toast(T('Yang disalin masih arahan, bukan jawapan AI. Di laman AI, tekan butang salin pada jawapannya dahulu.'));return}
 if(!useAiSlides(t)){$('#slAi').value=t;$('#slAi').closest('details').open=true;toast(T('Format jawapan AI tidak dikenali. Pastikan setiap slide bermula dengan "SLIDE:".'))}};
$('#slAuto').onclick=()=>{slAiSlides=null;$('#slAi').value='';slidePreview()};

/* ---------- panduan (tour) ---------- */
const TOUR=[
['👋','Selamat datang ke AssignMate','Studio untuk menulis tugasan, laporan dan tesis. Semua kerja disimpan sendiri dalam peranti ini.'],
['✍️','Menulis','Tekan mana-mana ayat dalam kertas untuk mula menaip. Padam teks contoh dan tulis tugasan anda sendiri.'],
['🎨','Format tulisan','Bar di bahagian atas untuk tebal, tajuk, jadual, gambar dan kapsyen. Leret bar itu ke kiri untuk lihat semua butang.'],
['📁','Dokumen & templat','Tekan Dokumen untuk buat dokumen baharu, pilih templat (tugasan, laporan, tesis 5 bab) atau buka fail Word yang dah ditulis.'],
['🧰','Alat','Tekan Alat untuk semua alat. Tip paling mudah: pilih (select) ayat dalam dokumen, kemudian pilih alat yang anda perlukan.'],
['📤','Hantar tugasan','Bila siap, tekan Eksport → Word (.docx) untuk muat turun. Tak pasti nak buat apa? Tekan ? di atas atau ✨ Apa nak buat? untuk menu langkah demi langkah.']];
function tour(i=0){const [ic,h,d]=TOUR[i],last=i===TOUR.length-1;
 modal(`<div class="tour"><div class="tico">${ic}</div><div class="pnote">${i+1} / ${TOUR.length}</div><h3>${T(h)}</h3><p>${T(d)}</p><div class="dots">${TOUR.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><button class="sbtn" id="tBack">${T(i?'← Kembali':'Langkau')}</button><button class="sbtn pri" id="tNext">${T(last?'Mula menulis ✍️':'Seterusnya →')}</button></div></div>`,b=>{
  b.querySelector('#tBack').onclick=()=>{if(i)tour(i-1);else{closeModal();LS.set('am.tour',1)}};
  b.querySelector('#tNext').onclick=()=>{if(last){closeModal();LS.set('am.tour',1)}else tour(i+1)}})}


/* ---------- mudah untuk pengguna baharu: penerangan tab, menu "Apa nak buat?", bar teks dipilih ---------- */
const TABDESC={refs:'Senarai sumber anda. Tekan Sitasi untuk letak (Pengarang, Tahun) dalam ayat.',search:'Cari jurnal dan buku untuk topik atau ayat anda, kemudian tambah ke senarai rujukan.',jur:'Muat naik PDF jurnal untuk diringkaskan oleh AI, atau semak ayat anda terlalu sama dengan jurnal.',idea:'Buntu? Dapatkan idea dan rangka untuk bahagian yang anda sedang tulis.',kuliah:'Tak faham sesuatu topik? AI terangkan dalam bahasa paling mudah, siap kuiz.',slide:'Tukar assignment anda jadi slide PowerPoint untuk pembentangan.',ai:'Skor 0 hingga 100: berapa banyak tulisan anda nampak macam ditulis AI. Rendah = bagus.',nat:'Buang frasa klise secara automatik, contohnya "Dalam era globalisasi ini".',reph:'Tulis semula ayat dengan AI percuma: pilih ayat, tekan AI, tampal jawapan, ganti.',sug:'Cadangan untuk ayat panjang, frasa berjela, bahasa tak formal dan ayat pasif.'};
function openTool(t){t=TALIAS[t]||t;exitFocus();showTab(t);if(innerWidth<1101){$('#side').classList.remove('open');$('#panel').classList.add('open');$('#dbg').classList.add('open');navOn('bnTools')}}
const _st=showTab;showTab=function(t){t=TALIAS[t]||t;_st(t);const d=$('#tabDesc');if(d)d.textContent=T(TABDESC[t]||'')};
$('#tabDesc').textContent=T(TABDESC[curTab]||'');
const HUB=[
 ['🎬','Video tutorial','Tengok cara guna dalam 3 minit, dibuka di tab baharu',()=>{const a=document.createElement('a');a.href='panduan.html#video';a.target='_blank';document.body.append(a);a.click();a.remove()}],
 ['📖','Panduan bergambar','Langkah demi langkah dengan gambar, dibuka di tab baharu',()=>{const a=document.createElement('a');a.href='panduan.html';a.target='_blank';document.body.append(a);a.click();a.remove()}],
 ['📂','Buka assignment saya (Word)','Muat naik fail .docx dan baiki di sini',()=>openWord()],
 ['📌','Masukkan sitasi','Letak (Pengarang, Tahun) dalam ayat',()=>{closeDrawers();openTool('refs');toast(T('Tekan di hujung ayat dalam dokumen, kemudian tekan Sitasi pada sumber.'))}],
 ['🔎','Cari jurnal atau buku','Cari sumber untuk topik anda',()=>{openTool('search');setTimeout(()=>$('#sQ').focus(),200)}],
 ['✏️','Natural writing','Tulis semula ayat supaya natural, dengan ChatGPT, Claude dan lain-lain',()=>{openTool('reph');toast(T('Pilih ayat dalam dokumen. Ia masuk ke kotak 1 sendiri.'))}],
 ['✍️','Tulis semula sendiri','Tanpa AI. Satu ayat demi satu ayat, dengan bimbingan.',()=>{openTool('reph');toast(T('Pilih satu perenggan dalam dokumen, kemudian tekan Tulis semula sendiri.'))}],
 ['🧹','Buang frasa klise','Buat tulisan lebih natural',()=>openTool('nat')],
 ['📊','Semak skor gaya AI','Tengok bahagian yang nampak macam AI',()=>openTool('ai')],
 ['🎯','Semak soalan tugasan','Tengok apa dalam soalan yang belum ditulis',()=>openTool('soal')],
 ['📐','Semak format','Fon, jarak baris, margin dan rujukan, siap butang baiki',()=>openTool('fmt')],
 ['📄','Ringkas jurnal PDF','Muat naik PDF, dapat ringkasan',()=>openTool('jur')],
 ['🧭','Apa nak tulis seterusnya?','Idea dan rangka bila buntu',()=>openTool('idea')],
 ['💡','Faham topik dengan mudah','Diterangkan macam pensyarah, siap kuiz',()=>openTool('kuliah')],
 ['🖥️','Jana slide pembentangan','Terus jadi fail PowerPoint',()=>openTool('slide')],
 ['🌐','Terjemah BM ↔ English','Ayat, perenggan atau seluruh dokumen',()=>{openTool('reph');$('#trBox').open=true;setTimeout(()=>$('#trBox').scrollIntoView({block:'center',behavior:'smooth'}),200)}],
 ['🎤','Skrip pembentangan','AI tulis skrip ikut tempoh, siap soalan',()=>{openTool('slide');setTimeout(()=>$('#scMin').scrollIntoView({block:'center',behavior:'smooth'}),250)}],
 ['🔬','Nilai assignment (deep scan)','Laporan penuh dan penilaian ikut rubrik',()=>openTool('eval')],
 ['📈','Analisis data (ala SPSS)','Excel/CSV soal selidik: alpha, korelasi, ujian-t, regresi',()=>openTool('data')],
 ['🔤','Semak ejaan & tatabahasa','BM dan English, serta senarai semak sebelum hantar',()=>openTool('proof')],
 ['🗂️','Mula assignment baharu','Tugasan, laporan, tesis atau halaman kosong, siap diformat',()=>{closeModal();$('#newDoc').click()}],
 ['📤','Muat turun Word','Siap? Eksport untuk dihantar',()=>{$('#expMenu').hidden=false;$('#expBtn').scrollIntoView({block:'nearest'})}]];
function hub(){modal(`<h3>${T('Apa yang anda nak buat?')}</h3><p class="pnote">${T('Pilih satu. AssignMate akan bawa anda ke tempat yang betul.')}</p><div class="hub">${HUB.map(([ic,t,d],i)=>`<button type="button" class="hubi" data-h="${i}"><span class="hic">${ic}</span><span><b>${T(t)}</b><small>${T(d)}</small></span></button>`).join('')}</div><div class="row" style="margin-top:12px;justify-content:space-between"><button class="sbtn" id="hubTour">${T('Lawatan ringkas')}</button><button class="sbtn" id="hubX">${T('Tutup')}</button></div>`,b=>{
 b.querySelectorAll('[data-h]').forEach(x=>x.onclick=()=>{closeModal();HUB[x.dataset.h][3]()});b.querySelector('#hubX').onclick=closeModal;b.querySelector('#hubTour').onclick=()=>tour(0)})}
$('#hubBtn').onclick=hub;$('#helpBtn').onclick=()=>{exitFocus();hub()};
/* bar bila teks disorot */
const selBar=$('#selBar');let selT;
function selUpdate(){selBar.hidden=true;return;const s=getSelection();const ok=s.rangeCount&&!s.isCollapsed&&ed.contains(s.anchorNode)&&s.toString().trim().length>2&&!$('#studio').hidden&&!(innerWidth<1101&&document.querySelector('#panel.open,#side.open'))&&$('#modal').hidden;
 if(!ok){selBar.hidden=true;return}selBar.hidden=false;
 if(innerWidth>=900&&!matchMedia('(pointer:coarse)').matches){const r=s.getRangeAt(0).getBoundingClientRect(),w=selBar.offsetWidth||420;selBar.classList.remove('mob');selBar.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';selBar.style.top=(r.top>70?r.top-52:r.bottom+10)+'px'}
 else{selBar.classList.add('mob');selBar.style.left='';selBar.style.top=''}}
document.addEventListener('selectionchange',()=>{clearTimeout(selT);selT=setTimeout(selUpdate,120)});
addEventListener('scroll',()=>{if(!selBar.hidden)selUpdate()},true);
{const mo=new MutationObserver(()=>selUpdate());['#panel','#side','#modal'].forEach(s=>mo.observe($(s),{attributes:true,attributeFilter:['class','hidden']}))}
selBar.querySelectorAll('[data-sa]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const s=getSelection();if(!s.rangeCount||s.isCollapsed)return;const r=s.getRangeAt(0).cloneRange(),tx=s.toString();savedRange=r.cloneRange();const a=b.dataset.sa;selBar.hidden=true;
 if(a==='cite'){const e=r.cloneRange();e.collapse(false);s.removeAllRanges();pickRef(e);return}
 if(a==='reph'){openTool('reph');rpRange=r;$('#rpIn').value=tx;buildPrompt();toast(T('Ayat dah masuk. Sekarang tekan satu AI (langkah 2).'))}
 else if(a==='tr'){openTool('reph');rpRange=r;$('#rpIn').value=tx;$('#rpTone').value=isEn(tx)?'tr_ms':'tr_en';buildPrompt();toast(T('Sedia untuk terjemah. Tekan satu AI (langkah 2), kemudian Tampal & Ganti.'))}
 else if(a==='kuliah'){openTool('kuliah');$('#kuIn').value=tx;toast(T('Teks dah masuk. Pilih tahap, kemudian tekan satu AI.'))}
 else if(a==='search'){openTool('search');$('#sMine').click()}
 else if(a==='nat'){openTool('nat');$('#natSel').click()}}});

/* ---------- serlah setiap perubahan yang dibuat oleh alat ---------- */
const leafs=()=>[...ed.querySelectorAll('h1,h2,h3,h4,p,li,td,th')].filter(e=>!e.closest('.toc')&&!e.querySelector('p,li,td,th'));
function snapDoc(){const m=new Map();leafs().forEach(e=>m.set(e,e.textContent));return m}
function textRangeAt(el,s,e){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n,pos=0,r=document.createRange(),ss=false;while(n=w.nextNode()){const L=n.data.length;if(!ss&&s<=pos+L){r.setStart(n,Math.max(0,s-pos));ss=true}if(ss&&e<=pos+L){r.setEnd(n,Math.max(0,e-pos));return r}pos+=L}return null}
let markBefore=null,markT,markClose=false;
function beginMark(close){if(close)markClose=true;if(markBefore)return;markBefore=snapDoc();setTimeout(()=>{const b=markBefore;markBefore=null;showDiff(b,markClose);markClose=false},80)}
function wordDiff(old,now){const tok=t=>{const o=[];t.replace(/\S+/g,(w,i)=>{o.push([w,i,i+w.length]);return w});return o};const A=tok(old),B=tok(now),n=A.length,m=B.length;
 if(!m)return[];if(n*m>400000){let a=0;while(a<old.length&&a<now.length&&old[a]===now[a])a++;let b=0;while(b<old.length-a&&b<now.length-a&&old[old.length-1-b]===now[now.length-1-b])b++;let s1=a,e1=now.length-b;if(e1<=s1)return[];while(s1>0&&/\S/.test(now[s1-1]))s1--;while(e1<now.length&&/\S/.test(now[e1]))e1++;return[[s1,e1]]}
 const L=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=A[i][0]===B[j][0]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const keep=new Uint8Array(m);let i=0,j=0;while(i<n&&j<m){if(A[i][0]===B[j][0]){keep[j]=1;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}
 const out=[];for(let k=0;k<m;k++){if(keep[k])continue;const st=B[k][1];let en=B[k][2];while(k+1<m&&!keep[k+1]){k++;en=B[k][2]}out.push([st,en])}return out}
function showDiff(before,close){const ranges=[],els=[];
 for(const e of leafs()){const now=e.textContent;if(!before.has(e)){if(now.trim())els.push(e);continue}const old=before.get(e);if(old===now)continue;
  const spans=wordDiff(old,now);if(!spans.length){els.push(e);continue}spans.forEach(([s1,e1])=>{const r=textRangeAt(e,s1,e1);if(r)ranges.push(r)})}
 if(!ranges.length&&!els.length)return;
 if(window.CSS&&CSS.highlights&&window.Highlight){if(ranges.length){CSS.highlights.set('amchg',new Highlight(...ranges));clearTimeout(markT);markT=setTimeout(()=>CSS.highlights.delete('amchg'),8000)}}
 else ranges.forEach(r=>{let n=r.startContainer;while(n&&n!==ed&&!(n.nodeType===1&&/^(P|LI|TD|TH|H[1-4])$/.test(n.tagName)))n=n.parentNode;if(n&&n!==ed)els.push(n)});
 const uniq=[...new Set(els)];uniq.forEach(e=>{e.classList.remove('amflash');void e.offsetWidth;e.classList.add('amflash');setTimeout(()=>{e.classList.remove('amflash');if(e.getAttribute('class')==='')e.removeAttribute('class')},3400)});
 if(close)closeDrawers();
 const tt=document.querySelector('.toast');if(tt&&!tt.dataset.hl){tt.dataset.hl=1;tt.textContent=tt.textContent.replace(/\s*$/,'')+(/[.!?]$/.test(tt.textContent.trim())?' ':'. ')+T('Bahagian yang berubah diserlah kuning.')}
 const first=ranges.length?(ranges[0].startContainer.nodeType===3?ranges[0].startContainer.parentElement:ranges[0].startContainer):uniq[0];
 setTimeout(()=>first&&first.scrollIntoView({behavior:'smooth',block:'center'}),close?260:0)}
{const wrap=(f,close)=>function(...a){const t=a[0];if(!(t&&t.nodeType===1&&(t===ed||ed.contains(t))))return f.apply(this,a);beginMark(close);return f.apply(this,a)};
 naturalize=wrap(naturalize,true);applyFix=wrap(applyFix);applyExact=wrap(applyExact);setLevel=wrap(setLevel,true);
 const _lm=litMatrix;litMatrix=function(...a){beginMark(true);return _lm.apply(this,a)};
 const _mh=moveH;moveH=function(h,d){const r=_mh(h,d);setTimeout(()=>{h.classList.add('amflash');h.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>{h.classList.remove('amflash');if(h.getAttribute('class')==='')h.removeAttribute('class')},3400)},60);return r}}

/* ---------- Mod Mudah / Mod Penuh ---------- */
const SIMPLE_LBL={reph:['Natural','Natural']};
function isSimple(){return LS.get('am.mode')!=='full'}
function applyMode(){const s=isSimple();document.body.classList.toggle('simple',s);
 Object.entries(SIMPLE_LBL).forEach(([t,[full,simp]])=>{const b=$(`#tabs button[data-t="${t}"]`);if(b)b.textContent=T(s?simp:full)});
 const nAll=$$('#tabs button[data-t]').length,nMain=$$('#tabs button[data-t]:not(.adv)').length;$('#modeBtn').innerHTML=s?`${T('Mod Mudah: {n} alat utama sahaja',{n:nMain})} · <u>${T('Tunjuk semua {n} alat',{n:nAll})}</u>`:`${T('Mod Penuh: semua {n} alat ditunjuk',{n:nAll})} · <u>${T('Tunjuk alat utama sahaja')}</u>`;
 if(!s){$('#side').classList.remove('open');$('#dbg').classList.remove('open')}}
function setMode(m){LS.set('am.mode',m);applyMode();toast(T(m==='full'?'Mod Penuh: semua alat dan butang format ditunjuk.':'Mod Mudah: hanya alat utama ditunjuk. Alat lain dalam "+ Lagi alat".'))}
$('#modeBtn').onclick=()=>setMode(isSimple()?'full':'simple');
$('#docBtn').onclick=()=>{exitFocus();const o=!$('#side').classList.contains('open');$('#side').classList.toggle('open',o);$('#dbg').classList.toggle('open',o)};
applyMode();

/* ---------- lawatan interaktif (spotlight) ---------- */
const TSTEPS=()=>{const mob=innerWidth<1101,simple=document.body.classList.contains('simple');return[
 {ic:'👋',h:'Selamat datang ke AssignMate',d:'Lawatan 1 minit ini tunjuk setiap bahagian app. Tekan Seterusnya untuk mula.'},
 {t:'#page',h:'Ini kertas anda',d:'Tekan mana-mana ayat untuk mula menaip. Teks contoh ini boleh dipadam. Semua kerja disimpan sendiri.'},
 {t:'#tb',h:'Bar format',d:'Tajuk, tebal, senarai, jadual, gambar dan kapsyen. Sama macam Microsoft Word.'},
 mob?{t:'#bnTools',h:'Alat',d:'Tekan Alat untuk buka semua alat: rujukan & sitasi, cari jurnal, tulis semula, buang klise dan lain-lain.'}:{t:'#tabs',h:'Alat',d:'Semua alat ada di sini. Tekan satu nama untuk membukanya.'},
 mob?{t:'#bnTools',h:'Rujukan & sitasi',d:'Dalam Alat → Rujukan: tekan di hujung ayat dalam dokumen, kemudian tekan Sitasi pada rujukan. (Pengarang, Tahun) dan senarai rujukan dibuat sendiri.'}:{t:'#refList',h:'Rujukan & sitasi',d:'Tekan di hujung ayat dalam dokumen, kemudian tekan Sitasi pada rujukan di sini. (Pengarang, Tahun) dan senarai rujukan dibuat sendiri.'},
 {t:(document.body.classList.contains('has-acc')?'#accBtn':'#helpBtn'),h:'Tak tahu nak buat apa?',d:(document.body.classList.contains('has-acc')?'Tekan nama anda, kemudian Panduan pengguna, untuk menu "Apa nak buat?".':'Tekan ? untuk menu "Apa nak buat?": pilih apa yang anda perlukan dalam bahasa mudah, app bawa anda ke tempatnya.')},
 {t:mob?'#bnDocs':(simple?'#docBtn':'#side'),h:'Dokumen anda',d:'Buat dokumen baharu, guna templat tugasan, laporan atau tesis 5 bab, atau buka fail Word yang dah ditulis.'},
 {t:'#expBtn',h:'Siap? Eksport',d:'Muat turun sebagai Word (.docx) untuk dihantar, atau PowerPoint untuk pembentangan.'},
 {ic:'🎉',h:'Anda dah sedia!',d:'Setiap kali alat mengubah dokumen, bahagian itu diserlah kuning supaya anda nampak. Buka semula lawatan ini dari ? → Lawatan ringkas.'}]};
let tov=null;
function tourEnd(){if(!tov)return;tov.remove();tov=null;getSelection().removeAllRanges();$('#selBar').hidden=true;LS.set('am.tour',1);removeEventListener('resize',tourPlace);removeEventListener('keydown',tourKey)}
function tourKey(e){if(!tov)return;if(e.key==='Escape')tourEnd();else if(e.key==='ArrowRight')tov.querySelector('#tvN').click();else if(e.key==='ArrowLeft')tov.querySelector('#tvB').click()}
function tourPlace(){if(!tov)return;const st=tov._s,hole=tov.querySelector('.thole'),tip=tov.querySelector('.ttip'),el=st.t&&$(st.t);const W=Math.min(360,innerWidth-24);tip.style.width=W+'px';
 if(!el||!el.getClientRects().length){hole.style.cssText=`left:${innerWidth/2}px;top:${innerHeight/2}px;width:0;height:0`;tip.style.left=(innerWidth-W)/2+'px';tip.style.top=Math.max(12,(innerHeight-tip.offsetHeight)/2)+'px';return}
 const r=el.getBoundingClientRect(),p=8,x=Math.max(4,r.left-p),y=Math.max(4,r.top-p),w=Math.min(innerWidth-8,r.right+p)-x,h=Math.min(innerHeight-8,r.bottom+p)-y;
 hole.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
 const th=tip.offsetHeight;let ty=y+h+12;if(ty+th>innerHeight-8)ty=y-th-12;if(ty<8)ty=Math.max(8,Math.min(innerHeight-th-8,y+h/2-th/2));
 let tx=Math.max(12,Math.min(innerWidth-W-12,x+w/2-W/2));if(h>innerHeight*.6&&w<innerWidth-W-40){tx=x+w+12>innerWidth-W-12?Math.max(12,x-W-12):x+w+12;ty=Math.max(12,Math.min(innerHeight-th-12,y+40))}
 tip.style.left=tx+'px';tip.style.top=ty+'px'}
tour=function(i=0){$('#panel').classList.remove('tcol');const S=TSTEPS();i=Math.max(0,Math.min(S.length-1,i));const st=S[i],last=i===S.length-1;closeModal();
 if(!tov){tov=document.createElement('div');tov.className='tov';tov.innerHTML='<div class="thole"></div><div class="ttip" role="dialog" aria-live="polite"></div>';document.body.appendChild(tov);addEventListener('resize',tourPlace);addEventListener('keydown',tourKey)}
 tov._s=st;getSelection().removeAllRanges();$('#selBar').hidden=true;
 if(st.demo){const p=[...ed.querySelectorAll('p')].find(x=>x.textContent.trim().length>40&&!x.closest('.toc'));if(p){p.scrollIntoView({block:'center'});const r=document.createRange();const t=textNodes(p)[0]||p;r.setStart(t,0);r.setEnd(t,Math.min((t.data||'').length,Math.max(20,((t.data||'').indexOf('.')+1)||60)));getSelection().addRange(r);setTimeout(()=>{selUpdate()},50)}}
 else if(st.t){const el=$(st.t);if(el&&getComputedStyle(el).position!=='fixed')el.scrollIntoView({block:'center',behavior:'instant'})}
 const tip=tov.querySelector('.ttip');
 tip.innerHTML=`<div class="tvtop">${st.ic?`<span class="tvic">${st.ic}</span>`:''}<span class="pnote">${i+1} / ${S.length}</span></div><h3>${T(st.h)}</h3><p>${T(st.d)}</p><div class="dots">${S.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>
 <div class="row" style="justify-content:space-between;flex-wrap:nowrap;margin-top:10px"><button class="sbtn sm" id="tvB">${T(i?'← Kembali':'Langkau')}</button><button class="sbtn pri sm" id="tvN">${T(last?'Mula menulis ✓':i?'Seterusnya →':'Mula lawatan →')}</button></div>`;
 tip.querySelector('#tvB').onclick=()=>i?tour(i-1):tourEnd();tip.querySelector('#tvN').onclick=()=>last?tourEnd():tour(i+1);
 setTimeout(()=>{tourPlace();tip.querySelector('#tvN').focus({preventScroll:true})},st.demo?200:120)};

/* ---------- tulis semula sendiri: ayat demi ayat, tanpa AI ---------- */
{const WSK='am.ws',nrm=s=>s.replace(/\s+/g,' ').trim(),tok=s=>(s.toLowerCase().match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]);
const ABBR=/(?:^|[\s(])(?:al|dr|prof|mr|mrs|ms|fig|eq|no|vol|pp?|vs|cth|dll|dsb|sdn|bhd|e\.g|i\.e|ed|eds|[a-z])\.$/i;
/* pecah teks kepada ayat: [mula, akhir] */
function split(t){const out=[];let a=0;const push=z=>{let i=a,j=z;while(i<j&&/\s/.test(t[i]))i++;while(j>i&&/\s/.test(t[j-1]))j--;if(j>i)out.push([i,j]);a=z};
 for(const m of t.matchAll(/[.!?]+["”’')\]]*(?=\s+\S)/g)){const z=m.index+m[0].length,h=t.slice(a,z),nx=t.slice(z).trimStart();
  if(m[0]==='.'&&ABBR.test(h))continue;if((h.match(/\(/g)||[]).length>(h.match(/\)/g)||[]).length)continue;if(/^\([^()]*\d{4}[a-z]?[^()]*\)/.test(nx)||/^\p{Ll}/u.test(nx))continue;push(z)}
 push(t.length);return out}
const nodesOf=b=>{const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),L=[];let n,p=0;while(n=w.nextNode()){L.push([n,p]);p+=n.data.length}return L};
function mkRange(b,i,j){const L=nodesOf(b),r=document.createRange(),at=(o,end)=>{for(let k=0;k<L.length;k++){const[n,p]=L[k];if(end?o<=p+n.data.length:o<p+n.data.length)return[n,o-p]}const q=L[L.length-1];return[q[0],q[0].data.length]};
 const s=at(i),e=at(j,1),cs=s[0].parentElement.closest('.cite'),ce=e[0].parentElement.closest('.cite');if(cs)r.setStartBefore(cs);else r.setStart(...s);if(ce)r.setEndAfter(ce);else r.setEnd(...e);return r}
const offIn=(b,c,o)=>{const r=document.createRange();r.setStart(b,0);r.setEnd(c,o);return r.toString().length};
/* ayat penuh yang disentuh oleh pilihan pengguna */
function collect(rg){const B=[...ed.querySelectorAll('p,li,td,blockquote')].filter(b=>!b.closest('.toc,#biblio')&&!b.matches('.cap,.hint')&&!b.querySelector('p,li')&&rg.intersectsNode(b)&&b.textContent.trim());const out=[];
 B.forEach(b=>{const t=b.textContent,s=b.contains(rg.startContainer)?offIn(b,rg.startContainer,rg.startOffset):0,e=b.contains(rg.endContainer)?offIn(b,rg.endContainer,rg.endOffset):t.length;if(s===e)return;
  split(t).forEach(([i,j])=>{if(j<=s||i>=e)return;const r=mkRange(b,i,j),m=citeMap(r.cloneContents());const o=t.slice(i,j);(o.match(/\([^()]*\d{4}[^()]*\)|\[\d+(?:,\s*\d+)*\]/g)||[]).forEach(c=>{if(!m.has(c)&&![...m.keys()].some(k=>k.includes(c)||c.includes(k)))m.set(c,'')});out.push({b,bt:t,i,j,o,m})})});return out}
const bare=(s,m)=>{[...m.keys()].forEach(c=>{s=s.split(c).join(' ')});return s};
const nums=s=>[...new Set(s.match(/\d+(?:[.,]\d+)*%?/g)||[])];
/* nisbah perkataan asal yang kekal dalam susunan sama */
function same(a,b){if(a.length<4||!b.length)return 0;let p=new Array(b.length+1).fill(0);a.forEach(x=>{const c=[0];b.forEach((y,j)=>c.push(x===y?p[j]+1:Math.max(p[j+1],c[j])));p=c});return p[b.length]/a.length}
/* ayat siap: sitasi yang tertinggal diletak sebelum noktah */
function finish(x,v){v=nrm(v);if(!v)return x.o;const miss=[...x.m.keys()].filter(c=>!v.includes(c));const m=v.match(/[.!?]+["”’']*$/),end=m?m[0]:(/[.!?]["”’')\]]*$/.test(x.o)?'.':''),body=(m?v.slice(0,-m[0].length):v).trimEnd();return body+miss.map(c=>' '+c).join('')+end}
const found=s=>{const L=[];phraseList().forEach(([p])=>{for(const m of s.matchAll(reFor(p)))L.push([m.index,m.index+m[0].length])});return L.sort((a,b)=>a[0]-b[0]||b[1]-a[1])};
const mark=s=>{let h='',i=0;found(s).forEach(([a,z])=>{if(a<i)return;h+=esc(s.slice(i,a))+'<mark>'+esc(s.slice(a,z))+'</mark>';i=z});return h+esc(s.slice(i))};
function keyw(x){const s=new Set();let o=bare(x.o,x.m);found(o).reverse().forEach(([a,z])=>{o=o.slice(0,a)+' '.repeat(z-a)+o.slice(z)});return tok(o).filter(w=>w.length>4&&!/\d/.test(w)&&!STOP.has(w)&&!s.has(w)&&s.add(w)).sort((a,b)=>b.length-a.length).slice(0,4)}
function notes(x,v,prev){const L=[];if(!nrm(v))return L;const b=bare(v,x.m),a=bare(x.o,x.m);
 const mc=[...x.m.keys()].filter(c=>!v.includes(c));if(mc.length)L.push(['i',L2(`Sitasi ${mc.join(', ')} akan dimasukkan di hujung ayat.`,`The citation ${mc.join(', ')} will be added at the end of the sentence.`)]);
 const nb=nums(b),mn=nums(a).filter(n=>!nb.includes(n)),xn=nb.filter(n=>!nums(a).includes(n));if(mn.length)L.push(['w',L2(`Nombor tertinggal: ${mn.join(', ')}`,`Missing number: ${mn.join(', ')}`)]);if(xn.length)L.push(['w',L2(`Nombor ini tiada dalam ayat asal: ${xn.join(', ')}`,`This number is not in the original: ${xn.join(', ')}`)]);
 const f=[...new Set(found(v).map(([i,j])=>v.slice(i,j).replace(/,$/,'')))];if(f.length)L.push(['w',L2(`Masih ada frasa klise: ${f.map(q=>`“${q}”`).join(', ')}`,`Still has a cliché: ${f.map(q=>`“${q}”`).join(', ')}`)]);
 const r=same(tok(a),tok(b));if(r>.7)L.push(['w',L2('Masih hampir sama dengan ayat asal. Cuba mula dengan idea yang lain.','Still very close to the original. Try starting with a different idea.')]);
 const n=words(v).length;if(prev&&n>5&&Math.abs(prev-n)<=2)L.push(['i',L2(`Ayat sebelum ini pun ${prev} perkataan. Cuba buat ayat ini lebih pendek atau lebih panjang.`,`The sentence before this also has about ${prev} words. Try making this one shorter or longer.`)]);
 if(!L.some(q=>q[0]==='w'))L.unshift(['ok',L2('Bagus. Semak sekali lagi yang maksudnya masih sama.','Good. Check once more that the meaning is still the same.')]);return L}
function pick(){let r=rpRange&&ed.contains(rpRange.startContainer)&&!rpRange.collapsed?rpRange:null;const t=$('#rpIn').value.trim();if(r&&t&&nrm(r.toString()).replace(/\s/g,'')!==t.replace(/\s/g,''))r=null;if(!r&&t)r=findMulti(t);if(!r&&!t&&savedRange&&!savedRange.collapsed&&ed.contains(savedRange.startContainer))r=savedRange;return r}
window.wsOpen=function(rg){const X=rg?collect(rg):[];if(!X.length){toast(L2('Pilih satu perenggan dalam dokumen dahulu, kemudian tekan butang ini sekali lagi.','Select a paragraph in the document first, then tap this button again.'));return}
 if(X.length>30){toast(L2('Pilih paling banyak 30 ayat. Cuba satu perenggan dahulu.','Select at most 30 sentences. Try one paragraph first.'));return}
 const key=X.map(x=>x.o).join('\n'),S=LS.get(WSK,null),V=S&&S.k===key&&Array.isArray(S.v)?X.map((_,i)=>String(S.v[i]||'')):X.map(()=>'');const orig=analyze(key,12).score;
 const src=(x,i)=>`<p class="wso" id="wso${i}">${mark(x.o)}</p>`;
 modal(`<div class="wsx"><h3>${L2('Tulis semula sendiri','Rewrite it yourself')}</h3>
  <p class="pnote">${L2('Baca satu ayat, sorokkan, kemudian tulis maksudnya seperti anda terangkan kepada kawan. Kotak yang kosong mengekalkan ayat asal.','Read one sentence, hide it, then write what it means as if explaining to a friend. An empty box keeps the original sentence.')}</p>
  <div class="wstop"><span id="wsN"></span><span id="wsS"></span></div>
  <ol class="wsl">${X.map((x,i)=>{const k=[...x.m.keys(),...nums(bare(x.o,x.m))],w=keyw(x);return`<li><div class="wsh"><b>${L2('Ayat','Sentence')} ${i+1}</b><button type="button" class="sbtn sm" data-wh="${i}" aria-expanded="true" aria-controls="wso${i}">${L2('Sorok ayat asal','Hide original')}</button></div>${src(x,i)}
   ${k.length?`<div class="wsk"><span>${L2('Kekalkan:','Keep:')}</span>${k.map(c=>`<button type="button" data-wk="${i}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:''}${w.length?`<p class="pnote wsw">${L2('Idea penting: ','Key ideas: ')}${w.map(esc).join(', ')}</p>`:''}
   <label class="wslb" for="wsv${i}">${L2('Ayat anda','Your sentence')}</label><textarea id="wsv${i}" class="rpta" rows="3" data-wv="${i}" aria-describedby="wsm${i}">${esc(V[i])}</textarea><ul class="wsm" id="wsm${i}"></ul></li>`}).join('')}</ol>
  <div class="row wsf"><button class="sbtn pri" type="button" id="wsGo">${L2('Ganti dalam dokumen','Replace in document')}</button><button class="sbtn" type="button" id="wsX">${L2('Simpan dan tutup','Save and close')}</button></div></div>`,b=>{
  const q=s=>b.querySelector(s),cnt=i=>words(nrm(V[i])?V[i]:X[i].o).length;
  const msg=i=>{q('#wsm'+i).innerHTML=notes(X[i],V[i],i&&X[i].b===X[i-1].b?cnt(i-1):0).map(([c,t])=>`<li class="${c}">${c==='ok'?'✓ ':c==='w'?'⚠ ':''}${esc(t)}</li>`).join('')};
  const top=()=>{const n=V.filter(v=>nrm(v)).length,s=analyze(X.map((x,i)=>finish(x,V[i])).join(' '),12).score;q('#wsN').textContent=L2(`${n} daripada ${X.length} ayat ditulis`,`${n} of ${X.length} sentences written`);q('#wsS').innerHTML=s==null||orig==null?'':`${L2('Skor gaya','Style score')} <b>${n?`${orig} → ${s}`:orig}</b>`;q('#wsGo').disabled=!n};
  b.querySelectorAll('[data-wv]').forEach(t=>t.oninput=()=>{const i=+t.dataset.wv;V[i]=t.value;LS.set(WSK,{k:key,v:V});msg(i);if(i+1<X.length)msg(i+1);top()});
  b.querySelectorAll('[data-wh]').forEach(h=>h.onclick=()=>{const o=q('#wso'+h.dataset.wh);o.hidden=!o.hidden;h.setAttribute('aria-expanded',!o.hidden);h.textContent=o.hidden?L2('Tunjuk ayat asal','Show original'):L2('Sorok ayat asal','Hide original');if(o.hidden)q('#wsv'+h.dataset.wh).focus()});
  b.querySelectorAll('[data-wk]').forEach(k=>k.onclick=()=>{const t=q('#wsv'+k.dataset.wk),a=t.selectionStart,z=t.selectionEnd,pre=t.value.slice(0,a),post=t.value.slice(z);t.value=pre+(pre&&!/[\s(]$/.test(pre)?' ':'')+k.dataset.c+(post&&!/^[\s.,;!?)]/.test(post)?' ':'')+post;const p=t.value.length-post.length;t.focus();t.setSelectionRange(p,p);t.oninput()});
  q('#wsX').onclick=()=>{closeModal();if(V.some(v=>nrm(v)))toast(L2('Draf disimpan. Pilih perenggan yang sama untuk sambung.','Draft saved. Select the same paragraph to continue.'))};
  q('#wsGo').onclick=()=>{const P=X.map((x,i)=>({x,v:finish(x,V[i])})).filter(({x},i)=>nrm(V[i]));if(!P.length)return;
   const alive=new Map();for(const{x}of P){if(alive.has(x.b))continue;const t=ed.contains(x.b)&&x.b.textContent===x.bt?x.b:[...ed.querySelectorAll(x.b.tagName)].find(e=>e.textContent===x.bt);if(!t){toast(L2('Perenggan ini sudah berubah dalam dokumen. Draf anda disimpan. Pilih perenggan itu semula.','This paragraph has changed in the document. Your draft is saved. Select the paragraph again.'));return}alive.set(x.b,t)}
   closeModal();snapDocHist();beginMark(true);
   P.reverse().forEach(({x,v})=>{const B=alive.get(x.b),r=mkRange(B,x.i,x.j),tmp=document.createElement('span');tmp.textContent=v;relinkCites(new Map([...x.m].filter(e=>e[1])),tmp);const f=document.createDocumentFragment();while(tmp.firstChild)f.append(tmp.firstChild);r.deleteContents();r.insertNode(f);B.normalize()});
   const s=analyze(X.map((x,i)=>finish(x,V[i])).join(' '),12).score;LS.set(WSK,null);rpRange=null;$('#rpIn').value='';buildPrompt();rpShow();changed();alive.values().next().value.scrollIntoView({block:'center',behavior:'smooth'});
   toast(L2(`${P.length} ayat diganti`,`${P.length} sentence${P.length>1?'s':''} replaced`)+(s!=null&&orig!=null?` · ${L2('Skor gaya','Style score')} ${orig} → ${s}`:''))};
  X.forEach((_,i)=>msg(i));top()})};
$('#wsOpen').onmousedown=e=>e.preventDefault();$('#wsOpen').onclick=()=>wsOpen(pick())}

/* skor gaya AI bagi jawapan yang ditampal, berbanding teks asal */
function rpScores(){const a=$('#rpIn').value,b=$('#rpOut').value;if(/^(proof|tr_)/.test($('#rpTone').value)||words(b).length<12)return null;return{a:words(a).length<12?null:analyze(a,1).score,b:analyze(b,1).score,f:Object.keys(analyze(b,1).found)}}
function rpShow(){const x=rpScores(),E=$('#rpScore');if(!x){E.innerHTML='';return}
 E.innerHTML=`<div class="rpsc"><span>${L2('Skor gaya AI','AI-style score')}</span><b>${x.a!=null?`${x.a} <i aria-hidden="true">→</i> `:''}${x.b}</b><small>${level(x.b)}</small></div><p class="scnote">${T('Skor gaya ayat sahaja. Bukan peratus AI, dan bukan keputusan Turnitin.')}</p>${x.f.length?`<p class="pnote">${L2('Frasa klise yang masih ada: ','Clichés still in the text: ')}${x.f.slice(0,4).map(p=>`“${esc(p.replace(/,$/,''))}”`).join(', ')}</p>`:''}${x.b>=50?`<p class="pnote">${L2('Skor masih tinggi. Minta AI tulis semula sekali lagi, atau ubah sendiri beberapa ayat.','The score is still high. Ask the AI to rewrite it again, or change a few sentences yourself.')}</p>`:''}`}
$('#rpOut').addEventListener('input',rpShow);$('#rpTone').addEventListener('change',rpShow);$$('#rpChips [data-tn]').forEach(b=>b.addEventListener('click',rpShow));
document.addEventListener('click',e=>{if(e.target.closest('.langbtn'))setTimeout(rpShow,0)});

/* ---------- proses dipendekkan ---------- */
let lastAi=0;$$('.aibtn').forEach(a=>a.addEventListener('click',()=>{lastAi=Date.now()}));
$('#rpPaste').onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(e){}t=(t||'').trim();$('#rpPaste').classList.remove('pulse');
 if(!$('#rpIn').value.trim()){toast(T('Pilih ayat dalam dokumen dahulu (langkah 1).'));return}
 if(!t){$('#rpOut').focus();toast(T('Tampal jawapan AI dalam kotak dahulu (tekan lama → Tampal), kemudian tekan Semak & guna teks ini.'));return}
 const pr=$('#rpPrompt').value.trim();if(pr&&(t===pr||t.slice(0,60)===pr.slice(0,60))){toast(T('Yang disalin masih arahan, bukan jawapan AI. Di laman AI, tekan butang salin pada jawapannya dahulu.'));return}
 if(t===$('#rpIn').value.trim()){toast(T('Yang disalin sama dengan ayat asal. Salin jawapan AI dahulu.'));return}
 $('#rpOut').value=t;$('#rpOut').dispatchEvent(new Event('input'));
 if(/berbeza|differ/i.test($('#rpCheck').textContent)){$('#rpManual').open=true;setTimeout(()=>$('#rpCheck').scrollIntoView({block:'center',behavior:'smooth'}),50);toast(T('Semak dahulu: nombor atau sitasi dalam jawapan AI berbeza. Betulkan jika perlu, kemudian tekan Ganti dalam dokumen.'));return}
 $('#rpApply').click()};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!lastAi||Date.now()-lastAi>20*60e3)return;if(!$('#rpIn').value.trim()||$('#rpOut').value.trim())return;
 openTool('reph');$('#rpApply').classList.add('pulse');setTimeout(()=>$('#rpApply').scrollIntoView({block:'center',behavior:'smooth'}),200);toast(T('Dah salin jawapan AI? Tekan 📋 Tampal & Ganti.'))});
/* sitasi terus dari bar pilihan */
function pickRef(atRange){if(!doc.refs.length){modal(`<h3>${T('Belum ada rujukan')}</h3><p class="pnote">${T('Tambah rujukan dahulu, kemudian pilih ayat dan tekan Sitasi semula.')}</p><div class="row" style="margin-top:10px"><button class="sbtn pri" id="prAdd">${T('+ Tambah rujukan')}</button><button class="sbtn" id="prX">${T('Tutup')}</button></div>`,b=>{b.querySelector('#prX').onclick=closeModal;b.querySelector('#prAdd').onclick=()=>{closeModal();addRefMenu()}});return}
 const st=$('#citeStyle').value;
 modal(`<h3>${T('Pilih sumber untuk disitasi')}</h3>${doc.refs.length>6?`<input class="inp" id="prQ" placeholder="${T('Cari nama atau tajuk…')}" style="width:100%;margin:6px 0 8px">`:''}<div class="hub" style="grid-template-columns:1fr" id="prL">${doc.refs.map(r=>`<button type="button" class="hubi" data-pr="${esc(r.id)}"><span class="hic">📌</span><span><b>${shortName(r,st)}, ${esc(r.year||T('t.t.'))}</b><small>${esc((r.title||'').slice(0,90))}</small></span></button>`).join('')}</div><button class="sbtn" id="prX" style="margin-top:10px">${T('Batal')}</button>`,b=>{
  b.querySelector('#prX').onclick=closeModal;const q=b.querySelector('#prQ');if(q)q.oninput=()=>{const v=q.value.toLowerCase();b.querySelectorAll('[data-pr]').forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(v))};
  b.querySelectorAll('[data-pr]').forEach(x=>x.onclick=()=>{closeModal();const[r,nt]=citePoint(atRange);savedRange=r;cite(x.dataset.pr,nt)})})}
/* satu butang Tambah rujukan */
$('#reAdd').onclick=()=>addRefMenu();$('#reDoc').onclick=()=>importFromDoc();
function addRefMenu(){const n=docRefLines().length;openTool('refs');
 modal(`<h3>${T('Tambah rujukan')}</h3><div class="hub" style="grid-template-columns:1fr">
 ${n?`<button type="button" class="hubi" id="arDoc"><span class="hic">📋</span><span><b>${T('Ambil dari dokumen saya')}</b><small>${T('{n} rujukan dijumpai dalam senarai References anda',{n})}</small></span></button>`:''}
 <button type="button" class="hubi" id="arSearch"><span class="hic">🔎</span><span><b>${T('Cari jurnal atau buku')}</b><small>${T('Cari ikut topik, tambah dengan satu tekan')}</small></span></button>
 <button type="button" class="hubi" id="arImp"><span class="hic">⬇️</span><span><b>${T('Tampal DOI, ISBN atau fail')}</b><small>${T('Dari Mendeley, Zotero atau Google Scholar (BibTeX / RIS)')}</small></span></button>
 <button type="button" class="hubi" id="arMan"><span class="hic">✍️</span><span><b>${T('Isi sendiri')}</b><small>${T('Taip pengarang, tahun dan tajuk')}</small></span></button></div><button class="sbtn" id="arX" style="margin-top:10px">${T('Tutup')}</button>`,b=>{
 b.querySelector('#arX').onclick=closeModal;const d=b.querySelector('#arDoc');if(d)d.onclick=()=>{closeModal();importFromDoc()};
 b.querySelector('#arSearch').onclick=()=>{closeModal();openTool('search');setTimeout(()=>$('#sQ').focus(),200)};
 b.querySelector('#arImp').onclick=()=>{closeModal();$('#impBtn').click()};
 b.querySelector('#arMan').onclick=()=>{closeModal();$('#rId').value='';$('#refForm').reset?.();$('#refFormWrap').open=true;$('#refFormSum').textContent=T('Borang rujukan');setTimeout(()=>{$('#refForm').scrollIntoView({block:'start',behavior:'smooth'});$('#rAu').focus({preventScroll:true})},150)}})}
$('#addRefBtn').onclick=addRefMenu;
/* kotak Cara guna mengecil selepas tab dibuka 2 kali */
const _st2=showTab;showTab=function(t){_st2(t);const v=LS.get('am.tabv',{});v[t]=(v[t]||0)+1;LS.set('am.tabv',v);const hw=$('#p-'+t+' .howto');if(hw&&v[t]>=2&&!hw.dataset.kept)hw.classList.add('mini')};
document.addEventListener('click',e=>{const hw=e.target.closest('.howto.mini');if(hw){hw.classList.toggle('open')}});

/* ---------- buka assignment sendiri: mudah ditemui ---------- */
function openWord(){exitFocus();$('#openFile').click()}
$('#sideDup').onclick=()=>{$('#dupDoc').click();closeDrawers()};$('#sideDel').onclick=()=>{$('#delDoc').click();closeDrawers()};
$('#demoOpen').onclick=openWord;$('#demoTpl').onclick=()=>{exitFocus();$('#newDoc').click()};
function startChooser(){modal(`<h3>${T('Macam mana nak mula?')}</h3><p class="pnote">${T('Pilih satu. Anda boleh tukar bila-bila masa.')}</p><div class="hub" style="grid-template-columns:1fr">
 <button type="button" class="hubi big" id="scOpen"><span class="hic">📂</span><span><b>${T('Buka assignment saya')}</b><small>${T('Muat naik fail Word (.docx) yang dah ditulis, kemudian semak, sitasi dan baiki di sini')}</small></span></button>
 <button type="button" class="hubi big" id="scTpl"><span class="hic">🗂️</span><span><b>${T('Mula assignment baharu')}</b><small>${T('Tugasan, laporan, tesis atau halaman kosong, siap diformat')}</small></span></button>
 <button type="button" class="hubi big" id="scDemo"><span class="hic">✍️</span><span><b>${T('Cuba dokumen contoh dahulu')}</b><small>${T('Main-main dengan setiap alat tanpa risiko')}</small></span></button></div>
 <button type="button" class="sbtn" id="scTour" style="width:100%;margin-top:10px">👀 ${T('Tunjuk lawatan 1 minit dulu')}</button>`,b=>{b.querySelector('#scTour').onclick=()=>{closeModal();tour(0)};
 b.querySelector('#scOpen').onclick=()=>{closeModal();openWord()};b.querySelector('#scTpl').onclick=()=>{closeModal();setTimeout(()=>$('#newDoc').click(),50)};b.querySelector('#scDemo').onclick=closeModal})}
{const _te=tourEnd;tourEnd=function(){const first=tov&&!LS.get('am.start',0);_te();if(first){LS.set('am.start',1);setTimeout(startChooser,250)}}}
/* seret & lepas fail Word */
let dragN=0;const ov=$('#dropOv');const isFile=e=>[...(e.dataTransfer?.types||[])].includes('Files');
addEventListener('dragenter',e=>{if(!isFile(e)||$('#studio').hidden)return;e.preventDefault();dragN++;ov.hidden=false});
addEventListener('dragover',e=>{if(isFile(e)&&!$('#studio').hidden)e.preventDefault()});
addEventListener('dragleave',e=>{if(!isFile(e))return;dragN=Math.max(0,dragN-1);if(!dragN)ov.hidden=true});
addEventListener('drop',e=>{if(!isFile(e)||$('#studio').hidden)return;e.preventDefault();dragN=0;ov.hidden=true;const f=e.dataTransfer.files[0];if(!f)return;
 if(!/\.(docx|txt|md)$/i.test(f.name)){toast(T('Hanya fail Word (.docx) atau teks (.txt) boleh dibuka.'));return}
 const dt=new DataTransfer();dt.items.add(f);$('#openFile').files=dt.files;$('#openFile').dispatchEvent(new Event('change'))});

/* tip pilih ayat: tunjuk sehingga pengguna guna bar pilihan atau tutup */
function selHintShow(){$('#selHint').hidden=!!LS.get('am.selused',0)||!!doc?.demo}
$('#selHintX').onclick=()=>{LS.set('am.selused',1);selHintShow()};
selBar.querySelectorAll('[data-sa]').forEach(b=>b.addEventListener('click',()=>{if(!LS.get('am.selused',0)){LS.set('am.selused',1);selHintShow()}}));
selHintShow();

/* ---------- buat asal untuk semua tindakan app ---------- */
const hist=[];let progT=0,typeT=0,progUntil=0;
function snapDocHist(L){const now=Date.now();L=L===true;if(now<progUntil&&!L)return;hist.push({html:ed.innerHTML,t:now,l:L?layKeep():null});if(hist.length>40)hist.shift();progT=now;progUntil=now+150;
 const mine=hist[hist.length-1];setTimeout(()=>{if(hist[hist.length-1]!==mine)return;if(mine.html===ed.innerHTML&&(!mine.l||JSON.stringify(mine.l)===JSON.stringify(layKeep()))){hist.pop();progT=hist.length?hist[hist.length-1].t:0;return}const tt=document.querySelector('.toast');if(tt&&!tt.querySelector('.tundo')){const m=tt.querySelector('span')?.textContent||tt.textContent;toast(m,true)}},300)}
window.AM_SNAP=snapDocHist;
ed.addEventListener('input',()=>{if(Date.now()>progUntil)typeT=Date.now()});
function appUndo(){if(!hist.length)return false;const h=hist.pop();ed.innerHTML=h.html;if(h.l){LAYK.forEach(k=>{if(h.l[k]===undefined)delete doc[k];else doc[k]=h.l[k]});applyLayout();$('#citeStyle').value=doc.style||'apa'}progT=hist.length?hist[hist.length-1].t:0;changed();typeT=0;if(typeof renderCites==='function')refresh();toast(T('Dibuat asal'));return true}
window.AM_UNDO=appUndo;
function smartUndo(){if(hist.length&&progT>=typeT)return appUndo();restore();document.execCommand('undo',false,null);changed();return true}
{const ub=document.querySelector('[data-cmd="undo"]');if(ub)ub.onclick=()=>smartUndo()}
ed.addEventListener('beforeinput',e=>{if(!/^deleteContent/.test(e.inputType))return;const s=getSelection();if(!s.rangeCount)return;const n=s.anchorNode,cap=(n&&(n.nodeType===1?n:n.parentElement))?.closest?.('.cap');if(!cap||!ed.contains(cap))return;
 const rest=[...cap.childNodes].filter(x=>!(x.classList&&x.classList.contains('capn'))).map(x=>x.textContent).join('').replace(/\u00a0/g,' ').trim();if(rest)return;
 e.preventDefault();snapDocHist();const prev=cap.previousElementSibling;cap.remove();if(prev&&prev.tagName==='P'){const r=document.createRange();r.selectNodeContents(prev);r.collapse(false);s.removeAllRanges();s.addRange(r)}changed()});
ed.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='z'&&hist.length&&progT>=typeT){e.preventDefault();appUndo()}});
{const b0=beginMark;beginMark=function(c){snapDocHist();return b0(c)};
 const c0=cite;cite=function(...a){snapDocHist();return c0.apply(this,a)};
 const m0=moveH;moveH=function(...a){snapDocHist();return m0.apply(this,a)};
 const ac0=addCaption;addCaption=function(k){snapDocHist();const r=ac0(k);const c=[...ed.querySelectorAll('.cap')].pop();toast(T('{k} ditambah. Tekan Buat asal jika tersilap.',{k:T('Kapsyen')}),true);return r};
 const ol0=olSnap;olSnap=function(){snapDocHist();return ol0()};
 const it0=$('#insTable').onclick;$('#insTable').onclick=()=>{it0();toast(T('Jadual ditambah. Tekan Buat asal jika tersilap.'),true)}}

/* ---------- Semak ejaan (proofread) ---------- */
const BMR=[['dimana','di mana'],['disini','di sini'],['disana','di sana'],['disitu','di situ'],['kemana','ke mana'],['kesini','ke sini'],['kesana','ke sana'],['diatas','di atas'],['dibawah','di bawah'],['didalam','di dalam'],['diluar','di luar'],['diantara','di antara'],['disamping','di samping'],['disebalik','di sebalik'],['dihadapan','di hadapan'],['dibelakang','di belakang'],['keatas','ke atas'],['kebawah','ke bawah'],['kedalam','ke dalam'],['keluar negara','ke luar negara'],['samada','sama ada'],['walaubagaimanapun','walau bagaimanapun'],['dari pada','daripada'],['ke pada','kepada'],['di kalangan','dalam kalangan'],['kerna','kerana'],['mengunakan','menggunakan'],['pengunaan','penggunaan'],['mengambarkan','menggambarkan'],['mengalakkan','menggalakkan'],['menggunakkan','menggunakan'],['tekhnologi','teknologi'],['teknolgi','teknologi'],['sistim','sistem'],['analisa','analisis'],['kwaliti','kualiti'],['aktivity','aktiviti'],['obektif','objektif'],['merupakan adalah','merupakan'],['mempengaruh ','mempengaruhi '],['berkesanan','keberkesanan'],['diri sendir ','diri sendiri '],['sebahagain','sebahagian'],['kepentigan','kepentingan'],['pengetahuian','pengetahuan']].filter(([a,b])=>a!==b);
const mkRe=w=>new RegExp('(?<![\\p{L}])'+w.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,'\\s+')+'(?![\\p{L}])','giu');
const caseLike=(src,r)=>src[0]===src[0].toUpperCase()&&src[0]!==src[0].toLowerCase()?r[0].toUpperCase()+r.slice(1):r;
const isEn=t=>{const w=(t.toLowerCase().match(/\p{L}+/gu)||[]);if(w.length<6)return false;const en=w.filter(x=>/^(the|and|of|to|in|is|are|that|this|for|with|as|on|by|be|it|which|from|can|has|have|was|were)$/.test(x)).length,ms=w.filter(x=>/^(yang|dan|di|untuk|dalam|ini|itu|dengan|adalah|kepada|pada|tidak|ke|oleh|akan|telah|boleh|juga)$/.test(x)).length;return en>ms*1.5&&en/w.length>.06};
let prItems=[];
function shiftAt(L,x){const d=x.rep.length-x.err.length;L.forEach(y=>{if(y!==x&&y.p===x.p&&y.at>x.at)y.at+=d})}
/* perkataan fungsi yang berulang = tersilap taip; selain itu dalam BM ia kata ganda yang tertinggal sempang */
const FUNGSI=/^(yang|dan|di|ke|dari|daripada|untuk|dengan|dalam|pada|kepada|adalah|ialah|ini|itu|oleh|akan|telah|boleh|tidak|atau|juga|the|a|an|and|of|to|in|is|are|was|were|that|this|for|with|on|by|be|it|or|as|at|from)$/i;
function prRender(){const el=$('#prList');const fixable=prItems.filter(x=>x.rep!=null);
 $('#prSum').innerHTML=prItems.length?`<div class="row" style="justify-content:space-between;align-items:center;margin:10px 0"><b>${T('{n} cadangan ditemui',{n:prItems.length})}</b>${fixable.length>1?`<button class="sbtn sm pri" type="button" id="prAll">${T('Betulkan semua ({n})',{n:fixable.length})}</button>`:''}</div>`:`<div class="natok">✓ ${T('Tiada kesilapan ejaan atau tatabahasa ditemui.')}</div>`;
 el.innerHTML=prItems.map((x,i)=>`<div class="item"><span class="tag">${T(x.k)}</span><q>${esc(x.ctx)}</q><div>${esc(x.msg)}${x.rep!=null&&!x.hide?` → <b>${esc(x.rep||T('(buang)'))}</b>`:''}</div><div class="row" style="margin-top:6px"><button class="sbtn sm" data-prl="${i}">${T('Lihat')}</button>${x.rep!=null?`<button class="sbtn sm pri" data-prf="${i}">${T('Betulkan')}</button>`:''}</div></div>`).join('');
 el.querySelectorAll('[data-prl]').forEach(b=>b.onclick=()=>{const x=prItems[b.dataset.prl];closeDrawers();x.p.scrollIntoView({behavior:'smooth',block:'center'});x.p.classList.add('amflash');setTimeout(()=>x.p.classList.remove('amflash'),3200)});
 el.querySelectorAll('[data-prf]').forEach(b=>b.onclick=()=>{const x=prItems[b.dataset.prf];if(applyExact(x.p,x.err,x.rep,x.at)){shiftAt(prItems,x);prItems.splice(b.dataset.prf,1);changed();prRender();toast(T('Dibetulkan'))}else toast(T('Teks itu sudah berubah. Semak semula.'))});
 const all=$('#prAll');if(all)all.onclick=()=>{let n=0;const done=new Set();[...prItems].sort((a,b)=>b.at-a.at).forEach(x=>{if(x.rep!=null&&applyExact(x.p,x.err,x.rep,x.at)){n++;done.add(x);shiftAt(prItems,x)}});changed();prItems=prItems.filter(x=>!done.has(x));prRender();toast(T('{n} pembetulan dibuat',{n}))}}
function prChecklist(){const out=[],refIds=new Set(doc.refs.map(r=>r.id)),citedIds=new Set();
 const PH=['Nama · No. matrik · Kursus','Name · Matric no. · Course','Tulis kapsyen di sini','Write the caption here','Teruskan hujah anda di sini','Continue your argument here'];
 leafs().forEach(p=>{const t=p.textContent;PH.forEach(ph=>{if(t.includes(ph))out.push({p,msg:T('Teks templat belum diganti: "{t}"',{t:ph})})})});
 docSections().filter(s=>s.h&&s.el&&!words(secText(s)).length).forEach(s=>{const nx=s.el.nextElementSibling;if(!nx||!/^H[23]$/.test(nx.tagName)||s.lvl===3)out.push({p:s.el,msg:T('Bahagian masih kosong: "{t}"',{t:s.h})})});
 ed.querySelectorAll('.cite').forEach(c=>(c.dataset.ids||'').split(',').filter(Boolean).forEach(id=>{citedIds.add(id);if(!refIds.has(id))out.push({p:c,msg:T('Sitasi ini tiada dalam senarai rujukan (rujukan mungkin dipadam)')})}));
 doc.refs.filter(r=>!citedIds.has(r.id)).forEach(r=>out.push({msg:T('Rujukan belum disitasi dalam teks: {t}',{t:(r.authors||r.title||'').split(';')[0]+(r.year?` (${r.year})`:'')})}));
 if(!doc.refs.length)out.push({msg:T('Belum ada rujukan. Kebanyakan assignment perlukan sekurang-kurangnya beberapa sumber.')});
 $('#prCheck').innerHTML=out.length?out.map((x,i)=>`<div class="item"><span class="tag warn">${T('Semak')}</span><div>${esc(x.msg)}</div>${x.p?`<div class="row" style="margin-top:6px"><button class="sbtn sm" data-pcl="${i}">${T('Lihat')}</button></div>`:''}</div>`).join(''):`<div class="natok">✓ ${T('Semua nampak lengkap. Sedia untuk dihantar!')}</div>`;
 $('#prCheck').querySelectorAll('[data-pcl]').forEach(b=>b.onclick=()=>{const p=out[b.dataset.pcl].p;closeDrawers();p.scrollIntoView({behavior:'smooth',block:'center'});const el=p.classList.contains('cite')?p:p;el.classList.add(p.classList.contains('cite')?'flash':'amflash');setTimeout(()=>el.classList.remove('flash','amflash'),3200)})}
$('#prRun').onclick=async()=>{const btn=$('#prRun');btn.disabled=true;btn.textContent=T('Menyemak…');prItems=[];
 const blocks=leafs().filter(p=>!p.closest('.toc')&&p.textContent.trim());
 blocks.forEach(p=>{const t=p.textContent;
  BMR.forEach(([w,r])=>{const re=mkRe(w);let m;while(m=re.exec(t))prItems.push({k:'Ejaan',p,at:m.index,err:m[0],rep:caseLike(m[0],r),msg:T('Ejaan baku'),ctx:t.slice(Math.max(0,m.index-30),m.index+m[0].length+30)})});
  let m;const r1=/[^\s\u00a0] {2,}(?=\S)/g;while(m=r1.exec(t))prItems.push({k:'Tanda baca',p,at:m.index,err:m[0],rep:m[0][0]+' ',hide:1,msg:T('Jarak berganda'),ctx:t.slice(Math.max(0,m.index-25),m.index+30)});
  const r2=/(\p{L}) +([,.;:!?])(?=\s|$)/gu;while(m=r2.exec(t))prItems.push({k:'Tanda baca',p,at:m.index,err:m[0],rep:m[1]+m[2],msg:T('Jarak sebelum tanda baca'),ctx:t.slice(Math.max(0,m.index-25),m.index+30)});
  const r2b=/(\p{L}) +([,;:])(?=\p{L})/gu;while(m=r2b.exec(t))prItems.push({k:'Tanda baca',p,at:m.index,err:m[0],rep:m[1]+m[2]+' ',hide:1,msg:T('Jarak sebelum tanda baca'),ctx:t.slice(Math.max(0,m.index-25),m.index+30)});
  const r3=/(\p{L})([,;])(\p{L})/gu;while(m=r3.exec(t))prItems.push({k:'Tanda baca',p,at:m.index,err:m[0],rep:m[1]+m[2]+' '+m[3],msg:T('Tiada jarak selepas koma'),ctx:t.slice(Math.max(0,m.index-25),m.index+30)});
  const r4=/(?<![\p{L}])(\p{L}{2,})\s+\1(?![\p{L}])/giu;while(m=r4.exec(t))if(!/^(\p{L}+)\s+\1$/u.test(m[0])||m[1].toLowerCase()!=='had'){const ganda=!FUNGSI.test(m[1])&&!isEn(t);prItems.push({k:ganda?'Ejaan':'Ulang',p,at:m.index,err:m[0],rep:ganda?m[0].replace(/\s+/,'-'):m[1],msg:T(ganda?'Kata ganda perlu tanda sempang':'Perkataan berulang'),ctx:t.slice(Math.max(0,m.index-25),m.index+m[0].length+25)})}});
 const enBlocks=blocks.filter(p=>isEn(p.textContent));let ltNote='';
 if(enBlocks.length){let text='',map=[];for(const p of enBlocks){const t=p.textContent;if(text.length+t.length>18000)break;map.push({p,start:text.length,end:text.length+t.length});text+=t+'\n\n'}
  try{const r=await fetch('https://api.languagetool.org/v2/check',{method:'POST',body:new URLSearchParams({text,language:'en-GB'})});if(!r.ok)throw 0;const j=await r.json();
   (j.matches||[]).slice(0,80).forEach(mm=>{const e=map.find(x=>mm.offset>=x.start&&mm.offset<x.end);if(!e)return;const err=text.substr(mm.offset,mm.length),rp=mm.replacements?.[0]?.value;if(!err.trim())return;prItems.push({k:'Grammar',p:e.p,err,rep:rp??null,at:mm.offset-e.start,msg:mm.message,ctx:mm.context?.text||err})})}
  catch(e){ltNote=T('Semakan English tidak dapat dihubungi sekarang. Bahasa Melayu tetap disemak.')}}
 prRender();if(ltNote)$('#prSum').insertAdjacentHTML('beforeend',`<p class="pnote">${ltNote}</p>`);prChecklist();btn.disabled=false;btn.textContent=T('🔍 Semak seluruh dokumen')};
$('#prAi').onmousedown=e=>e.preventDefault();
$('#prAi').onclick=()=>{let tx='',r=null;if(savedRange&&!savedRange.collapsed&&ed.contains(savedRange.startContainer)){tx=savedRange.toString();r=savedRange.cloneRange()}
 else{const s=caretSection();if(s)tx=s.items.filter(i=>i.k==='p'||i.k==='li').map(i=>i.t).join('\n\n')}
 if(!tx.trim()){toast(T('Pilih bahagian dalam dokumen dahulu, atau tekan di dalam satu bahagian.'));return}
 showTab('reph');rpRange=r;$('#rpIn').value=tx;$('#rpTone').value='proof';buildPrompt();toast(T('Sedia. Tekan satu AI (langkah 2), kemudian Tampal & Ganti.'))};
TABDESC.proof='Semak ejaan, tatabahasa dan tanda baca, serta senarai semak sebelum hantar.';

/* ---------- Nilai: deep scan & penilaian rubrik ---------- */
function deepScan(){const F=[],secs=docSections(),text=docText(),total=words(text).length,a=analyze(text),yr=new Date().getFullYear();
 const add=(cat,sev,msg,el,act)=>F.push({cat,sev,msg,el,act});
 const hs=secs.filter(s=>s.h);
 // struktur
 if(total<150)add('s',3,T('Assignment masih pendek ({n} perkataan).',{n:total}));
 if(hs.length<2)add('s',2,T('Tiada struktur tajuk yang jelas. Guna Tajuk 1 untuk setiap bahagian, atau mula dengan templat.'),null,['tpl',T('Templat')]);
 else{if(!hs.some(s=>/pengenalan|introduction|latar belakang|background|abstrak|abstract/i.test(s.h)))add('s',2,T('Tiada bahagian Pengenalan.'));
  if(!hs.some(s=>/kesimpulan|conclusion|rumusan|penutup|summary/i.test(s.h)))add('s',2,T('Tiada bahagian Kesimpulan.'))}
 hs.forEach((s,i)=>{let n=words(secText(s)).length;if(s.lvl===2)for(let j=i+1;j<hs.length&&hs[j].lvl===3;j++)n+=words(secText(hs[j])).length;
  const hasSub=s.lvl===2&&hs[i+1]?.lvl===3;if(!n&&!hasSub)add('s',3,T('Bahagian kosong: "{t}"',{t:s.h}),s.el);
  const w=(s.el?.dataset.w||'').split('-').map(Number);if(n&&w.length===2&&w[1]){if(n<w[0])add('s',1,T('"{t}" pendek: {n} daripada sasaran {a}–{b} perkataan.',{t:s.h,n,a:w[0],b:w[1]}),s.el,['idea',T('Idea seterusnya')]);else if(n>w[1]*1.3)add('s',1,T('"{t}" panjang: {n} perkataan (sasaran {a}–{b}).',{t:s.h,n,a:w[0],b:w[1]}),s.el)}});
 // sitasi & rujukan
 const cites=[...ed.querySelectorAll('.cite')],ids=new Set(doc.refs.map(r=>r.id)),cited=new Set();cites.forEach(c=>(c.dataset.ids||'').split(',').filter(Boolean).forEach(x=>cited.add(x)));
 if(!doc.refs.length){const dl=docRefLines().length;add('c',3,dl?T('Senarai rujukan dalam dokumen ({n}) belum dimasukkan ke AssignMate. Masukkan supaya sitasi dan gaya rujukan boleh diurus.',{n:dl}):T('Tiada rujukan langsung.'),null,['refs',T('Tambah rujukan')])}
 else{if(doc.refs.length<3&&total>800)add('c',2,T('Hanya {n} rujukan untuk {w} perkataan. Tambah lebih banyak sumber.',{n:doc.refs.length,w:total}),null,['search',T('Cari')]);
  if(!cites.length)add('c',3,T('Ada rujukan, tetapi tiada sitasi dalam teks.'),null,['refs',T('Rujukan')]);
  const un=doc.refs.filter(r=>!cited.has(r.id));if(un.length&&cites.length)add('c',2,T('{n} rujukan belum disitasi dalam teks.',{n:un.length}),null,['refs',T('Rujukan')]);
  const ys=doc.refs.map(r=>parseInt(r.year)).filter(Boolean);if(ys.length>=3){const pct=Math.round(ys.filter(y=>y>=yr-5).length/ys.length*100);if(pct<50)add('c',1,T('Hanya {p}% rujukan dari 5 tahun terakhir. Tambah sumber terkini.',{p:pct}),null,['search',T('Cari')])}}
 cites.filter(c=>(c.dataset.ids||'').split(',').some(x=>x&&!ids.has(x))).slice(0,3).forEach(c=>add('c',3,T('Sitasi tanpa rujukan (rujukan mungkin dipadam).'),c));
 let nc=0;secs.forEach(s=>{if(!s.h||/pengenalan|introduction|abstrak|abstract|kesimpulan|conclusion|kata kunci|keywords|objektif|objective/i.test(s.h))return;
  (s.el?[...(function*(){for(let n=s.el.nextElementSibling;n&&!/^H[1-3]$/.test(n.tagName);n=n.nextElementSibling)if(n.tagName==='P')yield n})()]:[]).forEach(p=>{if(nc<3&&words(p.textContent).length>=80&&!p.querySelector('.cite')&&!/\([^()]*\b(19|20)\d{2}[a-z]?\)|\p{Lu}[\p{L}'’-]+(\s+et al\.?|\s+(and|&|dan)\s+\p{Lu}[\p{L}'’-]+)?\s*\((19|20)\d{2}[a-z]?\)/u.test(p.textContent)){nc++;add('c',1,T('Perenggan panjang tanpa sitasi. Sokong dengan sumber.'),p,['refs',T('Sitasi')])}})});
 // bahasa
 let sp=0;leafs().forEach(p=>{const t=p.textContent;BMR.forEach(([w])=>{const m=t.match(mkRe(w));if(m)sp+=m.length});sp+=(t.match(/[^\s\u00a0] {2,}(?=\S)/g)||[]).length+(t.match(/(\p{L}) +([,.;:!?])(?=\s|$)/gu)||[]).length+(t.match(/(\p{L})([,;])(\p{L})/gu)||[]).length});
 if(sp)add('b',2,T('{n} kesilapan ejaan atau tanda baca.',{n:sp}),null,['proof',T('Semak ejaan')]);
 if(a.hits)add('b',a.hits>=5?2:1,T('{n} frasa klise dijumpai.',{n:a.hits}),null,['nat',T('Buang klise')]);
 if(a.score!=null&&a.score>=35)add('b',a.score>=60?2:1,T('Skor gaya AI {s}/100. Pelbagaikan ayat supaya lebih semula jadi.',{s:a.score}),null,['ai',T('Semak AI')]);
 const sents=text.split(/(?<=[.!?])\s+|\n+/).filter(s=>words(s).length>40).length;if(sents)add('b',1,T('{n} ayat sangat panjang (lebih 40 perkataan).',{n:sents}),null,['sug',T('Cadangan')]);
 // kebolehbacaan
 if(a.mean>28)add('r',1,T('Purata ayat {n} perkataan. Cuba pendekkan kepada 15 hingga 25.',{n:Math.round(a.mean)}));
 let lp=0;leafs().forEach(p=>{if(p.tagName==='P'&&words(p.textContent).length>200&&lp<2){lp++;add('r',1,T('Perenggan terlalu panjang (lebih 200 perkataan). Pecahkan kepada dua.'),p)}});
 const PHT=['Nama · No. matrik · Kursus','Name · Matric no. · Course','Tulis kapsyen di sini','Write the caption here','Teruskan hujah anda di sini','Continue your argument here'];
 leafs().forEach(p=>{const t=p.textContent;PHT.forEach(x=>{if(t.includes(x))add('s',2,T('Teks templat belum diganti: "{t}"',{t:x}),p)})});
 const score=Math.max(0,100-F.reduce((s,f)=>s+({3:15,2:7,1:3})[f.sev],0));return{F,score,total,refs:doc.refs.length,cites:cites.length,ai:a.score}}
function evRender(){const R=deepScan(),F=R.F,lbl=R.score>=85?['ok',T('Sedia untuk dihantar')]:R.score>=65?['mid',T('Hampir siap')]:['bad',T('Perlu lebih kerja')];
 const CAT={s:T('Struktur'),c:T('Sitasi & rujukan'),b:T('Bahasa'),r:T('Kebolehbacaan')};
 const item=(f,i)=>`<div class="item"><span class="tag ${f.sev===3?'bad':f.sev===2?'warn':''}">${f.sev===3?T('Penting'):f.sev===2?T('Sederhana'):T('Kecil')}</span><div>${esc(f.msg)}</div>${f.el||f.act?`<div class="row" style="margin-top:6px">${f.el?`<button class="sbtn sm" data-evl="${i}">${T('Lihat')}</button>`:''}${f.act?`<button class="sbtn sm pri" data-eva="${i}">${esc(f.act[1])} →</button>`:''}</div>`:''}</div>`;
 const top=[...F].map((f,i)=>({f,i})).sort((x,y)=>y.f.sev-x.f.sev).slice(0,3);
 $('#evRep').innerHTML=`<div class="evscore ${lbl[0]}"><b>${R.score}</b><span>/100</span><div><strong>${lbl[1]}</strong><small>${T('{w} perkataan · {r} rujukan · {c} sitasi',{w:R.total,r:R.refs,c:R.cites})}</small></div></div>
  <p class="pnote">${T('Skor kesediaan ini dikira oleh AssignMate berdasarkan struktur, sitasi dan bahasa. Ia bukan markah pensyarah atau keputusan Turnitin.')}</p>
  ${F.length?`<h4>${T('3 perkara paling penting')}</h4>${top.map(({f,i})=>item(f,i)).join('')}`:`<div class="natok">✓ ${T('Tiada isu ditemui. Bagus!')}</div>`}
  ${Object.entries(CAT).map(([k,n])=>{const L=F.map((f,i)=>({f,i})).filter(x=>x.f.cat===k);return`<details class="evcat"${L.some(x=>x.f.sev===3)?' open':''}><summary><span>${n}</span>${L.length?`<span class="tag warn">${L.length}</span>`:`<span class="tag ok">✓</span>`}</summary>${L.map(({f,i})=>item(f,i)).join('')||`<p class="pnote">${T('Tiada isu.')}</p>`}</details>`}).join('')}`;
 $$('[data-evl]').forEach(b=>b.onclick=()=>{const f=F[b.dataset.evl];closeDrawers();f.el.scrollIntoView({behavior:'smooth',block:'center'});const c=f.el.classList.contains('cite')?'flash':'amflash';f.el.classList.add(c);setTimeout(()=>f.el.classList.remove(c),3200)});
 $$('[data-eva]').forEach(b=>b.onclick=()=>{const f=F[b.dataset.eva],a=f.act[0];if(a==='refs'&&!doc.refs.length){addRefMenu();return}if(a==='refs'&&f.el&&f.el.tagName==='P'){const w=document.createTreeWalker(f.el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('[contenteditable="false"]')?2:1});let last=null,n;while(n=w.nextNode())if(n.data.trim())last=n;const r=document.createRange();if(last){let o=last.data.length;while(o>0&&/\s/.test(last.data[o-1]))o--;r.setStart(last,o);r.collapse(true)}else{r.selectNodeContents(f.el);r.collapse(false)}f.el.scrollIntoView({block:'center'});pickRef(r);return}if(a==='tpl')$('#tplBtn').click();else{openTool(a);if(a==='proof')setTimeout(()=>$('#prRun').click(),150)}})}
$('#evScan').onclick=()=>{evRender();toast(T('Deep scan siap.'))};
$('#evQ').addEventListener('input',()=>{doc.brief=$('#evQ').value;changed()});$('#evRub').addEventListener('input',()=>{doc.rubric=$('#evRub').value;changed()});
function evPrompt(){const t=docText();if(words(t).length<30)return'';const en=$('#evLang').value==='en',lv=$('#evLvl').value,rub=$('#evRub').value.trim(),q=($('#evQ').value||doc.brief||'').trim();
 const L=en?{diploma:'diploma',ijazah:'undergraduate',sarjana:"master's"}[lv]:{diploma:'diploma',ijazah:'ijazah sarjana muda',sarjana:'sarjana'}[lv];
 const body=clip(t,14000);
 return en?`You are a fair and constructive ${L} lecturer. Evaluate the assignment below. ${rub?`Use this rubric:\n${clip(rub,2000)}`:'Use these general criteria, each out of 20: Content and understanding, Structure and organisation, Argument and evidence, Language and style, Citations and references.'}\nFor each criterion give: an estimated mark, 1 to 2 strengths, 1 to 2 weaknesses with a short example from the text, and 2 concrete ways to raise the mark. Then give an estimated total and the 3 most important things to fix first. Do not rewrite the assignment. State that this is only an estimate. Answer in English.\n\n${q?`Assignment question: ${clip(q,800)}\n\n`:''}Number of references: ${doc.refs.length}\n\nAssignment:\n${body}`
  :`Anda pensyarah ${L} yang adil dan membina. Nilai assignment di bawah. ${rub?`Guna rubrik ini:\n${clip(rub,2000)}`:'Guna kriteria umum ini, setiap satu daripada 20: Isi dan kefahaman, Struktur dan organisasi, Hujah dan bukti, Bahasa dan gaya, Sitasi dan rujukan.'}\nUntuk setiap kriteria beri: anggaran markah, 1 hingga 2 kekuatan, 1 hingga 2 kelemahan dengan contoh ringkas dari teks, dan 2 cara konkrit untuk naikkan markah. Kemudian beri anggaran jumlah markah dan 3 perkara paling penting untuk dibaiki dahulu. Jangan tulis semula assignment. Nyatakan bahawa ini hanya anggaran. Jawab dalam Bahasa Melayu.\n\n${q?`Soalan tugasan: ${clip(q,800)}\n\n`:''}Bilangan rujukan: ${doc.refs.length}\n\nAssignment:\n${body}`}
wireAI('aiEv',evPrompt,'Tulis sekurang-kurangnya beberapa perenggan dahulu');wireCopy('#evCopy',evPrompt,'Tulis sekurang-kurangnya beberapa perenggan dahulu');
TABDESC.eval='Deep scan seluruh assignment dan penilaian ikut rubrik pensyarah, sebelum hantar.';
{const _s3=showTab;showTab=function(t){_s3(t);if(t==='eval'){$('#evQ').value=doc.brief||'';$('#evRub').value=doc.rubric||''}}}

/* ---------- terjemah seluruh dokumen ---------- */
function trBlocks(){return leafs().filter(p=>!p.closest('.toc')&&p.textContent.trim())}
function trPrompt(){const B=trBlocks();if(!B.length)return'';const to=$('#trTo').value==='en';
 const body=B.map((p,i)=>`[[${i+1}]] ${p.textContent.replace(/\s+/g,' ').trim()}`).join('\n');
 return lang==='en'?`Translate each numbered line below into ${to?'English':'Malay (Bahasa Melayu)'} for a university assignment. Keep every marker such as [[1]] at the start of its line, one line per marker, in the same order. Keep the meaning, an academic tone, all numbers and in-text citations in brackets exactly as they are. Return only the translated lines.\n\n${body}`
  :`Terjemah setiap baris bernombor di bawah ke ${to?'Bahasa Inggeris':'Bahasa Melayu'} untuk assignment universiti. Kekalkan setiap penanda seperti [[1]] di awal barisnya, satu baris untuk setiap penanda, dalam susunan yang sama. Kekalkan maksud, nada akademik, semua nombor dan sitasi dalam kurungan sama seperti asal. Beri hanya baris yang telah diterjemah.\n\n${body}`}
wireAI('aiTr',trPrompt,'Dokumen masih kosong');
$('#trPaste').onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(e){}t=(t||'').trim();
 if(!t){toast(T('Tak dapat baca jawapan yang disalin. Salin jawapan AI dahulu, kemudian cuba lagi.'));return}
 const M={};t.split(/\r?\n/).forEach(l=>{const m=l.match(/^\s*\[\[(\d+)\]\]\s*(.*)$/);if(m)M[+m[1]]=(M[+m[1]]?M[+m[1]]+' ':'')+m[2].trim()});
 const keys=Object.keys(M);if(!keys.length){toast(/\[\[1\]\]/.test(t)?T('Yang disalin masih arahan, bukan jawapan AI.'):T('Format jawapan tidak dikenali. Pastikan setiap baris bermula dengan penanda seperti [[1]].'));return}
 const src=trBlocks(),cnt=src.length;save();const d=JSON.parse(JSON.stringify(doc));d.id=uid();delete d.base;d.title=(doc.title||'')+($('#trTo').value==='en'?' (English)':' (Bahasa Melayu)');d.updated=Date.now();d.demo=false;docs.push(d);load(d);
 const B=trBlocks();let n=0;B.forEach((p,i)=>{const v=M[i+1];if(v==null)return;const cm=citeMap(p);p.textContent=v;relinkCites(cm,p);p.classList.add('amflash');setTimeout(()=>p.classList.remove('amflash'),3200);n++});
 changed();save(true);renderDocs();closeDrawers();toast(T('Salinan terjemahan dibuat: {n} daripada {c} bahagian diterjemah. Dokumen asal tidak berubah.',{n,c:cnt}))};

/* ---------- skrip pembentangan ---------- */
function scPrompt(){const L=slideList();if(L.length<2)return'';const en=$('#scLang').value==='en',min=+$('#scMin').value,tone=$('#scTone').value,wpm=130,tw=min*wpm;
 const list=L.map((s,i)=>`SLIDE ${i+1}: ${s.t}${s.table?' [jadual]':s.img?' [gambar]':''}${(s.b||[]).filter(Boolean).length?'\n'+(s.b||[]).filter(Boolean).slice(0,6).map(x=>'- '+x).join('\n'):''}`).join('\n\n');
 const ctx=clip(docSections().map(x=>(x.h?`## ${x.h}\n`:'')+secText(x)).join('\n\n'),8000);
 return en?`Write a spoken presentation script for the ${L.length} slides below. The whole talk must last about ${min} minutes (about ${tw} words in total, ${wpm} words per minute). Style: ${tone==='formal'?'formal and academic':'relaxed but polite, like talking to classmates'}. For each slide write what the presenter says, in short natural spoken sentences, with a smooth transition to the next slide. Slide 1 opens with a hook and introduces the topic; the last slide closes strongly. Use only the content of my assignment below; do not invent facts. Mention sources naturally, for example "according to Roediger and Karpicke (2006)". Answer in English, in exactly this format:\n\nSLIDE 1:\n[script]\n\nSLIDE 2:\n[script]\n\n... then at the end:\n\nQUESTIONS:\n- Question? Short answer.\n(5 likely audience or lecturer questions)\n\nSlides:\n${list}\n\nAssignment (for content):\n${ctx}`
  :`Tulis skrip pembentangan untuk dicakap bagi ${L.length} slide di bawah. Keseluruhan pembentangan mesti lebih kurang ${min} minit (lebih kurang ${tw} patah perkataan semuanya, ${wpm} patah perkataan seminit). Gaya: ${tone==='formal'?'formal dan akademik':'santai tetapi sopan, seperti bercakap dengan rakan sekelas'}. Bagi setiap slide, tulis apa yang pembentang cakap, dalam ayat lisan yang pendek dan semula jadi, dengan peralihan yang lancar ke slide seterusnya. Slide 1 dibuka dengan ayat yang menarik perhatian dan memperkenalkan topik; slide terakhir ditutup dengan kuat. Guna isi assignment saya di bawah sahaja; jangan reka fakta. Sebut sumber secara semula jadi, contohnya "menurut Roediger dan Karpicke (2006)". Jawab dalam Bahasa Melayu, ikut format ini:\n\nSLIDE 1:\n[skrip]\n\nSLIDE 2:\n[skrip]\n\n... kemudian di hujung:\n\nSOALAN:\n- Soalan? Jawapan ringkas.\n(5 soalan yang mungkin ditanya penonton atau pensyarah)\n\nSlide:\n${list}\n\nAssignment (untuk isi):\n${ctx}`}
wireAI('aiScr',scPrompt,'Dokumen masih kosong');
function parseScript(t){const out={slides:{},qa:''};let cur=null,inQ=false;t.split(/\r?\n/).forEach(l=>{const raw=l.replace(/\*\*/g,'').trim();const m=raw.match(/^#*\s*(?:slide|slaid)\s*(\d+)\s*[:.\-–—)]?\s*(.*)$/i);
 if(m){cur=+m[1];inQ=false;out.slides[cur]=(m[2]&&!/^\[/.test(m[2])&&m[2].length>40?m[2]+'\n':'');return}
 if(/^#*\s*(soalan|questions|q\s*&\s*a|soal jawab)\b.*:?$/i.test(raw)){inQ=true;cur=null;return}
 if(inQ){if(raw)out.qa+=raw+'\n';return}if(cur!=null&&raw&&!/^(skrip|script)\s*:?$/i.test(raw))out.slides[cur]+=raw.replace(/^(skrip|script)\s*:\s*/i,'')+'\n'});
 Object.keys(out.slides).forEach(k=>{out.slides[k]=out.slides[k].trim();if(!out.slides[k])delete out.slides[k]});out.qa=out.qa.trim();return out}
const secs2=n=>{const m=Math.floor(n/60),s=Math.round(n%60);return m?`${m}m ${String(s).padStart(2,'0')}s`:`${s}s`};
function scRender(){const S=doc.script;if(!S||!Object.keys(S.slides||{}).length){$('#scView').innerHTML='';return}const L=slideList();let tot=0;
 const rows=L.map((s,i)=>{const t=S.slides[i+1]||'',sec=words(t).length/130*60;tot+=sec;return`<details class="evcat"><summary><span>${i+1}. ${esc(s.t.slice(0,48))}</span><span class="tag ${t?'ok':'warn'}">${t?secs2(sec):T('tiada skrip')}</span></summary>${t?`<p class="scrip">${esc(t)}</p>`:''}</details>`}).join('');
 const target=(S.min||+$('#scMin').value)*60,diff=tot-target,stat=Math.abs(diff)<=target*.15?['ok',T('Tepat masa')]:diff>0?['warn',T('Terlebih masa')]:['warn',T('Terlalu pendek')];
 $('#scView').innerHTML=`<div class="evscore ${stat[0]==='ok'?'ok':'mid'}" style="margin-top:12px"><b style="font-size:26px">${secs2(tot)}</b><div><strong>${stat[1]}</strong><small>${T('Sasaran {m} minit · anggaran 130 perkataan seminit',{m:Math.round(target/60)})}</small></div></div>${rows}${S.qa?`<details class="evcat"><summary><span>${T('Soalan yang mungkin ditanya')}</span><span class="tag ok">Q&amp;A</span></summary><p class="scrip">${esc(S.qa)}</p></details>`:''}
 <div class="row" style="margin-top:8px"><button class="sbtn sm pri" type="button" id="scDoc">⬇️ ${T('Muat turun skrip (Word)')}</button><button class="sbtn sm" type="button" id="scCopy">${T('Salin skrip')}</button><button class="sbtn sm" type="button" id="scDel">${T('Buang skrip')}</button></div>`;
 const plain=()=>L.map((s,i)=>`${T('Slide')} ${i+1}: ${s.t}\n${S.slides[i+1]||''}`).join('\n\n')+(S.qa?`\n\n${T('Soalan yang mungkin ditanya')}\n${S.qa}`:'');
 $('#scCopy').onclick=async()=>{try{await navigator.clipboard.writeText(plain());toast(T('Skrip disalin.'))}catch(e){toast(T('Tidak dapat menyalin.'))}};
 $('#scDel').onclick=()=>{delete doc.script;changed();scRender();toast(T('Skrip dibuang.'))};
 $('#scDoc').onclick=async()=>{try{const V='js/vendor/docx-9.16.0/';if(!window.docx)await loadScript(V+'index.iife.js');const D=docx,P=(t,o={})=>new D.Paragraph({children:[new D.TextRun({text:t,...o})],spacing:{after:160}});
  const ch=[new D.Paragraph({children:[new D.TextRun({text:T('Skrip pembentangan')+': '+docTitle(),bold:true,size:32})],spacing:{after:240}}),P(T('Anggaran masa: {t}',{t:secs2(tot)}),{italics:true})];
  L.forEach((s,i)=>{ch.push(new D.Paragraph({children:[new D.TextRun({text:`${T('Slide')} ${i+1}: ${s.t}`,bold:true,size:26})],spacing:{before:240,after:120}}));(S.slides[i+1]||'—').split(/\n+/).forEach(x=>ch.push(P(x)))});
  if(S.qa){ch.push(new D.Paragraph({children:[new D.TextRun({text:T('Soalan yang mungkin ditanya'),bold:true,size:26})],spacing:{before:240,after:120}}));S.qa.split(/\n+/).forEach(x=>ch.push(P(x)))}
  const d=new D.Document({styles:{default:{document:{run:{font:'Arial',size:24}}}},sections:[{children:ch}]});const blob=await D.Packer.toBlob(d);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(T('Skrip')+' '+(doc.title||'')).replace(/[^\p{L}\p{N} _-]/gu,'').trim()+'.docx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast(T('Skrip dimuat turun ✓'))}catch(e){console.error(e);toast(T('Skrip tidak dapat dibuat. Cuba lagi.'))}}}
$('#scPaste').onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(e){}t=(t||'').trim();
 if(!t){toast(T('Tak dapat baca jawapan yang disalin. Salin jawapan AI dahulu, kemudian cuba lagi.'));return}
 if(/^Tulis skrip pembentangan|^Write a spoken presentation script/.test(t)){toast(T('Yang disalin masih arahan, bukan jawapan AI.'));return}
 const S=parseScript(t);if(!Object.keys(S.slides).length){toast(T('Format skrip tidak dikenali. Pastikan setiap bahagian bermula dengan "SLIDE 1:".'));return}
 doc.script={...S,min:+$('#scMin').value};changed();scRender();toast(T('Skrip untuk {n} slide disimpan. Ia akan masuk ke nota penyampai PowerPoint.',{n:Object.keys(S.slides).length}));setTimeout(()=>$('#scView').scrollIntoView({behavior:'smooth',block:'start'}),100)};
{const _s4=showTab;showTab=function(t){_s4(t);if(t==='slide')scRender()}}
/* ---------- Analisis data (ala SPSS) ---------- */
let DT=null,dtTest=null;
const ST=()=>window.AM_STATS;
const f2=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'–';
const f0=x=>Number.isFinite(x)?(x<0?'−':'')+Math.abs(x).toFixed(2).replace(/^0/,'').replace(/^(\d)/,'$1'):'–';
const nz=(x,d=2)=>Number.isFinite(x)?(x<0?'−':'')+Math.abs(x).toFixed(d).replace(/^0\./,'.'):'–';
const fp=p=>!Number.isFinite(p)?'–':p<.001?'< .001':'= '+p.toFixed(3).replace(/^0\./,'.');
const EN=()=>lang==='en';
const L2=(ms,en)=>EN()?en:ms;
async function dtLibs(){if(!window.jStat)await loadScript('js/vendor/jstat-1.9.6/jstat.min.js');if(!window.XLSX)await loadScript('js/vendor/xlsx-0.18.5/xlsx.mini.min.js')}
function dtTypes(){DT.types=DT.cols.map((c,j)=>{let num=0,ne=0;const vals=new Set();DT.rows.forEach(r=>{const v=r[j];if(v===''||v==null)return;ne++;vals.add(String(v).trim());if(Number.isFinite(ST().toNum(v)))num++});const isN=ne&&num/ne>=.8,bad={};let nb=0;if(isN)DT.rows.forEach(r=>{const v=r[j];if(v===''||v==null||!String(v).trim()||Number.isFinite(ST().toNum(v)))return;nb++;const k=String(v).trim();bad[k]=(bad[k]||0)+1});
 const by={};if(isN)vals.forEach(v=>{const n=ST().LIKERT[ST().likertKey(v)];if(n)(by[n]=by[n]||[]).push(v)});const dup=Object.values(by).filter(a=>new Set(a.map(ST().likertKey)).size>1);
 return{num:isN,ne,distinct:vals.size,nb,bad:Object.keys(bad).slice(0,5),dup}})}
/* jangan buang jawapan secara senyap */
function dtWarn(js){return js.map(j=>{const y=DT.types[j],o=[];if(!y)return'';if(y.nb)o.push(T('{n} jawapan dalam “{c}” tidak dikenali dan tidak dikira: {v}. Tukar kepada nombor dalam fail anda, kemudian muat naik semula.',{n:y.nb,c:DT.cols[j],v:y.bad.map(v=>`“${v}”`).join(', ')}));(y.dup||[]).forEach(a=>o.push(T('Dalam “{c}”, {v} diberi nilai yang sama. Semak skala anda.',{c:DT.cols[j],v:a.map(v=>`“${v}”`).join(', ')})));return o.map(x=>`<p class="pnote dtwarn" role="alert">⚠️ ${esc(x)}</p>`).join('')}).join('')}
function dtSave(){try{LS.set('am.data:'+doc.id,DT)}catch(e){}}
function dtLoad(){DT=LS.get('am.data:'+doc.id,null);if(DT)dtTypes();dtInfo()}
$('#dtFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{await dtLibs();const buf=await f.arrayBuffer();const wb=/\.csv$/i.test(f.name)?XLSX.read(new TextDecoder().decode(buf),{type:'string'}):XLSX.read(buf,{type:'array'});
 const ws=wb.Sheets[wb.SheetNames[0]],A=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''}).filter(r=>r.some(v=>String(v).trim()!==''));if(A.length<3){toast(T('Data terlalu sedikit. Perlu sekurang-kurangnya 2 baris jawapan.'));return}
 let cols=A[0].map((c,i)=>String(c||'').trim()||`V${i+1}`);const seen={};cols=cols.map(c=>{seen[c]=(seen[c]||0)+1;return seen[c]>1?`${c} (${seen[c]})`:c});
 DT={name:f.name,cols,rows:A.slice(1,5001).map(r=>cols.map((_,j)=>r[j]??''))};dtTypes();dtSave();dtInfo();toast(T('Data dimuat: {n} baris, {c} pemboleh ubah.',{n:DT.rows.length,c:cols.length}))}
 catch(err){console.error(err);toast(T('Fail tidak dapat dibaca. Simpan sebagai .xlsx atau .csv dan cuba lagi.'))}};
const TESTS=[
 {k:'desc',ic:'📈',n:['Statistik deskriptif','Descriptive statistics'],w:['Lihat min, sisihan piawai, minimum dan maksimum bagi skor atau umur.','See the mean, standard deviation, minimum and maximum of scores or age.'],v:[{id:'vars',multi:1,num:1,l:['Pemboleh ubah berangka','Numeric variables']}]},
 {k:'freq',ic:'🧮',n:['Frekuensi & peratus','Frequencies & percentages'],w:['Profil responden: jantina, umur, kursus, dan lain-lain.','Respondent profile: gender, age group, course and so on.'],v:[{id:'vars',multi:1,l:['Pemboleh ubah','Variables']}]},
 {k:'alpha',ic:'🔒',n:["Kebolehpercayaan (Cronbach's alpha)","Reliability (Cronbach's alpha)"],w:['Semak sama ada item soal selidik bagi satu konstruk boleh dipercayai (α ≥ .70).','Check whether the questionnaire items for one construct are reliable (α ≥ .70).'],v:[{id:'vars',multi:1,num:1,min:2,l:['Item bagi satu konstruk','Items for one construct']}]},
 {k:'corr',ic:'🔗',n:['Korelasi Pearson','Pearson correlation'],w:['Hubungan antara dua atau lebih pemboleh ubah berangka.','Relationship between two or more numeric variables.'],v:[{id:'vars',multi:1,num:1,min:2,l:['Pemboleh ubah berangka','Numeric variables']}]},
 {k:'tind',ic:'⚖️',n:['Ujian-t sampel bebas','Independent-samples t-test'],w:['Banding min dua kumpulan, contohnya lelaki dan perempuan.','Compare the means of two groups, for example male and female.'],v:[{id:'dv',num:1,l:['Pemboleh ubah bersandar (skor)','Dependent variable (score)']},{id:'g',cat:1,l:['Kumpulan (2 kumpulan)','Grouping variable (2 groups)']}]},
 {k:'tpair',ic:'🔁',n:['Ujian-t berpasangan','Paired-samples t-test'],w:['Banding sebelum dan selepas, contohnya ujian pra dan pasca.','Compare before and after, for example pre-test and post-test.'],v:[{id:'a',num:1,l:['Sebelum (pra)','Before (pre)']},{id:'b',num:1,l:['Selepas (pasca)','After (post)']}]},
 {k:'anova',ic:'📊',n:['ANOVA sehala','One-way ANOVA'],w:['Banding min tiga kumpulan atau lebih, contohnya ikut tahun pengajian.','Compare the means of three or more groups, for example by year of study.'],v:[{id:'dv',num:1,l:['Pemboleh ubah bersandar (skor)','Dependent variable (score)']},{id:'g',cat:1,l:['Kumpulan','Grouping variable']}]},
 {k:'chi',ic:'🧩',n:['Khi kuasa dua','Chi-square test'],w:['Hubungan antara dua pemboleh ubah kategori, contohnya jantina dan pilihan.','Relationship between two categorical variables, for example gender and choice.'],v:[{id:'a',cat:1,l:['Pemboleh ubah kategori 1','Categorical variable 1']},{id:'b',cat:1,l:['Pemboleh ubah kategori 2','Categorical variable 2']}]},
 {k:'reg',ic:'🎯',n:['Regresi linear berganda','Multiple linear regression'],w:['Ketahui pemboleh ubah mana yang meramal skor bersandar.','Find which variables predict the dependent score.'],v:[{id:'dv',num:1,l:['Pemboleh ubah bersandar (Y)','Dependent variable (Y)']},{id:'ivs',multi:1,num:1,min:1,l:['Peramal (X)','Predictors (X)']}]}];
function dtInfo(){if(!DT){$('#dtInfo').innerHTML='';$('#dtWork').hidden=true;$('#dtPick').textContent='📊 '+T('Muat naik data (Excel / CSV)');return}
 $('#dtPick').textContent='✓ '+DT.name+' · '+T('tukar fail');$('#dtWork').hidden=false;
 $('#dtInfo').innerHTML=`<div class="slaion" style="margin-top:10px"><span>${T('{n} baris · {c} pemboleh ubah',{n:DT.rows.length,c:DT.cols.length})}</span><button class="sbtn sm" type="button" id="dtClear">${T('Buang data')}</button></div><div class="vchips">${DT.cols.map((c,j)=>`<span class="vchip ${DT.types[j].num?'n':'c'}" title="${esc(c)}">${DT.types[j].num?'#':'Aa'} ${esc(c.length>28?c.slice(0,28)+'…':c)}</span>`).join('')}</div><p class="pnote"># = ${T('berangka')} · Aa = ${T('kategori')}</p>${dtWarn(DT.cols.map((_,j)=>j))}`;
 $('#dtClear').onclick=()=>{DT=null;LS.set('am.data:'+doc.id,null);$('#dtRes').innerHTML='';$('#dtVars').innerHTML='';dtInfo()};
 $('#dtCompVars').innerHTML=DT.cols.map((c,j)=>DT.types[j].num?`<label><input type="checkbox" value="${j}"> ${esc(c)}</label>`:'').join('');
 $('#dtTests').innerHTML=TESTS.map(t=>`<button type="button" class="hubi${dtTest===t.k?' on':''}" data-dt="${t.k}"><span class="hic">${t.ic}</span><span><b>${L2(...t.n)}</b><small>${L2(...t.w)}</small></span></button>`).join('');
 $$('[data-dt]').forEach(b=>b.onclick=()=>{dtTest=b.dataset.dt;$$('[data-dt]').forEach(x=>x.classList.toggle('on',x===b));dtVarsUI();$('#dtRes').innerHTML='';setTimeout(()=>$('#dtVars').scrollIntoView({behavior:'smooth',block:'start'}),50)});
 if(dtTest)dtVarsUI()}
$('#dtCompGo').onclick=()=>{const idx=[...$$('#dtCompVars input:checked')].map(x=>+x.value),name=$('#dtCompName').value.trim();if(idx.length<2){toast(T('Pilih sekurang-kurangnya 2 item.'));return}if(!name){toast(T('Beri nama skor baharu.'));return}
 DT.cols.push(name);DT.rows.forEach(r=>{const v=idx.map(j=>ST().toNum(r[j]));r.push(v.every(Number.isFinite)?v.reduce((a,b)=>a+b,0)/v.length:'')});dtTypes();dtSave();$('#dtCompName').value='';dtInfo();toast(T('Skor "{n}" dibuat daripada {k} item.',{n:name,k:idx.length}))};
function dtVarsUI(){const t=TESTS.find(x=>x.k===dtTest);if(!t)return;const opts=f=>DT.cols.map((c,j)=>{const ty=DT.types[j];if(f.num&&!ty.num)return'';if(f.cat&&ty.distinct>20)return'';return{j,c}}).filter(Boolean);
 $('#dtVars').innerHTML=`<h4>2. ${T('Pilih pemboleh ubah')}</h4>`+t.v.map(f=>{const o=opts(f);return`<div class="f"><label>${L2(...f.l)}</label>${f.multi?`<div class="vlist" data-v="${f.id}">${o.map(x=>`<label><input type="checkbox" value="${x.j}"> ${esc(x.c)}</label>`).join('')||`<p class="pnote">${T('Tiada pemboleh ubah sesuai.')}</p>`}</div>`:`<select data-v="${f.id}"><option value="">${T('— pilih —')}</option>${o.map(x=>`<option value="${x.j}">${esc(x.c)}</option>`).join('')}</select>`}</div>`}).join('')+`<button class="sbtn pri" type="button" id="dtRun" style="width:100%;min-height:46px">▶ ${T('Jalankan')}</button>`;
 $('#dtRun').onclick=dtRun}
function getV(id){const el=$(`#dtVars [data-v="${id}"]`);if(!el)return null;return el.tagName==='SELECT'?(el.value===''?null:+el.value):[...el.querySelectorAll('input:checked')].map(x=>+x.value)}
const colN=j=>DT.rows.map(r=>ST().toNum(r[j])),colC=j=>DT.rows.map(r=>r[j]),nm=j=>DT.cols[j];
const tbl=(head,rows)=>`<table class="dtt"><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const strength=r=>{const a=Math.abs(r);return a>=.5?L2('kuat','strong'):a>=.3?L2('sederhana','moderate'):a>=.1?L2('lemah','weak'):L2('sangat lemah','very weak')};
async function dtRun(){await dtLibs();const S=ST(),t=dtTest;let title='',html='',interp='';
 try{
 if(t==='desc'){const v=getV('vars');if(!v.length)throw T('Pilih sekurang-kurangnya satu pemboleh ubah.');const R=v.map(j=>({j,...S.desc(colN(j))}));title=L2('Statistik deskriptif','Descriptive statistics');
  html=tbl([L2('Pemboleh ubah','Variable'),'N',L2('Min','Mean'),L2('SP','SD'),'Min.','Maks.'.replace('Maks.',L2('Maks.','Max.'))],R.map(r=>[esc(nm(r.j)),r.n,f2(r.mean),f2(r.sd),f2(r.min),f2(r.max)]));
  const s=[...R].filter(r=>r.n).sort((a,b)=>b.mean-a.mean);interp=s.length>1?L2(`Jadual menunjukkan statistik deskriptif bagi ${s.length} pemboleh ubah. ${nm(s[0].j)} mencatatkan min tertinggi (M = ${f2(s[0].mean)}, SP = ${f2(s[0].sd)}), manakala ${nm(s.at(-1).j)} mencatatkan min terendah (M = ${f2(s.at(-1).mean)}, SP = ${f2(s.at(-1).sd)}).`,`The table shows descriptive statistics for ${s.length} variables. ${nm(s[0].j)} had the highest mean (M = ${f2(s[0].mean)}, SD = ${f2(s[0].sd)}), while ${nm(s.at(-1).j)} had the lowest (M = ${f2(s.at(-1).mean)}, SD = ${f2(s.at(-1).sd)}).`):s.length?L2(`${nm(s[0].j)} mencatatkan min ${f2(s[0].mean)} (SP = ${f2(s[0].sd)}, N = ${s[0].n}).`,`${nm(s[0].j)} had a mean of ${f2(s[0].mean)} (SD = ${f2(s[0].sd)}, N = ${s[0].n}).`):''}
 else if(t==='freq'){const v=getV('vars');if(!v.length)throw T('Pilih sekurang-kurangnya satu pemboleh ubah.');title=L2('Profil responden','Respondent profile');const parts=[];
  html=v.map(j=>{const F=S.freq(colC(j));if(F.rows[0])parts.push(L2(`bagi ${nm(j)}, kumpulan terbesar ialah ${F.rows[0].v} (n = ${F.rows[0].n}, ${f2(F.rows[0].pct,1)}%)`,`for ${nm(j)}, the largest group was ${F.rows[0].v} (n = ${F.rows[0].n}, ${f2(F.rows[0].pct,1)}%)`));return`<p class="dtsub">${esc(nm(j))} (N = ${F.n})</p>`+tbl([L2('Kategori','Category'),L2('Kekerapan','Frequency'),L2('Peratus (%)','Percent (%)')],F.rows.slice(0,25).map(r=>[esc(r.v),r.n,f2(r.pct,1)]))}).join('');
  interp=parts.length?L2('Analisis frekuensi menunjukkan bahawa ','Frequency analysis showed that ')+parts.join('; ')+'.':''}
 else if(t==='alpha'){const v=getV('vars');if(v.length<2)throw T('Pilih sekurang-kurangnya 2 item.');const A=S.alpha(v.map(colN));if(!Number.isFinite(A.alpha))throw T('Data tidak mencukupi untuk mengira alpha.');title=L2("Kebolehpercayaan (Cronbach's alpha)","Reliability (Cronbach's alpha)");
  const lvl=a=>a>=.9?L2('sangat baik','excellent'):a>=.8?L2('baik','good'):a>=.7?L2('boleh diterima','acceptable'):a>=.6?L2('dipersoalkan','questionable'):L2('lemah','poor');
  html=`<p class="dtsub">α = ${nz(A.alpha,3)} · ${A.k} item · N = ${A.n}</p>`+tbl(['Item',L2('Min','Mean'),L2('SP','SD'),L2('Korelasi item-jumlah','Item-total correlation'),L2('α jika item dibuang','α if item deleted')],A.items.map((it,i)=>[esc(nm(v[i])),f2(it.mean),f2(it.sd),nz(it.citc),nz(it.ifDel,3)]));
  const better=A.items.map((it,i)=>({it,i})).filter(x=>x.it.ifDel>A.alpha+.01);
  interp=L2(`Nilai Cronbach's alpha bagi ${A.k} item ialah α = ${nz(A.alpha,3)}, menunjukkan kebolehpercayaan yang ${lvl(A.alpha)}.`,`Cronbach's alpha for the ${A.k} items was α = ${nz(A.alpha,3)}, indicating ${lvl(A.alpha)} reliability.`)+(better.length?' '+L2(`Alpha akan meningkat jika item ${better.map(x=>nm(v[x.i])).join(', ')} dibuang.`,`Alpha would increase if item ${better.map(x=>nm(v[x.i])).join(', ')} were removed.`):'')}
 else if(t==='corr'){const v=getV('vars');if(v.length<2)throw T('Pilih sekurang-kurangnya 2 pemboleh ubah.');title=L2('Korelasi Pearson','Pearson correlation');const cols=v.map(colN),M=v.map((_,i)=>v.map((_,k)=>i===k?null:S.pear(cols[i],cols[k])));
  html=tbl(['',...v.map((_,i)=>String(i+1))],v.map((j,i)=>[`${i+1}. ${esc(nm(j))}`,...v.map((_,k)=>k===i?'—':k<i?`${nz(M[i][k].r)}${M[i][k].p<.01?'**':M[i][k].p<.05?'*':''}`:'')]))+`<p class="pnote">* p < .05; ** p < .01 · N = ${Math.min(...M.flat().filter(Boolean).map(x=>x.n))}–${Math.max(...M.flat().filter(Boolean).map(x=>x.n))}</p>`;
  const sent=[];for(let i=0;i<v.length;i++)for(let k=i+1;k<v.length&&sent.length<6;k++){const c=M[i][k];sent.push(c.p<.05?L2(`terdapat hubungan ${c.r>0?'positif':'negatif'} yang ${strength(c.r)} dan signifikan antara ${nm(v[i])} dan ${nm(v[k])}, r(${c.n-2}) = ${nz(c.r)}, p ${fp(c.p)}`,`there was a ${strength(c.r)}, significant ${c.r>0?'positive':'negative'} correlation between ${nm(v[i])} and ${nm(v[k])}, r(${c.n-2}) = ${nz(c.r)}, p ${fp(c.p)}`):L2(`tiada hubungan yang signifikan antara ${nm(v[i])} dan ${nm(v[k])}, r(${c.n-2}) = ${nz(c.r)}, p ${fp(c.p)}`,`there was no significant correlation between ${nm(v[i])} and ${nm(v[k])}, r(${c.n-2}) = ${nz(c.r)}, p ${fp(c.p)}`))}
  interp=L2('Analisis korelasi Pearson menunjukkan bahawa ','Pearson correlation analysis showed that ')+sent.join('; ')+'.'}
 else if(t==='tind'){const dv=getV('dv'),g=getV('g');if(dv==null||g==null)throw T('Pilih pemboleh ubah bersandar dan kumpulan.');const R=S.tInd(colN(dv),colC(g));if(R.err)throw T('Pemboleh ubah kumpulan mesti ada tepat 2 kumpulan (sekarang {n}).',{n:R.n});
  const U=R.equal?R.student:R.welch;title=L2(`Ujian-t sampel bebas: ${nm(dv)} mengikut ${nm(g)}`,`Independent-samples t-test: ${nm(dv)} by ${nm(g)}`);
  html=tbl([L2('Kumpulan','Group'),'n',L2('Min','Mean'),L2('SP','SD')],[[esc(R.keys[0]),R.A.n,f2(R.A.mean),f2(R.A.sd)],[esc(R.keys[1]),R.B.n,f2(R.B.mean),f2(R.B.sd)]])+tbl(['t','df','p',"Cohen's d",'Levene'],[[f2(U.t),f2(U.df,R.equal?0:2),fp(U.p).replace('= ',''),f2(Math.abs(R.d)),`F = ${f2(R.levene.F)}, p ${fp(R.levene.p)}`]]);
  const sig=U.p<.05;interp=L2(`Ujian-t sampel bebas menunjukkan ${sig?'terdapat':'tiada'} perbezaan yang signifikan dalam ${nm(dv)} antara ${R.keys[0]} (M = ${f2(R.A.mean)}, SP = ${f2(R.A.sd)}) dan ${R.keys[1]} (M = ${f2(R.B.mean)}, SP = ${f2(R.B.sd)}), t(${f2(U.df,R.equal?0:2)}) = ${f2(U.t)}, p ${fp(U.p)}, d = ${f2(Math.abs(R.d))}.`,`An independent-samples t-test showed ${sig?'a':'no'} significant difference in ${nm(dv)} between ${R.keys[0]} (M = ${f2(R.A.mean)}, SD = ${f2(R.A.sd)}) and ${R.keys[1]} (M = ${f2(R.B.mean)}, SD = ${f2(R.B.sd)}), t(${f2(U.df,R.equal?0:2)}) = ${f2(U.t)}, p ${fp(U.p)}, d = ${f2(Math.abs(R.d))}.`)+(R.equal?'':' '+L2('(Ujian Levene signifikan, jadi keputusan Welch digunakan.)','(Levene\'s test was significant, so the Welch result is reported.)'))}
 else if(t==='tpair'){const a=getV('a'),b=getV('b');if(a==null||b==null||a===b)throw T('Pilih dua pemboleh ubah yang berbeza.');const R=S.tPair(colN(a),colN(b));if(!R.t&&R.t!==0)throw T('Data berpasangan tidak mencukupi.');
  title=L2(`Ujian-t berpasangan: ${nm(a)} dan ${nm(b)}`,`Paired-samples t-test: ${nm(a)} and ${nm(b)}`);
  html=tbl([L2('Pemboleh ubah','Variable'),'n',L2('Min','Mean'),L2('SP','SD')],[[esc(nm(a)),R.n,f2(R.mx),f2(R.sx)],[esc(nm(b)),R.n,f2(R.my),f2(R.sy)]])+tbl([L2('Beza min','Mean difference'),'t','df','p',"Cohen's d"],[[f2(R.md),f2(R.t),R.df,fp(R.p).replace('= ',''),f2(Math.abs(R.d))]]);
  const sig=R.p<.05;interp=L2(`Ujian-t berpasangan menunjukkan ${sig?'terdapat':'tiada'} perbezaan yang signifikan antara ${nm(a)} (M = ${f2(R.mx)}, SP = ${f2(R.sx)}) dan ${nm(b)} (M = ${f2(R.my)}, SP = ${f2(R.sy)}), t(${R.df}) = ${f2(R.t)}, p ${fp(R.p)}, d = ${f2(Math.abs(R.d))}.`,`A paired-samples t-test showed ${sig?'a':'no'} significant difference between ${nm(a)} (M = ${f2(R.mx)}, SD = ${f2(R.sx)}) and ${nm(b)} (M = ${f2(R.my)}, SD = ${f2(R.sy)}), t(${R.df}) = ${f2(R.t)}, p ${fp(R.p)}, d = ${f2(Math.abs(R.d))}.`)}
 else if(t==='anova'){const dv=getV('dv'),g=getV('g');if(dv==null||g==null)throw T('Pilih pemboleh ubah bersandar dan kumpulan.');const R=S.anova(colN(dv),colC(g));if(R.err)throw T('Perlu sekurang-kurangnya 2 kumpulan.');
  title=L2(`ANOVA sehala: ${nm(dv)} mengikut ${nm(g)}`,`One-way ANOVA: ${nm(dv)} by ${nm(g)}`);
  html=tbl([L2('Kumpulan','Group'),'n',L2('Min','Mean'),L2('SP','SD')],R.groups.map(x=>[esc(x.g),x.n,f2(x.mean),f2(x.sd)]))+tbl(['F','df',`p`,'η²'],[[f2(R.F),`${R.d1}, ${R.d2}`,fp(R.p).replace('= ',''),nz(R.eta2,3)]]);
  const sig=R.p<.05;interp=L2(`ANOVA sehala menunjukkan ${sig?'terdapat':'tiada'} perbezaan yang signifikan dalam ${nm(dv)} mengikut ${nm(g)}, F(${R.d1}, ${R.d2}) = ${f2(R.F)}, p ${fp(R.p)}, η² = ${nz(R.eta2,3)}.`,`A one-way ANOVA showed ${sig?'a':'no'} significant difference in ${nm(dv)} across ${nm(g)}, F(${R.d1}, ${R.d2}) = ${f2(R.F)}, p ${fp(R.p)}, η² = ${nz(R.eta2,3)}.`)+(sig?' '+L2('Jalankan ujian post hoc (contohnya Tukey) dalam SPSS atau jamovi untuk kenal pasti kumpulan yang berbeza.','Run a post hoc test (for example Tukey) in SPSS or jamovi to find which groups differ.'):'')}
 else if(t==='chi'){const a=getV('a'),b=getV('b');if(a==null||b==null||a===b)throw T('Pilih dua pemboleh ubah yang berbeza.');const R=S.chisq(colC(a),colC(b));if(!(R.df>0))throw T('Setiap pemboleh ubah perlu sekurang-kurangnya 2 kategori.');
  title=L2(`Khi kuasa dua: ${nm(a)} dan ${nm(b)}`,`Chi-square: ${nm(a)} and ${nm(b)}`);
  html=tbl([esc(nm(a))+' \\ '+esc(nm(b)),...R.C.map(esc)],R.R.map((r,i)=>[esc(r),...R.O[i]]))+tbl(['χ²','df','N','p',"Cramér's V"],[[f2(R.x2),R.df,R.n,fp(R.p).replace('= ',''),nz(R.V,3)]]);
  const sig=R.p<.05;interp=L2(`Ujian khi kuasa dua menunjukkan ${sig?'terdapat':'tiada'} hubungan yang signifikan antara ${nm(a)} dan ${nm(b)}, χ²(${R.df}, N = ${R.n}) = ${f2(R.x2)}, p ${fp(R.p)}, V = ${nz(R.V,3)}.`,`A chi-square test showed ${sig?'a':'no'} significant association between ${nm(a)} and ${nm(b)}, χ²(${R.df}, N = ${R.n}) = ${f2(R.x2)}, p ${fp(R.p)}, V = ${nz(R.V,3)}.`)+(R.lowPct>20?' '+L2(`Perhatian: ${f2(R.lowPct,0)}% sel mempunyai kekerapan jangkaan kurang daripada 5, jadi keputusan perlu ditafsir dengan berhati-hati.`,`Note: ${f2(R.lowPct,0)}% of cells have an expected count below 5, so interpret with caution.`):'')}
 else if(t==='reg'){const dv=getV('dv'),iv=(getV('ivs')||[]).filter(j=>j!==dv);if(dv==null||!iv.length)throw T('Pilih Y dan sekurang-kurangnya satu peramal X.');const R=S.regress(colN(dv),iv.map(colN));if(R.err)throw R.err==='singular'?T('Peramal terlalu berkait antara satu sama lain. Buang salah satu.'):T('Data tidak mencukupi untuk bilangan peramal ini.');
  title=L2(`Regresi linear berganda: peramal ${nm(dv)}`,`Multiple linear regression: predictors of ${nm(dv)}`);
  html=tbl(['R','R²',L2('R² terlaras','Adjusted R²'),'F','df','p'],[[nz(R.R,3),nz(R.R2,3),nz(R.adjR2,3),f2(R.F),`${R.df1}, ${R.df2}`,fp(R.p).replace('= ','')]])+tbl([L2('Peramal','Predictor'),'B','SE','β','t','p'],R.coefs.map((c,i)=>[i?esc(nm(iv[i-1])):L2('(Pemalar)','(Constant)'),f2(c.B,3),f2(c.SE,3),i?nz(c.beta,3):'',f2(c.t),fp(c.p).replace('= ','')]));
  const sigs=R.coefs.slice(1).map((c,i)=>({c,n:nm(iv[i])}));const s1=sigs.filter(x=>x.c.p<.05),s0=sigs.filter(x=>x.c.p>=.05);
  interp=L2(`Model regresi ${R.p<.05?'adalah signifikan':'tidak signifikan'}, F(${R.df1}, ${R.df2}) = ${f2(R.F)}, p ${fp(R.p)}, dan menerangkan ${f2(R.R2*100,1)}% varians dalam ${nm(dv)} (R² = ${nz(R.R2,3)}).`,`The regression model was ${R.p<.05?'significant':'not significant'}, F(${R.df1}, ${R.df2}) = ${f2(R.F)}, p ${fp(R.p)}, explaining ${f2(R.R2*100,1)}% of the variance in ${nm(dv)} (R² = ${nz(R.R2,3)}).`)
   +(s1.length?' '+L2(`${s1.map(x=>`${x.n} (β = ${nz(x.c.beta,3)}, p ${fp(x.c.p)})`).join(' dan ')} merupakan peramal yang signifikan`,`${s1.map(x=>`${x.n} (β = ${nz(x.c.beta,3)}, p ${fp(x.c.p)})`).join(' and ')} ${s1.length>1?'were':'was a'} significant predictor${s1.length>1?'s':''}`):'')+(s0.length?(s1.length?L2(', manakala ',', while '):' ')+L2(`${s0.map(x=>x.n).join(' dan ')} tidak signifikan`,`${s0.map(x=>x.n).join(' and ')} ${s0.length>1?'were':'was'} not significant`):'')+'.'}
 }catch(e){toast(typeof e==='string'?e:T('Analisis tidak dapat dijalankan. Semak pemboleh ubah yang dipilih.'));if(typeof e!=='string')console.error(e);return}
 $('#dtRes').innerHTML=`<h4>3. ${T('Keputusan')}</h4><div class="dtres"><p class="dtsub"><b>${esc(title)}</b></p>${html}<p class="dtint">${esc(interp)}</p></div>${['freq','chi'].includes(t)?'':dtWarn([...new Set(TESTS.find(x=>x.k===t).v.filter(f=>f.num).flatMap(f=>[].concat(getV(f.id)??[])))])}
  <div class="row"><button class="sbtn pri" type="button" id="dtIns">${T('Masukkan ke dokumen')}</button><button class="sbtn" type="button" id="dtCopy">${T('Salin tafsiran')}</button></div>`;
 $('#dtCopy').onclick=async()=>{try{await navigator.clipboard.writeText(interp);toast(T('Tafsiran disalin.'))}catch(e){toast(T('Tidak dapat menyalin.'))}};
 $('#dtIns').onmousedown=e=>e.preventDefault();
 $('#dtIns').onclick=()=>{beginMark(true);restore();const sel=getSelection();let top=sel.rangeCount&&ed.contains(sel.anchorNode)?sel.anchorNode:null;while(top&&top.parentNode!==ed)top=top.parentNode;
  const frag=document.createElement('div');frag.innerHTML=$('#dtRes .dtres').innerHTML;const nodes=[];
  const tbs=[...frag.querySelectorAll('table')],subs={reg:[L2('Ringkasan model','Model summary'),L2('Pekali regresi','Regression coefficients')],tind:[L2('Statistik kumpulan','Group statistics'),L2('Keputusan ujian','Test results')],tpair:[L2('Statistik berpasangan','Paired statistics'),L2('Keputusan ujian','Test results')],anova:[L2('Statistik kumpulan','Group statistics'),L2('Keputusan ujian','Test results')],chi:[L2('Jadual kontingensi','Contingency table'),L2('Keputusan ujian','Test results')]};
  tbs.forEach((tb,i)=>{tb.removeAttribute('class');let cap_t=title;if(t==='freq'){const s=tb.previousElementSibling;cap_t=L2('Profil responden: ','Respondent profile: ')+(s?s.textContent:'')}else if(tbs.length>1&&subs[t])cap_t=title+' ('+subs[t][i]+')';
   const cap=document.createElement('p');cap.className='cap';cap.dataset.k=T('Jadual');cap.innerHTML=`<span class="capn" contenteditable="false">${esc(T('Jadual'))}:</span> ${esc(cap_t)}`;nodes.push(cap,tb);
   const nx=tb.nextElementSibling;if(nx&&nx.classList.contains('pnote')){const q=document.createElement('p');q.innerHTML='<i>'+esc(L2('Nota. ','Note. '))+'</i>'+esc(nx.textContent);nodes.push(q)}});
  const p=document.createElement('p');p.textContent=interp;nodes.push(p);
  let at=top;nodes.forEach(n=>{if(at)at.after(n);else ed.appendChild(n);at=n});changed();toast(T('Keputusan dimasukkan ke dokumen.'))}}
document.addEventListener('click',e=>{if(e.target.closest('.langbtn')&&DT)setTimeout(()=>{dtInfo();$('#dtRes').innerHTML=''},40)});
TABDESC.soal='Tampal soalan tugasan. Lihat topik yang belum ditulis dan berapa perkataan lagi diperlukan.';
TABDESC.fmt='Semak fon, jarak baris, margin, tajuk, kapsyen dan rujukan, kemudian baiki dengan satu tekan.';
TABDESC.data='Analisis data soal selidik ala SPSS: deskriptif, alpha, korelasi, ujian-t, ANOVA, khi kuasa dua, regresi.';
{const _s5=showTab;showTab=function(t){_s5(t);if(t==='data'&&(!DT||DT.__doc!==doc.id)){dtLoad();if(DT)DT.__doc=doc.id}}}

/* ---------- bar alat ringkas ---------- */
{const ICO={refs:'📌',search:'🔎',reph:'✏️',proof:'🔤',eval:'🔬',nat:'🧹',jur:'📄',idea:'🧭',kuliah:'💡',slide:'🖥️',ai:'📊',sug:'🔤',data:'📈',fmt:'📐',soal:'🎯'};let tbReady=false;setTimeout(()=>tbReady=true,1200);
 const P=$('#panel');
 function tbFill(t){const b=$(`#tabs button[data-t="${t}"]`);$('#tbIcon').textContent=ICO[t]||'🛠️';$('#tbName').textContent=b?b.textContent.trim():t;const v=LS.get('am.tabv',{});$('#tbDesc').textContent=(v[t]||0)<=2?T(TABDESC[t]||''):'';$('#tbDesc').hidden=!$('#tbDesc').textContent}
 window.AM_TBFILL=()=>tbFill(curTab);
 const _s6=showTab;showTab=function(t){t=TALIAS[t]||t;_s6(t);tbFill(t);if(tbReady){P.classList.add('tcol');P.scrollTop=0}};
 $('#tbSwitch').onclick=()=>{P.classList.remove('tcol');P.scrollTop=0;setTimeout(()=>$('#tabs button.on')?.scrollIntoView({inline:'center',block:'nearest'}),50)};
 tbFill(curTab||'refs');document.addEventListener('click',e=>{if(e.target.closest('.langbtn'))setTimeout(()=>tbFill(curTab),30)})}
document.addEventListener('am-full',()=>toast(T('Storan peranti penuh. Dokumen kini bergantung pada simpanan akaun, jadi pastikan ada internet. Padam dokumen lama atau gambar besar untuk kosongkan ruang.')));
/* ---------- landing: lihat di dalam studio ---------- */
{const S=[
 ['refs',['Rujukan & sitasi','References & citations'],['Senarai rujukan dibina secara automatik. Tukar gaya sekali, dan semua sitasi turut berubah.','Your reference list builds itself. Change the style once and every citation follows.'],[['APA 7, Harvard dan MLA','APA 7, Harvard and MLA'],['Tambah dari DOI, ISBN, carian atau borang','Add from a DOI, ISBN, search or a form'],['"Di mana?" menunjukkan tempat setiap sumber dipetik','"Where?" shows where each source is cited']]],
 ['search',['Carian sumber','Source search'],['Cari jurnal dan buku ikut topik, kemudian tambah dan sitasi dengan satu klik.','Search journals and books by topic, then add and cite them in one tap.'],[['Jurnal dan buku daripada OpenAlex','Journals and books from OpenAlex'],['Butang "Guna teks dipilih" untuk cari sumber bagi ayat anda','"Use selection" finds sources for your own sentence'],['Pautan terus ke Google Scholar','Direct links to Google Scholar']]],
 ['reph',['Tulis semula dengan AI percuma','Rewrite with free AI'],['Arahan siap untuk ChatGPT, Claude, Gemini atau Copilot. Jawapan masuk tepat di ayat asal.','Ready-made prompts for ChatGPT, Claude, Gemini or Copilot. The answer lands exactly where the original sentence was.'],[['3 langkah: pilih, hantar ke AI, Tampal & Ganti','3 steps: select, send to AI, Paste & Replace'],['Nombor dan sitasi disemak supaya tidak berubah','Numbers and citations are checked so they stay the same'],['Terjemah BM ↔ English, ayat atau seluruh dokumen','Translate Malay ↔ English, one sentence or the whole document']]],
 ['proof',['Ejaan & tatabahasa','Spelling & grammar'],['Satu tekan untuk semak seluruh dokumen dalam BM dan English.','One tap checks the whole document in Malay and English.'],[['Kesilapan BM biasa dan tanda baca','Common Malay errors and punctuation'],['Tatabahasa English (British)','English grammar (British)'],['"Betulkan semua" dan senarai semak sebelum hantar','"Fix all" and a before-you-submit checklist']]],
 ['eval',['Penilaian','Evaluation'],['Deep scan memberi skor kesediaan dan 3 perkara paling penting untuk dibaiki.','A deep scan gives a readiness score and the 3 most important things to fix.'],[['Skor /100 untuk struktur, sitasi dan bahasa','Score out of 100 for structure, citations and language'],['Butang terus ke bahagian yang perlu dibaiki','Buttons that take you straight to what needs fixing'],['Penilaian ikut rubrik pensyarah dengan AI','Rubric-based evaluation with AI']]],
 ['ai',['Pemeriksa gaya AI','AI-style checker'],['Skor 0–100 menunjukkan sejauh mana tulisan anda berbunyi seperti dijana AI.','A 0–100 score shows how much your writing sounds AI-generated.'],[['Frasa robotik diserlah terus dalam dokumen','Robotic phrases are highlighted in the document'],['Senarai perenggan paling bermasalah','A list of the paragraphs that need the most work'],['Buang klise dengan satu klik','Remove clichés in one tap']]],
 ['slide',['Slaid & skrip','Slides & script'],['Tukar dokumen kepada slaid PowerPoint, lengkap dengan skrip ikut tempoh pembentangan.','Turn your document into PowerPoint slides, with a script timed to your presentation.'],[['8 tema, tema sendiri dan logo','8 themes, your own theme and a logo'],['Slide rujukan dan nota penyampai automatik','Automatic reference slide and speaker notes'],['Skrip dengan soalan jawab, muat turun Word','Script with Q&A, downloadable as Word']]],
 ['data',['Analisis data','Data analysis'],['Muat naik jawapan soal selidik dan dapatkan jadual APA siap dengan ayat tafsiran.','Upload survey responses and get APA tables with interpretation sentences.'],[['Excel atau CSV, termasuk Google Forms','Excel or CSV, including Google Forms'],['Alpha, korelasi, ujian-t, ANOVA, khi kuasa dua, regresi','Alpha, correlation, t-tests, ANOVA, chi-square, regression'],['Satu klik masuk ke Bab 4','One tap into Chapter 4']]],
 ['tpl',['Templat & rangka','Templates & outline'],['Mula dengan struktur yang betul, kemudian susun bab dengan mudah.','Start with the right structure, then organise chapters easily.'],[['8 templat: tugasan hingga tesis 5 bab','8 templates: from assignments to a 5-chapter thesis'],['Panduan dan sasaran perkataan setiap bahagian','Guidance and word targets for each section'],['Outline: lompat, alih dan lipat bab','Outline: jump to, move and fold chapters']]]];
 let i=0;const L=()=>lang==='en'?1:0;const src=k=>`img/studio/${k}-${lang==='en'?'en':'ms'}.webp?v=2`;
 function tabs(){$('#stTabs').innerHTML=S.map((s,n)=>`<button type="button" role="tab" aria-selected="${n===i}" class="${n===i?'on':''}" data-st="${n}">${esc(s[1][L()])}</button>`).join('');$$('#stTabs [data-st]').forEach(b=>b.onclick=()=>go(+b.dataset.st))}
 function go(n){i=(n+S.length)%S.length;const s=S[i];tabs();const im=$('#stImg');im.src=src(s[0]);im.alt=s[1][L()];$('#stImgA').href=src(s[0]);
  $('#stT').textContent=s[1][L()];$('#stD').textContent=s[2][L()];$('#stL').innerHTML=s[3].map(x=>`<li>${esc(x[L()])}</li>`).join('');
  $('#stNum').textContent=`${i+1} / ${S.length}`;$('#stTabs .on')?.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
  const nx=new Image();nx.src=src(S[(i+1)%S.length][0])}
 if($('#stTabs')){$('#stPrev').onclick=()=>go(i-1);$('#stNext').onclick=()=>go(i+1);
  let x0=null;$('#stImgA').addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});$('#stImgA').addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50){e.preventDefault();go(i+(dx<0?1:-1))}});
  const tabsEl=$('#stTabs');const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){go(i);io.disconnect()}},{rootMargin:'300px'});io.observe(tabsEl);tabs();
  document.addEventListener('click',e=>{if(e.target.closest('.langbtn'))setTimeout(()=>go(i),40)})}}

/* ---------- cari & ganti ---------- */
{let hits=[],cur=-1;const FB=$('#frBar'),HL=window.CSS&&CSS.highlights;
 const esc_re=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 function rx(){const q=$('#frQ').value;if(!q)return null;let p=esc_re(q);if($('#frWord').checked)p=`(?<![\\p{L}\\p{N}])${p}(?![\\p{L}\\p{N}])`;return new RegExp(p,'gu'+($('#frCase').checked?'':'i'))}
 function scan(){hits=[];const re=rx();if(re){const w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('[contenteditable="false"]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;while(n=w.nextNode()){for(const m of n.data.matchAll(re)){if(!m[0])continue;const r=new Range();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);hits.push(r)}}}
  if(cur>=hits.length)cur=hits.length-1;if(cur<0&&hits.length)cur=0;paint()}
 function paint(){$('#frN').textContent=$('#frQ').value?(hits.length?`${cur+1}/${hits.length}`:T('Tiada')):'';
  if(HL){CSS.highlights.delete('amfind');CSS.highlights.delete('amfindcur');if(hits.length){CSS.highlights.set('amfind',new Highlight(...hits));if(hits[cur])CSS.highlights.set('amfindcur',new Highlight(hits[cur]))}}}
 function show(){const r=hits[cur];if(!r)return;const el=r.startContainer.parentElement;const rc=r.getBoundingClientRect();if(rc.top<120||rc.bottom>innerHeight-80)el.scrollIntoView({block:'center',behavior:'smooth'});paint()}
 function step(d){if(!hits.length)return;cur=(cur+d+hits.length)%hits.length;show()}
 window.AM_FIND=open;
 function open(rep){FB.hidden=false;const s=getSelection(),t=s.rangeCount&&ed.contains(s.anchorNode)?s.toString().trim():'';if(t&&t.length<80&&!t.includes('\n'))$('#frQ').value=t;scan();show();setTimeout(()=>{const i=rep&&$('#frQ').value?$('#frR'):$('#frQ');i.focus();i.select()},30)}
 function close(){FB.hidden=true;hits=[];cur=-1;if(HL){CSS.highlights.delete('amfind');CSS.highlights.delete('amfindcur')}}
 function repl(r,txt){r.deleteContents();if(txt)r.insertNode(document.createTextNode(txt))}
 $('#frBtn').onmousedown=e=>e.preventDefault();$('#frBtn').onclick=()=>FB.hidden?open(false):close();
 $('#frQ').oninput=()=>{cur=0;scan();show()};['#frCase','#frWord'].forEach(s=>$(s).onchange=()=>{scan();show()});
 $('#frQ').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();step(e.shiftKey?-1:1)}else if(e.key==='Escape')close()};
 $('#frR').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#frOne').click()}else if(e.key==='Escape')close()};
 $('#frNext').onclick=()=>step(1);$('#frPrev').onclick=()=>step(-1);$('#frX').onclick=close;
 $('#frOne').onclick=()=>{if(!hits.length){scan();if(!hits.length){toast(T('Tiada padanan.'));return}}snapDocHist();repl(hits[cur],$('#frR').value);changed();scan();show()};
 $('#frAll').onclick=()=>{scan();if(!hits.length){toast(T('Tiada padanan.'));return}snapDocHist();const n=hits.length,v=$('#frR').value;for(let i=hits.length-1;i>=0;i--)repl(hits[i],v);changed();scan();toast(T('{n} padanan diganti.',{n}),true)};
 document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();if((k==='f'||k==='h')&&!$('#studio').hidden){e.preventDefault();open(k==='h')}});
 ed.addEventListener('input',()=>{if(!FB.hidden)setTimeout(scan,0)});document.addEventListener('click',e=>{if(e.target.closest('.langbtn'))setTimeout(()=>applyLayout(),40)})}
/* ---------- versi terbaru dari peranti lain ---------- */
{let hidAt=0;document.addEventListener('visibilitychange',async()=>{if(document.hidden){hidAt=Date.now();if(started&&pending)save();return}
 if(Date.now()-hidAt>=15000)freshen()})}
{const dt=$('#docTitle');let before='';let selOnUp=false;dt.addEventListener('focus',()=>{before=dt.value;dt.select();selOnUp=true});dt.addEventListener('mouseup',e=>{if(selOnUp){e.preventDefault();selOnUp=false}});dt.addEventListener('keydown',()=>{selOnUp=false});dt.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dt.blur()}else if(e.key==='Escape'){dt.value=before;dt.blur()}});
 dt.addEventListener('blur',()=>{if(!dt.value.trim())dt.value=before||T('Tanpa tajuk');if(dt.value!==before){doc.title=dt.value.trim();dirty();renderDocs();toast(T('Nama dokumen ditukar.'))}})}
/* ---------- panduan berkelip: tunjuk langkah seterusnya dalam alat ---------- */
const GD={cite:0,caret:0,aic:{},chg:{},val:{},clk:{}};
document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&ed.contains(s.anchorNode))GD.caret=Date.now()});
document.addEventListener('click',e=>{const a=e.target.closest('#panel a[data-ai]');if(a)GD.aic[curTab]=Date.now();const b=e.target.closest('#prRun,#evScan,#natRun,#slGo,#dtRun,#dtIns,#idChoice [data-im],#prAll');if(b)GD.clk[b.id||'idc']=Date.now()},true);
function gVal(k,v){if(GD.val[k]!==v){GD.val[k]=v;GD.chg[k]=Date.now()}return GD.chg[k]||0}
const vis=el=>el&&el.offsetParent!==null&&!el.disabled?el:null,q=s=>vis($(s)),qa=s=>[...document.querySelectorAll(s)].find(x=>vis(x))||null,
 row=s=>{const x=qa(s);return x?x.closest('.aibtns')||x:null},aiDone=(t,since)=>(GD.aic[t]||0)>since;
const GSTEP={
 refs:()=>doc.refs.length?null:(q('#reAdd')||q('#addRefBtn')),
 reph:()=>{const v=$('#rpIn').value.trim(),t=gVal('rp',v);if(!v)return null;if(!aiDone('reph',t))return row('#p-reph a[data-ai]');return $('#rpOut').value.trim()?q('#rpApply'):q('#rpOut')}};
let gCur=null;function guide(){let el=null;try{const on=LS.get('am.guide',1)&&!$('#studio').hidden&&$('#modal').hidden&&(innerWidth>=1101||$('#panel').classList.contains('open'))&&!document.body.classList.contains('focus');if(on&&GSTEP[curTab])el=GSTEP[curTab]()}catch(e){el=null}
 if(el===gCur)return;gCur?.classList.remove('gpulse');gCur=el;if(el){el.classList.add('gpulse');if(el.closest('#panel')&&!el.matches(':focus-within'))el.scrollIntoView({block:'nearest',behavior:'smooth'})}}
setInterval(guide,600);
/* ---------- semak format ---------- */
{
const TNR='Times New Roman';
/* Tetapan setiap piawaian. alt = pasangan fon/saiz lain yang turut diterima. */
const STD={
 tugasan:{n:['Tugasan universiti (umum)','University assignment (general)'],fn:TNR,fs:12,ls:1.5,mg:'biasa',al:'justify',alt:[['Arial',12],['Arial',11]]},
 tesis:{n:['Tesis / FYP (umum Malaysia)','Thesis / FYP (general, Malaysia)'],fn:TNR,fs:12,ls:2,mg:'tesis',al:'justify',pn:true,toc:true},
 apa:{n:['APA 7','APA 7'],fn:TNR,fs:12,ls:2,mg:'biasa',al:'left',ind:true,ps:0,pn:true,style:'apa',alt:[['Calibri',11],['Arial',11],['Georgia',11]]},
 mla:{n:['MLA 9','MLA 9'],fn:TNR,fs:12,ls:2,mg:'biasa',al:'left',ind:true,ps:0,pn:true,style:'mla'},
 chicago:{n:['Chicago','Chicago'],fn:TNR,fs:12,ls:2,mg:'biasa',al:'left',ind:true,ps:0,pn:true,style:'chicago'},
 harvard:{n:['Harvard','Harvard'],fn:TNR,fs:12,ls:1.5,mg:'biasa',al:'justify',style:'harvard',alt:[['Arial',12],['Arial',11]]},
 ieee:{n:['IEEE (tugasan, satu lajur)','IEEE (assignment, single column)'],fn:TNR,fs:12,ls:1.5,mg:'biasa',al:'justify',style:'ieee'}
};
const OPT={fn:[TNR,'Arial','Calibri','Georgia','Cambria'],fs:[10,11,12],ls:[1,1.15,1.5,2],mg:['biasa','tesis','sempit'],al:['justify','left'],style:['','apa','harvard','mla','ieee','chicago']};
const NM={mg:{biasa:['2.5 cm','2.5 cm'],tesis:['Kiri 4 cm','Left 4 cm'],sempit:['1.27 cm','1.27 cm']},al:{justify:['Rata kiri dan kanan','Justified'],left:['Rata kiri','Left aligned']},style:{'':['Mana-mana','Any'],apa:['APA 7','APA 7'],harvard:['Harvard','Harvard'],mla:['MLA 9','MLA 9'],ieee:['IEEE','IEEE'],chicago:['Chicago','Chicago']}};
const nm=(k,v)=>NM[k]?L2(...NM[k][v]):k==='ls'?(+v).toFixed(v===1.15?2:1):k==='fs'?v+' pt':String(v);
const LB={fn:['Fon','Font'],fs:['Saiz','Size'],ls:['Jarak baris','Line spacing'],mg:['Margin','Margins'],al:['Penjajaran','Alignment'],style:['Gaya sitasi','Citation style']};
const FMT=()=>doc.fmt&&STD[doc.fmt.std]?doc.fmt:{std:doc.thesis?'tesis':'tugasan',o:{}};
/* sasaran = piawaian + perubahan pengguna; fon alternatif yang sah tidak ditukar */
function target(){const f=FMT(),s=STD[f.std],o=f.o||{},L=lay(),t={...s,style:s.style||'',...o};if(!('fn' in o)&&!('fs' in o)&&(s.alt||[]).some(([a,b])=>a===L.fn&&b===L.fs)){t.fn=L.fn;t.fs=L.fs}return t}
const norm=s=>String(s||'').split(',')[0].replace(/["']/g,'').trim().toLowerCase();
const top=n=>{while(n&&n.parentNode!==ed)n=n.parentNode;return n};
const text=n=>n.textContent.replace(/\u200b/g,'').trim();
const skip=n=>n.closest('.toc,.capn,.cite,.pbr');
const empty=n=>n.nodeName==='P'&&!text(n)&&!n.querySelector('img,table')&&!n.classList.contains('hint')&&!/center/.test(n.style.textAlign);
const REFH=/^[\d.\s]*(references?( list)?|rujukan|senarai rujukan|bibliografi|bibliography|works cited|karya yang dipetik)\s*:?$/i;
const SPX=/[ \u00a0]{2,}/;
const quote=s=>`“${s.length>70?s.slice(0,70)+'…':s}”`;
function dropStyle(el,props,attr){props.forEach(p=>el.style.removeProperty(p));if(attr)el.removeAttribute(attr);if(!el.getAttribute('style'))el.removeAttribute('style');if(/^(FONT|SPAN)$/.test(el.nodeName)&&!el.attributes.length)el.replaceWith(...el.childNodes)}
function overrides(){const L=lay(),px=96/72,F=[],S=[],H=[],A=[];
 ed.querySelectorAll('[style],font').forEach(el=>{if(skip(el)||!text(el))return;const cs=getComputedStyle(el),b=el.closest('h1,h2,h3,p,li,td,th')||el;
  if((el.style.fontFamily||el.getAttribute('face'))&&norm(cs.fontFamily)!==norm(L.fn))F.push(el);
  if((el.style.fontSize||el.getAttribute('size'))&&!el.closest('sup,sub,.cap')){const want=(L.fs+({H1:6,H2:2}[b.nodeName]||0))*px;if(Math.abs(parseFloat(cs.fontSize)-want)>.7)S.push(el)}
  if(el.style.lineHeight&&el.style.lineHeight!=='normal')H.push(el);
  if(/^(P|LI|DIV)$/.test(el.nodeName)&&!el.matches('.cap,.sub')&&!el.closest('td,th')&&/^(left|start|justify)$/.test(el.style.textAlign)&&el.style.textAlign.replace('start','left')!==L.al)A.push(el)});
 return{F,S,H,A}}
const blocks=L=>[...new Set(L.map(e=>e.closest('p,li,h1,h2,h3,td,th')||top(e)))];
function fakeHeads(){const out=[];let seen=!ed.querySelector('h1,.pbr');for(const p of ed.children){if(p.matches('h1,h2,h3,.pbr'))seen=true;if(p.matches('h1,h2,h3')&&REFH.test(text(p)))break;if(!seen||p.nodeName!=='P'||p.matches('.cap,.sub,.hint')||/center/.test(p.style.textAlign)||p.querySelector('img,.cite'))continue;
  const t=text(p);if(t.length<3||t.length>90||words(t).length>12||/[.:;,?!]$/.test(t))continue;const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n,ok=true;while(n=w.nextNode())if(n.data.trim()&&parseInt(getComputedStyle(n.parentElement).fontWeight)<600){ok=false;break}if(ok)out.push(p)}return out}
/* jadual / gambar tanpa kapsyen di sebelahnya */
function noCap(){const isC=n=>n&&n.nodeType===1&&(n.matches('.cap')||/^(jadual|rajah|table|figure|gambar)\s*\d/i.test(text(n))),near=(n,d)=>{let x=n[d];for(let i=0;x&&i<2;i++,x=x[d]){if(isC(x))return true;if(text(x)&&!/^(nota|note|sumber|source)\b/i.test(text(x)))return false}return false};
 const T1=[...ed.querySelectorAll('table')].filter(t=>!t.parentElement.closest('table')).map(t=>[top(t),'t']),I=[...ed.querySelectorAll('img')].filter(i=>!i.closest('table')).map(i=>[top(i),'i']);const seen=new Set();
 return[...T1,...I].filter(([b])=>b&&!seen.has(b)&&seen.add(b)&&!isC(b)&&!near(b,'previousElementSibling')&&!near(b,'nextElementSibling'))}
function spaces(){const out=[],w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.data.trim()&&SPX.test(n.data)&&!skip(n.parentElement))out.push(n);return out}
function blanks(){const out=[];let run=0;[...ed.children].forEach(n=>{if(empty(n)){if(++run>1)out.push(n)}else run=0});return out}

/* Setiap semakan: {ok, t: tajuk, m: masalah, fix, safe: masuk "Baiki semua", els: untuk Tunjuk, go: buka alat} */
function run(){const g=target(),L=lay(),R=[],O=overrides(),wc=words(docText()).length,add=(t,ok,x={})=>R.push({t,ok,...x}),set=(k,v)=>()=>{doc[k]=v;if(k==='mg')doc.thesis=v==='tesis';applyLayout()};
 const cmp=(k,t)=>add(t+': '+nm(k,g[k]),L[k]===g[k],{t0:t,m:L2(`Sekarang ${nm(k,L[k])}. Sepatutnya ${nm(k,g[k])}.`,`Now ${nm(k,L[k])}. It should be ${nm(k,g[k])}.`),fix:set(k,g[k]),safe:true});
 cmp('fn',L2('Fon dokumen','Document font'));cmp('fs',L2('Saiz tulisan','Text size'));
 const ov=(els,t,mm,props,attr)=>{const B=blocks(els);add(t,!els.length,{m:mm(B.length),els:B,fix:()=>els.forEach(e=>dropStyle(e,props,attr)),safe:true})};
 ov(O.F,L2('Fon seragam','Consistent font'),n=>L2(`${n} bahagian menggunakan fon lain.`,en(n,'part uses','parts use')+' a different font.'),['font-family'],'face');
 ov(O.S,L2('Saiz tulisan seragam','Consistent text size'),n=>L2(`${n} bahagian menggunakan saiz lain.`,en(n,'part uses','parts use')+' a different size.'),['font-size'],'size');
 cmp('ls',L2('Jarak baris','Line spacing'));
 ov(O.H,L2('Jarak baris seragam','Consistent line spacing'),n=>L2(`${n} perenggan mempunyai jarak baris sendiri.`,en(n,'paragraph has its','paragraphs have their')+' own line spacing.'),['line-height']);
 cmp('mg',L2('Margin','Margins'));cmp('al',L2('Penjajaran','Alignment'));
 ov(O.A,L2('Penjajaran seragam','Consistent alignment'),n=>L2(`${n} perenggan dijajarkan berbeza daripada yang lain.`,en(n,'paragraph is','paragraphs are')+' aligned differently from the rest.'),['text-align']);
 if(g.ind)add(L2('Inden baris pertama 1.27 cm','First-line indent of 1.27 cm'),L.ind,{m:L2('Setiap perenggan perlu bermula dengan inden 1.27 cm.','Each paragraph should start with a 1.27 cm indent.'),fix:set('ind',true),safe:true});
 else if(L.ind)add(L2('Tiada inden baris pertama','No first-line indent'),false,{m:L2('Format ini tidak menggunakan inden baris pertama.','This format does not use a first-line indent.'),fix:set('ind',false),safe:true});
 if(g.ps!=null)add(L2('Tiada jarak tambahan antara perenggan','No extra space between paragraphs'),L.ps===g.ps,{m:L2(`Sekarang ${L.ps} pt. Sepatutnya ${g.ps} pt.`,`Now ${L.ps} pt. It should be ${g.ps} pt.`),fix:set('ps',g.ps),safe:true});
 if(g.pn||wc>600)add(L2('Nombor halaman','Page numbers'),L.pn,{m:L2('Nombor halaman dimatikan dalam fail Word.','Page numbers are turned off in the Word file.'),fix:set('pn',true),safe:true});
 if(g.style)add(L2('Gaya sitasi: ','Citation style: ')+nm('style',g.style),(doc.style||'apa')===g.style,{m:L2(`Sekarang ${nm('style',doc.style||'apa')}. Sepatutnya ${nm('style',g.style)}.`,`Now ${nm('style',doc.style||'apa')}. It should be ${nm('style',g.style)}.`),fix:()=>{doc.style=g.style;$('#citeStyle').value=g.style},safe:true});
 /* rujukan */
 const typed=docRefLines(),rh=[...ed.children].filter(n=>REFH.test(text(n))&&text(n).length<30).pop();
 if(wc>300||doc.refs.length)add(L2('Senarai rujukan','Reference list'),!!(doc.refs.length||typed.length),{m:L2('Tiada senarai rujukan ditemui.','No reference list was found.'),go:'refs',gl:L2('Buka Rujukan','Open Sources')});
 if(doc.refs.length)add(L2('Satu senarai rujukan sahaja','Only one reference list'),!typed.length,{m:L2('Ada dua senarai: satu ditaip dalam dokumen, dan satu dibina oleh app di hujung dokumen. Kedua-duanya akan masuk ke fail Word. Pastikan semua sumber ada dalam senarai app, kemudian padam yang ditaip.','There are two lists: one typed in the document and one built by the app at the end. Both will appear in the Word file. Make sure every source is in the app’s list, then delete the typed one.'),els:rh?[rh]:[]});
 {const cited=new Set();ed.querySelectorAll('.cite').forEach(c=>(c.dataset.ids||'').split(',').forEach(x=>cited.add(x)));let body='';for(const n of ed.children){if(n===rh)break;body+=' '+n.textContent}
  const un=doc.refs.filter(r=>{if(cited.has(r.id))return false;const a=parseA(r.authors)[0]?.last,y=String(r.year||'');if(!a||!y)return true;for(let i=body.indexOf(a);i>=0;i=body.indexOf(a,i+1))if(body.substr(i,90).includes(y))return false;return true});
  if(doc.refs.length)add(L2('Semua rujukan disitasi dalam teks','Every reference is cited in the text'),!un.length,{m:L2(`${un.length} rujukan belum disitasi: `,en(un.length,'reference is','references are')+' not cited: ')+un.slice(0,3).map(r=>quote(r.title||'')).join(', ')+(un.length>3?' …':''),go:'refs',gl:L2('Buka Rujukan','Open Sources')})}
 /* tajuk */
 const hs=[...ed.querySelectorAll('h2,h3')],h1=[...ed.querySelectorAll('h1')],eh=[...h1,...hs].filter(h=>!text(h)&&!h.querySelector('img')),fk=fakeHeads();
 if(wc>300)add(L2('Tajuk bahagian','Section headings'),!!(hs.length||fk.length),{m:L2('Tiada tajuk bahagian. Pilih baris tajuk, kemudian pilih Tajuk 1 pada bar alat.','No section headings. Select the heading line, then choose Heading 1 in the toolbar.')});
 add(L2('Tajuk menggunakan gaya tajuk','Headings use a heading style'),!fk.length,{m:L2(`${fk.length} tajuk hanya ditebalkan, jadi ia tidak masuk jadual kandungan: `,en(fk.length,'heading is only bold, so it is','headings are only bold, so they are')+' missing from the table of contents: ')+fk.slice(0,3).map(p=>quote(text(p))).join(', ')+(fk.length>3?' …':''),els:fk,fl:L2('Jadikan tajuk','Make them headings'),fix:()=>fk.forEach(p=>{const h=document.createElement(/^\d+\.\d+/.test(text(p))?'h3':'h2');h.textContent=text(p);p.replaceWith(h)})});
 const f3=hs[0]?.nodeName==='H3'?hs[0]:null;if(hs.length)add(L2('Susunan aras tajuk','Heading order'),!f3,{m:L2('Dokumen bermula dengan Tajuk 2 sebelum ada Tajuk 1.','The document starts with a Heading 2 before any Heading 1.'),els:f3?[f3]:[],fix:()=>{const h=document.createElement('h2');h.append(...f3.childNodes);f3.replaceWith(h)}});
 if(eh.length)add(L2('Tajuk kosong','Empty headings'),false,{m:L2(`${eh.length} baris tajuk tiada teks.`,en(eh.length,'heading line has','heading lines have')+' no text.'),fix:()=>eh.forEach(h=>h.remove()),safe:true});
 if(g.toc||wc>3000)add(L2('Jadual kandungan','Table of contents'),!!ed.querySelector('.toc')||[...ed.children].some(n=>/^(table of contents|contents|(jadual |isi )?kandungan)$/i.test(text(n))),{m:L2('Dokumen ini perlu jadual kandungan.','This document needs a table of contents.'),fl:L2('Masukkan','Insert'),fix:()=>{const d=document.createElement('div');d.className='toc';d.contentEditable='false';const h=ed.querySelector('h2');h?top(h).before(d):ed.append(d)}});
 /* kapsyen dan jarak */
 const nc=noCap();if(ed.querySelector('table,img'))add(L2('Kapsyen jadual dan rajah','Table and figure captions'),!nc.length,{m:L2(`${nc.length} jadual atau gambar tiada kapsyen.`,en(nc.length,'table or image has','tables or images have')+' no caption.'),els:nc.map(x=>x[0]),fl:L2('Tambah kapsyen','Add captions'),fix:()=>nc.forEach(([b,k])=>{const c=document.createElement('p'),w=T(k==='t'?'Jadual':'Rajah');c.className='cap';c.dataset.k=w;c.innerHTML=`<span class="capn" contenteditable="false">${esc(w)}:</span> ${T('Tulis kapsyen di sini')}`;k==='t'?b.before(c):b.after(c)})});
 const pc=[...ed.querySelectorAll('.cap')].filter(c=>/Tulis kapsyen di sini|Write (your|a|the) caption/i.test(c.textContent)||c.textContent.includes(T('Tulis kapsyen di sini')));if(pc.length)add(L2('Kapsyen belum ditulis','Captions not written yet'),false,{m:L2(`${pc.length} kapsyen masih teks contoh.`,en(pc.length,'caption still has','captions still have')+' sample text.'),els:pc});
 const bl=blanks();add(L2('Tiada baris kosong berlebihan','No extra blank lines'),!bl.length,{m:L2(`${bl.length} baris kosong berlebihan.`,en(bl.length,'extra blank line.','extra blank lines.')),els:bl,fix:()=>bl.forEach(n=>n.remove()),safe:true});
 const sp=spaces();add(L2('Tiada ruang berganda','No double spaces'),!sp.length,{m:L2(`${sp.length} tempat mempunyai ruang berganda.`,'Double spaces in '+en(sp.length,'place.','places.')),els:blocks(sp.map(n=>n.parentElement)),fix:()=>sp.forEach(n=>n.data=n.data.replace(/[ \u00a0]{2,}/g,' ')),safe:true});
 return R}

let res=null;const P=$('#p-fmt');
function ui(){const f=FMT(),g=target();
 P.innerHTML=`<div class="f"><label for="fmStd">${L2('Format yang diminta','Required format')}</label><select id="fmStd" class="inp" style="width:100%">${Object.entries(STD).map(([k,s])=>`<option value="${k}"${k===f.std?' selected':''}>${L2(...s.n)}</option>`).join('')}</select></div>
 <details class="advopt" id="fmAdv"><summary>${L2('Ubah mengikut arahan pensyarah','Adjust to your lecturer’s instructions')}</summary><div class="fmset">${Object.keys(OPT).map(k=>`<div><label for="fm_${k}">${L2(...LB[k])}</label><select class="inp" id="fm_${k}" data-fm="${k}">${OPT[k].map(v=>`<option value="${esc(String(v))}"${v===g[k]?' selected':''}>${esc(nm(k,v))}</option>`).join('')}</select></div>`).join('')}</div></details>
 <button class="sbtn pri" type="button" id="fmRun" style="width:100%;min-height:48px;font-size:16px;margin-top:10px">${L2('Semak format','Check format')}</button><div id="fmRes" aria-live="polite"></div>
 <p class="pnote">${L2('Panduan fakulti anda sentiasa diutamakan. Muka depan, kedudukan nombor halaman dan saiz tajuk tidak disemak.','Your faculty’s guidelines always come first. The cover page, page number position and heading sizes are not checked.')}</p>`;
 const keep=(std,o)=>{doc.fmt={std,o};dirty();const had=!!res;ui();if(had)check()};
 $('#fmStd').onchange=e=>keep(e.target.value,{});
 P.querySelectorAll('[data-fm]').forEach(s=>s.onchange=()=>{const k=s.dataset.fm,v=k==='fs'||k==='ls'?+s.value:s.value;keep(f.std,{...f.o,[k]:v});$('#fmAdv').open=true});
 $('#fmRun').onclick=()=>{check();$('#fmRes').scrollIntoView({block:'nearest',behavior:'smooth'})};if(res)draw()}
function check(){if(!words(docText()).length){res=null;$('#fmRes').innerHTML=`<p class="pnote">${L2('Dokumen ini masih kosong. Tulis atau tampal kandungan dahulu, kemudian semak.','This document is still empty. Write or paste your content first, then check.')}</p>`;return}res=run();draw()}
const en=(n,one,many)=>n+' '+(n===1?one:many);
function apply(L){snapDocHist(true);L.forEach(x=>x.fix());ed.normalize();changed();refresh();check()}
function draw(){const bad=res.filter(x=>!x.ok),ok=res.filter(x=>x.ok),safe=bad.filter(x=>x.safe),E=$('#fmRes');
 E.innerHTML=`<div class="fmsum"><b>${ok.length}/${res.length}</b><span>${bad.length?L2(`${bad.length} perkara perlu dibaiki`,`${bad.length} ${bad.length===1?'thing':'things'} to fix`):L2('Semua semakan lulus','All checks passed')}</span></div>
 ${safe.length>1?`<button class="sbtn pri" type="button" id="fmAll" style="width:100%;margin-bottom:10px">${L2(`Baiki ${safe.length} perkara sekali gus`,`Fix ${safe.length} things at once`)}</button>`:''}
 ${bad.map((x,i)=>`<div class="item"><b>${esc(x.t0||x.t)}</b><div>${esc(x.m)}</div><div class="row">${x.fix?`<button class="sbtn sm pri" type="button" data-ff="${i}">${x.fl||L2('Baiki','Fix')}</button>`:''}${x.els?.length?`<button class="sbtn sm" type="button" data-fs="${i}">${L2('Tunjuk','Show')}</button>`:''}${x.go?`<button class="sbtn sm" type="button" data-fg="${i}">${x.gl}</button>`:''}</div></div>`).join('')}
 ${ok.length?`<details class="advopt"${bad.length?'':' open'}><summary>${L2(`${ok.length} semakan lulus`,`${ok.length} checks passed`)}</summary><ul class="fmok">${ok.map(x=>`<li>${esc(x.t)}</li>`).join('')}</ul></details>`:''}`;
 /* dokumen mungkin sudah diedit sejak semakan: semak semula sebelum membaiki */
 const again=x=>run().find(y=>!y.ok&&y.t===x.t&&y.fix);
 if($('#fmAll'))$('#fmAll').onclick=()=>{const L=run().filter(x=>!x.ok&&x.safe);if(L.length)apply(L);else check();toast(L2(`${L.length} perkara dibaiki.`,`${L.length} things fixed.`),true)};
 E.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>{const x=again(bad[b.dataset.ff]);if(x){apply([x]);toast(L2('Dibaiki.','Fixed.'),true)}else check()});
 E.querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{const x=bad[b.dataset.fs],L=x.els.filter(n=>ed.contains(n));if(!L.length){check();return}x.i=((x.i??-1)+1)%L.length;const n=L[x.i];closeDrawers();n.scrollIntoView({behavior:'smooth',block:'center'});n.classList.add('amflash');setTimeout(()=>{n.classList.remove('amflash');if(n.getAttribute('class')==='')n.removeAttribute('class')},3300);if(L.length>1)toast(L2(`${x.i+1} daripada ${L.length}. Tekan Tunjuk lagi untuk seterusnya.`,`${x.i+1} of ${L.length}. Tap Show again for the next one.`))});
 E.querySelectorAll('[data-fg]').forEach(b=>b.onclick=()=>openTool(bad[b.dataset.fg].go))}
{const _s=showTab;showTab=function(t){_s(t);if(curTab==='fmt'&&doc)ui()}}
{const _l=load;load=function(d){const same=doc&&d&&doc.id===d.id;_l(d);if(!same)res=null;if(curTab==='fmt')ui()}}
/* selepas Buat asal, keputusan semakan dikemas kini */
{const _u=window.AM_UNDO,re=()=>setTimeout(()=>{if(curTab==='fmt'&&res)check()},60);window.AM_UNDO=()=>{const r=_u();re();return r};document.querySelector('[data-cmd="undo"]')?.addEventListener('click',re)}
document.addEventListener('click',e=>{if(e.target.closest('.langbtn'))setTimeout(()=>{if(curTab==='fmt'&&doc)ui();if(res&&curTab==='fmt')check()},50)});
['#fmGo','#fmGo2'].forEach(s=>{const b=$(s);b.onmousedown=e=>e.preventDefault();b.onclick=()=>{openTool('fmt');check()}});
}

/* ---------- semak soalan tugasan ---------- */
{const P=$('#p-soal');let on=false,tm;
/* kata arahan dan kata biasa: bukan topik */
const SW=new Set(('a an the of in on to at by as or and for from with within without through during between among into onto about over under is are was were be been being it its this that these those there here he she they them their our we us you your my i his her if so not no nor than then when where while why what who whom whose which how do does did can could may might must should would will shall has have had also such each any all some most other others both either one two three four five six seven eight nine ten first second third many several various well very more less least much few own same only just per via etc eg ie '+
'discuss explain describe include includes including evaluate analyse analyze compare contrast examine outline identify state give provide using use used answer essay assignment assessment coursework report write written writing word words page pages mark marks question questions task individual group apa harvard mla ieee chicago style format font times roman new arial calibri spacing spaced line double single minimum maximum approximately around reference references source sources journal journals article articles due date submit submission lecturer student students following based appropriate relevant support supported example examples clearly detail detailed critically briefly important importance justify illustrate demonstrate summarise summarize assess consider refer ensure suitable your structure introduction conclusion body academic citation citations effect effects affect affects affected impact impacts influence influences suggest suggests recommend towards role '+
'yang dan untuk dengan dalam pada kepada adalah ialah oleh dari daripada akan telah boleh tidak juga lebih atau ini itu tersebut mereka kita kami saya anda di ke bagi serta antara sebagai seperti terhadap tentang mengenai secara satu dua tiga empat lima enam tujuh lapan sembilan sepuluh semua setiap pelbagai beberapa kerana supaya agar masing hendaklah perlu mesti harus sahaja iaitu yakni bahawa apakah apa bagaimana mengapa kenapa siapa bila mana sejauh manakah jika maka namun sama ada para '+
'bincangkan jelaskan terangkan huraikan nyatakan senaraikan berikan beri bandingkan analisiskan nilaikan kenal pasti kenalpasti tulis tuliskan sediakan tugasan esei laporan soalan patah perkataan muka surat halaman markah rujukan sumber jurnal artikel sekurang kurangnya sekurangnya kurang maksimum minimum lebih gaya format fon jarak baris contoh sesuai berdasarkan gunakan menggunakan guna sertakan merangkumi termasuk kumpulan individu pensyarah pelajar serahkan hantar tarikh akhir penting kepentingan ulaskan buktikan cadangkan huraian jawapan jawab struktur pengenalan kesimpulan isi kandungan sitasi akademik kesan kesannya impak pengaruh mempengaruhi memberi peranan hubungan').split(' '));SW.delete('akademik');SW.delete('academic');
const INTRO=/pengenalan|pendahuluan|introduction|latar belakang|background/i,CONC=/kesimpulan|conclusion|rumusan|penutup|concluding/i,ABS=/abstrak|abstract|penghargaan|acknowledge/i;
/* bentuk asas sesuatu perkataan (imbuhan BM dan akhiran Inggeris) supaya "menulis" sepadan dengan "tulis" */
const forms=w0=>{const w=w0.toLowerCase().replace(/['’]s?$/,''),S=new Set([w]),add=x=>{if(x.length>=4)S.add(x)};
 const suf=x=>[x,...['nya','lah','kan','an','i','ations','ation','ions','ion','ments','ment','ings','ing','ers','er','ed','es','s','ly'].filter(e=>x.endsWith(e)).map(e=>x.slice(0,-e.length))].concat(/ies$/.test(x)?[x.slice(0,-3)+'y']:[]);
 suf(w).forEach(x=>{add(x);[['meny','s'],['peny','s'],['meng','','k'],['peng','','k'],['men','','t'],['pen','','t'],['mem','','p'],['pem','','p'],['me',''],['pe',''],['ber',''],['bel',''],['per',''],['ter',''],['di',''],['ke',''],['se','']].forEach(([p,...q])=>{if(x.startsWith(p))q.forEach(c=>{const y=c+x.slice(p.length);if(y.length>=4){add(y);suf(y).forEach(add)}})})});return S};
const bag=t=>{const B=new Set();new Set(words(t).flatMap(w=>[w,...w.split('-')])).forEach(w=>forms(w).forEach(f=>B.add(f)));return B};
const hit=(w,B)=>[...forms(w)].some(f=>B.has(f));
/* topik = rangkaian perkataan bermakna yang bersebelahan */
function topics(q){const out=[];let run=[];const end=()=>{for(;run.length;run=run.slice(4))out.push(run.slice(0,4));run=[]};
 for(const m of q.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*|[^\s\p{L}\p{N}]|\n/gu)){const w=m[0];if(!/[\p{L}]/u.test(w)||/^\d/.test(w)||SW.has(w.toLowerCase())||SW.has(w.toLowerCase().split('-')[0])||(w.length<3&&w!==w.toUpperCase())||w.length<2)end();else run.push(w)}end();
 const seen=[];out.sort((a,b)=>b.length-a.length).forEach(t=>{const B=bag(t.join(' '));if(!seen.some(x=>t.every(w=>hit(w,x.B))))seen.push({t:t.join(' '),w:t,B})});
 return seen.map(x=>({...x,i:q.indexOf(x.w[0])})).sort((a,b)=>a.i-b.i).slice(0,20)}
const num=x=>+x.replace(/[,. ]/g,'');
/* "2000 patah perkataan", "1,500-2,000 words" */
function askN(q){const m=q.match(/(\d{1,2}[,. ]\d{3}|\d{3,5})(?:\s*(?:-|–|hingga|to)\s*(\d{1,2}[,. ]\d{3}|\d{3,5}))?\s*(?:patah\s+)?(?:perkataan|words?)/i);return m?num(m[1]):0}
const LG=t=>{const w=words(t.toLowerCase()),c=L=>w.filter(x=>L.includes(x)).length,m=c(['yang','dan','untuk','dengan','dalam','pada','adalah','ini','di','bagi','terhadap','serta','kesan']),e=c(['the','of','and','to','in','is','for','that','on','with','are','a']);return m>e?'ms':e>m?'en':''};
const goal=()=>+doc.tgt||askN(doc.brief||'');
function run(){const all=docSections(),hs=all.filter(s=>s.h),out=[];let ref=false;
 /* gabung sub-bahagian ke dalam bahagian utama */
 all.forEach(s=>{if(s.lvl!==3)ref=!!s.h&&REFSEC.test(s.h);if(ref||REFSEC.test(s.h))return;const n=wc(s),tx=s.h+'\n'+secText(s);if(s.lvl===3&&out.length&&out[out.length-1].h){const o=out[out.length-1];o.n+=n;o.tx+='\n'+tx}else out.push({h:s.h,el:s.el,n,tx})});
 const total=out.filter(s=>!ABS.test(s.h)).reduce((a,s)=>a+s.n,0),G=goal(),body=out.filter(s=>s.h&&!ABS.test(s.h)),mid=body.filter(s=>!INTRO.test(s.h)&&!CONC.test(s.h)),todo=[];
 const txt=out.map(s=>s.tx).join('\n'),q=(doc.brief||'').trim(),B=bag(txt),okd=new Set(doc.sqOk||[]);
 const diff=q&&total>30&&LG(q)&&LG(txt)&&LG(q)!==LG(txt);
 const tp=diff?[]:topics(q).map(t=>{const n=t.w.filter(w=>hit(w,B)).length;return{t:t.t,w:t.w,s:okd.has(t.t)?'me':n===t.w.length?'ok':n?'half':'no'}});
 if(body.length){if(!body.some(s=>INTRO.test(s.h)))todo.push({m:L2('Tambah bahagian Pengenalan.','Add an Introduction.')});if(!body.some(s=>CONC.test(s.h)))todo.push({m:L2('Tambah bahagian Kesimpulan.','Add a Conclusion.')})}
 else todo.push({m:L2('Tiada tajuk bahagian lagi. Guna Tajuk 1 untuk setiap bahagian.','There are no section headings yet. Use Heading 1 for each section.')});
 if(G&&total<G*.9)todo.push({m:L2(`Tulis lebih kurang ${G-total} perkataan lagi untuk mencapai ${G}.`,`Write about ${G-total} more ${G-total===1?'word':'words'} to reach ${G}.`)});
 else if(G&&total>G*1.1)todo.push({m:L2(`Dokumen melebihi sasaran sebanyak ${total-G} perkataan. Semak had yang dibenarkan.`,`You are ${total-G} words over the target. Check the limit you are allowed.`)});
 body.forEach(s=>{const ic=INTRO.test(s.h)||CONC.test(s.h),aim=G?Math.round((ic?G*.1:G*.8/Math.max(1,mid.length))/10)*10:0;if(!s.n)todo.push({m:L2(`"${s.h}" masih kosong.`,`"${s.h}" is still empty.`),el:s.el});else if(G?s.n<aim*.6:s.n<60)todo.push({m:G?L2(`"${s.h}" agak pendek: ${s.n} perkataan, anggaran sesuai ${aim}.`,`"${s.h}" is quite short: ${s.n} words, about ${aim} would fit.`):L2(`"${s.h}" agak pendek: ${s.n} perkataan.`,`"${s.h}" is quite short: ${s.n} words.`),el:s.el})});
 if(total>150&&!hs.some(s=>REFSEC.test(s.h))&&!$('#biblio').textContent.trim()&&!docRefLines().length)todo.push({m:L2('Tiada senarai rujukan di hujung dokumen.','There is no reference list at the end.'),go:'refs',gl:L2('Rujukan','Sources')});
 return{total,G,todo,tp,diff,q}}
/* cari perenggan pertama yang menyebut topik */
const find=t=>{const L=[...ed.querySelectorAll('h2,h3,p,li,td')].filter(p=>!p.closest('.toc')&&!p.classList.contains('sub'));const n=p=>{const B=bag(p.textContent);return t.w.filter(w=>hit(w,B)).length};let b=null,m=0;L.forEach(p=>{const k=n(p);if(k>m){m=k;b=p}});return b};
const flash=n=>{if(!n||!ed.contains(n))return draw();closeDrawers();n.scrollIntoView({behavior:'smooth',block:'center'});n.classList.add('amflash');setTimeout(()=>{n.classList.remove('amflash');if(n.getAttribute('class')==='')n.removeAttribute('class')},3300)};
function draw(){const E=$('#sqRes');if(!E)return;if(!on){E.innerHTML='';return}const R=run(),pc=R.G?Math.min(100,Math.round(R.total/R.G*100)):0,done=R.tp.filter(t=>t.s==='ok'||t.s==='me'),left=R.tp.filter(t=>t.s==='no'||t.s==='half');
 E.innerHTML=`<div class="fmsum"><b>${R.total}${R.G?` / ${R.G}`:''}</b><span>${L2('perkataan, tidak termasuk rujukan','words, not counting references')}</span></div>${R.G?`<div class="sqbar" role="img" aria-label="${pc}%"><i style="width:${pc}%"></i></div>`:''}
 ${R.q?`<h4>${L2('Topik dalam soalan','Topics in the question')}</h4>${R.diff?`<p class="pnote">${L2('Soalan dan dokumen dalam bahasa yang berbeza, jadi topik tidak dapat dipadankan. Tampal soalan dalam bahasa dokumen anda.','The question and the document are in different languages, so topics cannot be matched. Paste the question in the language of your document.')}</p>`:!R.tp.length?`<p class="pnote">${L2('Tiada topik khusus dijumpai dalam soalan ini.','No specific topics were found in this question.')}</p>`:`
 ${left.map((t,i)=>`<div class="item sqt"><b>${t.s==='no'?'✗':'◐'} ${esc(t.t)}</b><div>${t.s==='no'?L2('Belum disebut dalam dokumen','Not mentioned in the document yet'):L2('Disebut sebahagian sahaja','Only partly mentioned')}</div><div class="row">${t.s==='half'?`<button class="sbtn sm" type="button" data-qs="${i}">${L2('Tunjuk','Show')}</button>`:''}<button class="sbtn sm" type="button" data-qf="${i}">${L2('Cari sumber','Find sources')}</button><button class="sbtn sm" type="button" data-qo="${i}">${L2('Sudah ditulis','Already covered')}</button></div></div>`).join('')}
 ${done.length?`<ul class="fmok">${done.map((t,i)=>`<li><button class="sqd" type="button" data-qd="${i}">${esc(t.t)}</button></li>`).join('')}</ul>`:''}
 <p class="pnote">${L2('Semakan ini memadankan perkataan sahaja. Jika anda guna perkataan lain dengan maksud sama, tekan Sudah ditulis.','This only matches words. If you used a different word with the same meaning, tap Already covered.')}</p>`}`:`<p class="pnote">${L2('Tampal soalan tugasan di atas untuk melihat topik yang belum ditulis.','Paste the assignment question above to see which topics are still missing.')}</p>`}
 <h4>${L2('Apa perlu dibuat','What to do next')}</h4>${R.todo.length?`<ol class="sqtodo">${R.todo.map((x,i)=>`<li>${esc(x.m)}${x.el?` <button class="sbtn sm" type="button" data-qt="${i}">${L2('Tunjuk','Show')}</button>`:x.go?` <button class="sbtn sm" type="button" data-qt="${i}">${x.gl}</button>`:''}</li>`).join('')}</ol>`:`<p class="pnote">${L2('Panjang dan struktur dokumen nampak baik.','The length and structure look good.')}</p>`}
 ${R.q&&left.length?`<button class="sbtn" type="button" id="sqIdea" style="width:100%">${L2('Dapatkan idea untuk bahagian seterusnya','Get ideas for the next section')}</button>`:''}`;
 const w=(k,f)=>E.querySelectorAll(`[data-${k}]`).forEach(b=>b.onclick=()=>f(+b.dataset[k]));
 w('qs',i=>flash(find(left[i])));w('qd',i=>flash(find(done[i])));w('qf',i=>{openTool('search');$('#sQ').value=left[i].t;setTimeout(()=>$('#sQ').focus(),200)});
 w('qo',i=>{doc.sqOk=[...new Set([...(doc.sqOk||[]),left[i].t])].slice(-60);dirty();draw()});w('qt',i=>{const x=R.todo[i];x.el?flash(x.el):openTool(x.go)});if($('#sqIdea'))$('#sqIdea').onclick=()=>openTool('idea')}
function ui(){P.innerHTML=`<div class="f"><label for="sqQ">${L2('Soalan tugasan atau arahan pensyarah','Assignment question or instructions')}</label><textarea id="sqQ" rows="5" placeholder="${esc(L2('Contoh: Bincangkan kesan media sosial terhadap prestasi akademik. Sertakan faktor risiko dan cadangan. 2000 patah perkataan.','Example: Discuss the effects of social media on academic performance. Include risk factors and recommendations. 2000 words.'))}"></textarea></div>
 <div class="f"><label for="sqN">${L2('Sasaran perkataan (pilihan)','Word target (optional)')}</label><input class="inp" id="sqN" type="number" min="0" max="100000" step="100" inputmode="numeric"></div>
 <button class="sbtn pri" type="button" id="sqRun" style="width:100%;min-height:48px;font-size:16px">${L2('Semak sekarang','Check now')}</button><div id="sqRes" aria-live="polite"></div>`;
 const Q=$('#sqQ'),N=$('#sqN'),ph=()=>{const n=askN(doc.brief||'');N.placeholder=n?L2(`${n} (daripada soalan)`,`${n} (from the question)`):'2000'};Q.value=doc.brief||'';N.value=doc.tgt||'';ph();
 const later=()=>{clearTimeout(tm);tm=setTimeout(draw,500)};
 Q.oninput=()=>{doc.brief=Q.value;dirty();ph();later()};N.oninput=()=>{doc.tgt=Math.max(0,Math.min(100000,Math.round(+N.value)||0))||undefined;dirty();later()};
 $('#sqRun').onclick=()=>{on=true;draw();$('#sqRes').scrollIntoView({block:'nearest',behavior:'smooth'})};draw()}
{const _s=showTab;showTab=function(t){_s(t);if(curTab==='soal'&&doc)ui()}}
{const _l=load;load=function(d){const same=doc&&d&&doc.id===d.id;_l(d);if(!same)on=false;if(curTab==='soal')ui()}}
ed.addEventListener('input',()=>{if(on&&curTab==='soal'){clearTimeout(tm);tm=setTimeout(draw,800)}});
document.addEventListener('click',e=>{if(e.target.closest('.langbtn'))setTimeout(()=>{if(curTab==='soal'&&doc)ui()},50)})}

/* ---------- humanize percuma (halaman utama) ---------- */
{const inp=$('#hzIn'),out=$('#hzOut'),MAX=150,DAY=3,day=()=>new Date().toLocaleDateString('en-CA');let last=null;
const used=()=>{const u=LS.get('am.hz',{});return u.d===day()?u.n:0};
const SAMPLE=()=>lang==='en'?"In today's fast-paced world, technology plays a pivotal role in education. Moreover, it is important to note that students utilize a wide range of applications to complete their assignments. Furthermore, online learning fosters independent study habits.":'Dalam era globalisasi ini, teknologi memainkan peranan yang sangat penting dalam pendidikan. Tambahan pula, tidak dapat dinafikan bahawa pelajar menggunakan pelbagai aplikasi untuk menyiapkan tugasan. Di samping itu, pembelajaran dalam talian merupakan satu cara belajar yang fleksibel.';
/* ambil paling banyak MAX perkataan, sebaiknya berhenti di hujung ayat */
const cut=t=>{const m=[...t.matchAll(/\S+/g)];if(m.length<=MAX)return[t,false];const x=t.slice(0,m[MAX-1].index+m[MAX-1][0].length),e=Math.max(...['. ','! ','? ','.\n'].map(k=>x.lastIndexOf(k)));return[e>x.length*.5?x.slice(0,e+1):x,true]};
const count=()=>{const n=(inp.value.match(/\S+/g)||[]).length;$('#hzN').textContent=T('{n}/{m} perkataan',{n,m:MAX});$('#hzN').classList.toggle('over',n>MAX)};
const mark=t=>{const R=[];phraseList().forEach(([p])=>{for(const m of t.matchAll(reFor(p)))R.push([m.index,m.index+m[0].length])});R.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);let h='',i=0;R.forEach(([a,b])=>{if(a<i)return;h+=esc(t.slice(i,a))+'<mark>'+esc(t.slice(a,b))+'</mark>';i=b});return h+esc(t.slice(i))};
const say=t=>{out.innerHTML=`<p class="hzmsg">${t}</p>`};
const more=()=>`<a class="btn" href="#akaun">${T('Humanize satu dokumen penuh')}</a>`;
function draw(){if(!last)return;const{t,trim}=last,[x,n]=natStr(t),res=x.replace(/[\u0002\u0003]/g,''),a=analyze(t).score,b=analyze(res,1).score;
 const sc=(k,v,c)=>`<div><span>${k}</span><b class="${c}">${v??'–'}</b><small>${level(v)}</small></div>`;
 out.innerHTML=`<div class="hzsc">${sc(lang==='en'?'Before':'Sebelum',a,'bad')}${n?`<i aria-hidden="true">→</i>${sc(T('Selepas'),b,'good')}`:''}</div>
 ${trim?`<p class="hzmsg">${T('Cubaan ini menggunakan {m} perkataan pertama sahaja.',{m:MAX})}</p>`:''}
 ${n?`<details class="hzb"><summary>${T('Lihat {n} frasa yang ditukar',{n})}</summary><p>${mark(t)}</p></details><div class="hzres" id="hzRes" tabindex="-1">${esc(x).replace(/\u0002/g,'<ins>').replace(/\u0003/g,'</ins>')}</div>`:`<p class="hzmsg">${T('Tiada frasa klise untuk ditukar dalam teks ini.')} ${a>=25?T('Skornya datang daripada panjang ayat yang hampir sama dan perkataan yang berulang. Untuk itu, guna Tulis semula di dalam studio.'):T('Ayat anda sudah semula jadi.')}</p>`}
 <div class="hzgo">${n?`<button class="btn ghost" type="button" id="hzCopy">${lang==='en'?'Copy':'Salin'}</button>`:''}${more()}</div>
 <p class="hzfine">${T('Cubaan ini menukar frasa klise. Di dalam studio, anda boleh menulis semula keseluruhan ayat dengan ChatGPT, Claude atau Gemini.')}</p>`;
 const c=$('#hzCopy');if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(res);toast(T('Disalin'))}catch(e){getSelection().selectAllChildren($('#hzRes'));toast(T('Tekan Ctrl+C untuk salin'))}}}
$('#hzGo').onclick=()=>{const raw=inp.value.trim();last=null;if(!raw){say(T('Tampal satu perenggan dahulu.'));inp.focus();return}
 const[t,trim]=cut(raw);if(words(t).length<25){say(T('Teks terlalu pendek. Tampal sekurang-kurangnya 25 perkataan.'));return}
 const free=raw===SAMPLE(),n=natStr(t)[1];if(!free&&n){if(used()>=DAY){out.innerHTML=`<p class="hzmsg">${T('Anda sudah guna {n} cubaan hari ini. Cuba lagi esok, atau dapatkan akses tanpa had dengan RM10 sekali bayar.',{n:DAY})}</p><div class="hzgo">${more()}</div>`;return}LS.set('am.hz',{d:day(),n:used()+1})}
 last={t,trim};draw();if(innerWidth<900)out.scrollIntoView({behavior:'smooth',block:'nearest'})};
$('#hzEx').onclick=()=>{inp.value=SAMPLE();count();$('#hzGo').click()};
inp.oninput=count;$('#hzTry').onclick=e=>{e.preventDefault();inp.scrollIntoView({behavior:'smooth',block:'center'});inp.focus({preventScroll:true})};
document.addEventListener('click',e=>{if(e.target.closest('.langbtn'))setTimeout(()=>{count();if(last)draw();else out.innerHTML=''},0)});setTimeout(count,0)}

/* ---------- routing ---------- */
function route(){const h=location.hash,st=h==='#studio',acc=['#akaun','#bayar','#admin','#peranti'].includes(h);
 if(st&&window.AM_ACC){const g=AM_ACC.gate();if(g!==true){$('#landing').hidden=true;$('#studio').hidden=true;if(g)location.replace(g);return}}
 $('#landing').hidden=st||acc;$('#studio').hidden=!st;document.body.classList.toggle('in-studio',st);
 if(st&&!started){started=true;initDocs();load(doc);if(!LS.get('am.start',0)){LS.set('am.start',1);LS.set('am.tour',1);setTimeout(startChooser,350)}}if(!acc)scrollTo(0,0)}
window.AM_ROUTE=route;
addEventListener('hashchange',route);foldHowto();applyLang();if(!window.AM_ACC)route();
addEventListener('beforeunload',e=>{if(!started)return;save();if(unsafe()){e.preventDefault();e.returnValue=''}});

/* ---------- PWA ---------- */
if('serviceWorker' in navigator&&location.protocol==='https:'){const had=!!navigator.serviceWorker.controller;let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl){rl=true;if(started){save();if(unsafe())return}location.reload()}});addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{}))}
}

