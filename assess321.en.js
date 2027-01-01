/* assess321.en.js — 由 assemble_en.py 產生（題庫：bank/321obadiah.json ＋ as_en_code.js）。請勿手改；要改題庫改 JSON、要改程式改 as_en_code.js，再重新組裝。 */
const ASEN_CFG = {"book": "Obadiah", "unit": "Chapter", "app": "Obadiah Study Notes", "db": "obadiah-assess-rec-en", "slot": "assess", "min": 12, "rec": true, "recMax": 180, "final": false};
const ASEN_BANK = {
  "1": {"title":"Chapter 1 · Heights, Standing By, Kingdom","verse":"Obadiah 1:1–21","quiz":[{"q":"According to 1:3–4, why is Edom’s heart deceived?","o":["Pride in its many troops and horses","Pride, because it dwells on high","Greed over its great treasures","Trust in its alliances"],"a":1,"e":"“The pride of your heart has deceived you, you who dwell in the clefts of the rock, whose habitation is high” (1:3). However high the place, God can bring a person down (1:4)."},{"q":"According to 1:11, what did Edom do in the day of his brother Jacob’s disaster?","o":["Stood on the other side, like one of the strangers","Came with food to help them","Fasted and prayed for God to save them","Sent troops to fight the strangers and protect them"],"a":0,"e":"“In the day that you stood on the other side … even you were like one of them.” (1:11) Failing to help is also something to answer for."},{"q":"In 1:12, what does God say Edom must not do in the day of the destruction of the children of Judah?","o":["Weep for them","Ask God for forgiveness","Keep silent","Rejoice over them"],"a":3,"e":"“don’t rejoice over the children of Judah in the day of their destruction” (1:12). When we are secretly glad to see someone fall, God sees that too."},{"q":"In 1:15, speaking of the day of Yahweh, what does God say to Edom?","o":["Your wrongs are forgotten and will not be repaid","Your repayment will wait for a later generation","As you have done, it will be done to you","Another nation will bear the repayment in your place"],"a":2,"e":"“As you have done, it will be done to you. Your deeds will return upon your own head.” (1:15)"}],"hw":{"see":"Have I ever stood to one side, or been secretly glad, when someone else was in trouble or had fallen? Write that occasion down honestly (no names are needed).","rec":"1:3–4 says that even those who dwell on high will be brought down by God; 1:21 says that the kingdom will be Yahweh’s. How do these two sayings remind me not to feel secure in my own position and ability?","act":"This week, I will do one specific thing for someone who is going through a hard time (a greeting, a prayer, a small act of care). Which one of my “2” is this?"},"hint":"After the three parts, you may also close with two sentences: What “high place” in my heart makes me feel safe? Toward whom will I walk this week, instead of standing to one side?"}
};
/* 321 Bible Study Notes · Self-check (assess321.en.js — English edition of assess321.js / php-assess.js)
   通用程式：不含題庫、不寫死書卷名。上方開頭由 assemble_en.py 產生：
     ASEN_CFG  { book 書名, unit Chapter／Psalm, app App 名稱, db 錄音資料庫名, slot 存檔欄位, min 每段最少字數（英文單字）, rec 是否開放錄音, recMax 錄音秒數上限 }
     ASEN_BANK 題庫（章數 → { title, verse, quiz:[{q,o,a,e}], hw:{see,rec,act}, hint }；99＝全卷結業）
   進度存在英文頁自己的存檔 S[ASEN_CFG.slot]（預設 S.assess）：{ meta:{cls,name}, ch:{ n:{ ans, quiz, hw, hwDone, hwDate, tries, rec, sharedAt } } }，
   與中文版 assess321.js 的 S.assess 結構相同。錄音存在這支手機的 IndexedDB（ASEN_CFG.db，與中文頁不同一個），鍵是「章.段」。
   所有全域名稱一律以 asen／ASEN_ 開頭（check_names.js 會檢查沒有與 en.html 及其載入的程式撞名）。
   刻意不定義 PHP_ASSESS：mem321.en.js 看到英文的 PHP_ASSESS 就會自動加「測驗題回想卡」，這一輪不開。
   與主程式共用 $、esc、S、save、toast、R、go、render、setTitle。 */
const ASEN_MIN = ASEN_CFG.min || 12;                 /* words per homework answer (the Chinese edition asks for 20 characters) */
const ASEN_REC_MAX = ASEN_CFG.recMax || 180;         /* seconds */
const ASEN_PARTS = [['see', 'What I see'], ['rec', 'What I receive'], ['act', 'What I will do']];
const ASEN_REC = { on:false, k:'', n:0, mr:null, stream:null, chunks:[], t0:0, tick:0, urls:{} };
var ASEN_TMR = null;

const ASEN_FINAL = 999;                               /* route code of the whole-book page (R.ch). Not 99: Psalms has a real Psalm 99. The bank and the save file keep the Chinese key 99. */
function asenBank(n){ return ASEN_BANK[n] || null; }
function asenIsFinal(ch){ return +ch === ASEN_FINAL; }
function asenRealCh(n){ try { return +n >= 1 && +n <= CH.length; } catch(e){ return +n !== 99; } }
function asenRoot(){ const k = ASEN_CFG.slot || 'assess'; const r = S[k] = S[k] || {}; r.meta = r.meta || { cls:'', name:'' }; r.ch = r.ch || {}; return r; }
function asenSt(n){ const r = asenRoot(); const st = r.ch[n] = r.ch[n] || { ans:[], quiz:null, hw:{ see:'', rec:'', act:'' }, hwDone:false, hwDate:'', tries:0 }; st.ans = st.ans || []; st.hw = st.hw || { see:'', rec:'', act:'' }; return st; }
function asenWords(s){ const m = String(s || '').trim().match(/\S+/g); return m ? m.length : 0; }
function asenToday(){ const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function asenLabel(n){ return +n === 99 ? 'Whole book' : ASEN_CFG.unit + ' ' + n; }
function asenPartName(k){ for (let i = 0; i < ASEN_PARTS.length; i++) if (ASEN_PARTS[i][0] === k) return ASEN_PARTS[i][1]; return k; }
function asenEl(){ return $('#asen'); }
function asenN(){ return +asenEl().getAttribute('data-n'); }
function asenFlush(){
  const root = asenEl(); if (!root) return;
  const st = asenSt(+root.getAttribute('data-n')), m = asenRoot().meta;
  const v = k => { const e = root.querySelector('[data-asf="' + k + '"]'); return e ? e.value : null; };
  ['see', 'rec', 'act'].forEach(k => { const x = v(k); if (x !== null) st.hw[k] = x; });
  const c = v('cls'), n = v('name'); if (c !== null) m.cls = c; if (n !== null) m.name = n;
}
function asenCounters(){
  const root = asenEl(); if (!root) return;
  root.querySelectorAll('[data-ascnt]').forEach(el => {
    const k = el.getAttribute('data-ascnt'), t = root.querySelector('[data-asf="' + k + '"]'); if (!t) return;
    const n = asenWords(t.value), rc = asenRecOf(asenSt(+root.getAttribute('data-n')), k);
    el.textContent = rc ? (n ? n + (n === 1 ? ' word + ' : ' words + ') : '') + 'recorded ' + asenRecDur(rc.dur) + ' \u2713' : n + ' / ' + ASEN_MIN + ' words' + (n >= ASEN_MIN ? ' \u2713' : '');
  });
}
function asenInput(){ clearTimeout(ASEN_TMR); ASEN_TMR = setTimeout(() => { asenFlush(); save(); asenCounters(); }, 350); }
function asenPick(i, j){ asenFlush(); const st = asenSt(asenN()); if (st.quiz) return; st.ans[i] = j; save(); asenRefresh(); }
function asenSubmitQuiz(){
  asenFlush(); const n = asenN(), st = asenSt(n), b = asenBank(n);
  if (b.quiz.some((_, i) => st.ans[i] === undefined || st.ans[i] === null)){ toast('Some questions are still unanswered'); return; }
  const score = b.quiz.reduce((s, q, i) => s + (st.ans[i] === q.a ? 1 : 0), 0);
  st.tries = (st.tries || 0) + 1;
  st.quiz = { score:score, total:b.quiz.length, date:asenToday(), tries:st.tries };
  save(); asenRefresh(); toast('Submitted: ' + score + ' / ' + b.quiz.length);
}
function asenRetry(){ asenFlush(); const st = asenSt(asenN()); st.ans = []; st.quiz = null; save(); asenRefresh(); }
function asenHwOk(st, k){ return asenWords(st.hw[k]) >= ASEN_MIN || !!asenRecOf(st, k); }
function asenSubmitHw(){
  asenFlush(); const st = asenSt(asenN());
  if (ASEN_REC.on){ toast('Tap \u201CStop\u201D to finish recording first'); return; }
  if (['see', 'rec', 'act'].some(k => !asenHwOk(st, k))){ save(); toast(ASEN_CFG.rec === false ? 'Please write at least ' + ASEN_MIN + ' words in each part. Saved as a draft.' : 'Write at least ' + ASEN_MIN + ' words in each part, or record it. Saved as a draft.'); asenCounters(); return; }
  st.hwDone = true; st.hwDate = asenToday(); save(); asenRefresh(); toast('Homework done. Thanks be to the Lord.');
}
function asenReopenHw(){ asenFlush(); asenSt(asenN()).hwDone = false; save(); asenRefresh(); }
function asenHwLine(st, k){ const t = String(st.hw[k] || '').trim(), rc = asenRecOf(st, k); return (t ? t : '') + (rc ? (t ? '\n' : '') + '(Answered by voice, ' + asenRecDur(rc.dur) + '; the audio is sent separately.)' : ''); }
function asenReport(n){
  const st = asenSt(n), m = asenRoot().meta, b = asenBank(n), L = [];
  L.push('[321 Bible Study Notes | ' + ASEN_CFG.book + ' | ' + b.title + ' | Self-check]');
  L.push('Class: ' + (m.cls.trim() || '-') + '   Name: ' + (m.name.trim() || '-'));
  L.push(b.verse + ' (' + asenToday() + ')');
  L.push('Quiz: ' + st.quiz.score + '/' + st.quiz.total + (st.quiz.tries > 1 ? ' (attempt ' + st.quiz.tries + ')' : ''));
  L.push('');
  L.push('Homework');
  ASEN_PARTS.forEach(x => L.push(x[1] + ':\n' + asenHwLine(st, x[0])));
  return L.join('\n');
}
async function asenShare(){
  asenFlush(); const n = asenN(), st = asenSt(n);
  if (!st.quiz || !st.hwDone){ toast('Please submit the quiz and finish the homework first'); return; }
  if (!asenRoot().meta.cls.trim()){ toast('Please fill in your class name first'); const e = $('#asen [data-asf="cls"]'); if (e) e.focus(); return; }
  save();
  const text = asenReport(n);
  if (navigator.share){ try { await navigator.share({ text:text }); st.sharedAt = asenToday(); save(); asenRefresh(); return; } catch(e){ if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); st.sharedAt = asenToday(); save(); asenRefresh(); toast('Copied \u2014 paste it into your home group chat and send it to your teaching assistant'); return; } catch(e){}
  prompt('Copy the text below and send it to your home group and your teaching assistant', text);
}
function asenInner(n){
  const b = asenBank(n); if (!b) return '';
  const st = asenSt(n), m = asenRoot().meta, done = !!st.quiz, rec = ASEN_CFG.rec !== false;
  const inp = 'padding:10px;border:1px solid var(--line);border-radius:10px;font:inherit;background:var(--paper);color:var(--ink);min-width:0';
  let h = `<p class="eyebrow">Self-check \u00B7 Quiz and homework</p>
    <p class="muted sm" style="margin:0 0 12px;line-height:1.7">A self-check is a mirror, not a ruler. The focus is on Jesus, not on the score. Everything stays on this phone until you tap \u201CShare\u201D.</p>
    <div class="row" style="margin:0 0 14px;gap:8px;flex-wrap:wrap">
      <input data-asf="cls" style="flex:1 1 150px;${inp}" placeholder="Class name (home group)" aria-label="Class name (home group)" value="${esc(m.cls)}" oninput="asenInput()">
      <input data-asf="name" style="flex:1 1 120px;${inp}" placeholder="Your name" aria-label="Your name" value="${esc(m.name)}" oninput="asenInput()"></div>`;
  h += `<p class="eyebrow" style="margin-top:6px">1. Quiz${done ? ' \u00B7 <span id="asen-score">' + st.quiz.score + ' / ' + st.quiz.total + '</span>' : ''}</p>`;
  b.quiz.forEach((q, i) => {
    h += `<p class="asen-q" style="margin:12px 0 6px;font-weight:600;line-height:1.6">${i + 1}. ${esc(q.q)}</p>`;
    q.o.forEach((o, j) => {
      const sel = st.ans[i] === j;
      let mark = '', cls = sel ? ' sel' : '';
      if (done){ if (j === q.a){ mark = ' \u2713'; cls = ' ok'; } else if (sel){ mark = ' \u2717'; cls = ' no'; } }
      h += `<label class="asen-opt${cls}">
        <input type="radio" name="asenq${i}" ${sel ? 'checked' : ''} ${done ? 'disabled' : ''} onchange="asenPick(${i},${j})" style="margin-top:4px;flex:none"><span>${esc(o)}${mark}</span></label>`;
    });
    if (done) h += `<p class="muted sm asen-exp" style="margin:4px 0 0;line-height:1.7">${esc(q.e)}</p>`;
  });
  h += `<div class="row" style="margin:12px 0 4px">${done
    ? `<button class="btn" onclick="asenRetry()">Retake the quiz</button>`
    : `<button class="btn pri" onclick="asenSubmitQuiz()">Submit</button>`}</div>`;
  h += `<p class="eyebrow" style="margin-top:16px">2. Homework: see, receive, act${st.hwDone ? ' \u00B7 done ' + esc(st.hwDate) : ''}</p>
    <p class="muted sm" style="margin:0 0 6px;line-height:1.7">What matters is that it is real, not that it is polished. ${rec
      ? `Write at least ${ASEN_MIN} words in each part, or tap \u201C\uD83C\uDF99 Say it\u201D to record your answer (up to ${ASEN_REC_MAX / 60} minutes). You may do both.`
      : `Write at least ${ASEN_MIN} words in each part.`}</p>`;
  ASEN_PARTS.forEach(x => {
    h += `<label style="display:block;margin:10px 0 4px;font-weight:600">${x[1]} <span class="muted" data-ascnt="${x[0]}" style="font-weight:400"></span></label>
      <p class="muted sm" style="margin:0 0 4px;line-height:1.6">${esc(b.hw[x[0]])}</p>
      <textarea data-asf="${x[0]}" rows="3" aria-label="${x[1]}" style="width:100%;box-sizing:border-box;${inp}" ${st.hwDone ? 'readonly' : ''} oninput="asenInput()">${esc(st.hw[x[0]])}</textarea>
      <div class="asen-rec" data-asrec="${x[0]}">${asenRecRow(n, st, x[0])}</div>`;
  });
  if (b.hint) h += `<p class="muted sm asen-hint" style="margin:10px 0 0;line-height:1.7">${esc(b.hint)}</p>`;
  h += `<div class="row" style="margin:12px 0 4px">${st.hwDone
    ? `<button class="btn" onclick="asenReopenHw()">Edit the homework</button>`
    : `<button class="btn pri" onclick="asenSubmitHw()">Finish the homework</button>`}</div>`;
  const ready = done && st.hwDone, nr = asenRecCount(st);
  h += `<p class="eyebrow" style="margin-top:16px">3. Share with your home group and teaching assistant${st.sharedAt ? ' \u00B7 shared ' + esc(st.sharedAt) : ''}</p>
    <p class="muted sm" style="margin:0 0 8px;line-height:1.7">The report begins with your class and name, then your quiz score and homework. After you tap the button, choose WhatsApp, LINE or another app, post it in your home group chat, and send it to your teaching assistant.</p>
    <div class="row"><button class="btn pri" ${ready ? '' : 'style="opacity:.55"'} onclick="asenShare()">Share with home group and teaching assistant</button></div>
    ${ready ? '' : `<p class="muted sm" style="margin:6px 0 0">Submit the quiz and finish the homework first.</p>`}
    ${nr ? `<div class="row" style="margin-top:10px"><button class="btn" ${ready ? '' : 'style="opacity:.55"'} onclick="asenShareRec()">Share the recording${nr > 1 ? 's' : ''} (${nr})</button></div>
    <p class="muted sm" style="margin:6px 0 0;line-height:1.7">Recordings are sent separately: share the written report first, then tap this button to send the audio to the same group and to your teaching assistant.</p>` : ''}`;
  return h;
}
/* the tab: wired into en.html as  self:(typeof asenTab === 'function' ? asenTab : cCard) */
function asenTab(n){
  if (!asenBank(n) || (+n === 99 && asenRealCh(99))) return `<div class="card"><p class="muted" style="margin:0">There is no self-check for this ${esc(String(ASEN_CFG.unit).toLowerCase())} yet.</p></div>`;
  setTimeout(asenPaint, 30);
  return asenCard(n);
}
function asenCard(n){ return `<div class="card" id="asen" data-n="${n}">${asenInner(n)}</div>`; }
function asenRefresh(){
  const root = asenEl(); if (!root) return;
  root.innerHTML = asenInner(+root.getAttribute('data-n')); asenPaint();
}
function asenPaint(){ asenCounters(); asenRecPaint(); }
/* whole-book self-check (bank and save key 99; route code ASEN_FINAL) */
function asenHasFinal(){ return !!asenBank(99); }
function asenFinal(){
  setTitle('Whole-book self-check', false);
  return `<div class="sect"><p class="eyebrow">Completion</p><h2 class="big">Whole-book self-check</h2></div>` + (asenHasFinal() ? (setTimeout(asenPaint, 30), asenCard(99)) : `<div class="card"><p class="muted" style="margin:0">This book has no whole-book self-check.</p></div>`)
    + `<div class="hr"></div><div class="row"><button class="btn" onclick="go('course')">\u2039 Back to the course</button></div>`;
}
/* Not go('course', 99): go() stores the chapter in S.last, and the home page would then look up a chapter 99 that does not exist. */
function asenOpenFinal(){ R = { tab:'course', ch:ASEN_FINAL, sub:'' }; render(); window.scrollTo(0, 0); }
function asenCourseRow(){
  if (!asenHasFinal()) return '';
  const st = asenRoot().ch[99], q = st && st.quiz;
  return `<button class="chrow" id="asen-final-row" onclick="asenOpenFinal()"><span class="chn">\u2713</span><span style="flex:1"><b>Whole-book self-check</b><span class="s">Final quiz and homework for the whole book</span>${q ? `<span class="done">\u25CF Submitted ${q.score}/${q.total}${st.hwDone ? ' \u00B7 homework done' : ''}</span>` : ''}</span></button>`;
}
/* progress of one chapter, for anyone who wants to show a mark: { quiz:{score,total}|null, hw:bool, shared:bool } */
function asenProgress(n){ const st = asenRoot().ch[n]; return { quiz:(st && st.quiz) ? { score:st.quiz.score, total:st.quiz.total } : null, hw:!!(st && st.hwDone), shared:!!(st && st.sharedAt) }; }

/* ===== homework recordings: for those who find typing hard =====
   The audio stays in this phone's IndexedDB (ASEN_CFG.db); the save file only keeps length and date. It is sent only when you tap "Share the recordings". */
function asenRecOf(st, k){ return (st.rec && st.rec[k]) || null; }
function asenRecCount(st){ return ['see', 'rec', 'act'].filter(k => asenRecOf(st, k)).length; }
function asenRecDur(s){ s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function asenRecDb(){
  return new Promise((ok, no) => { try { const r = indexedDB.open(ASEN_CFG.db, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('rec'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch(e){ no(e); } });
}
async function asenRecPut(key, val){ const db = await asenRecDb(); return new Promise((ok, no) => { const tx = db.transaction('rec', 'readwrite'); tx.objectStore('rec').put(val, key); tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); }); }
async function asenRecGet(key){ const db = await asenRecDb(); return new Promise((ok, no) => { const q = db.transaction('rec').objectStore('rec').get(key); q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); }); }
async function asenRecRm(key){ const db = await asenRecDb(); return new Promise((ok, no) => { const tx = db.transaction('rec', 'readwrite'); tx.objectStore('rec').delete(key); tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); }); }
function asenRecRow(n, st, k){
  const rc = asenRecOf(st, k), ro = st.hwDone;
  if (ASEN_REC.on && ASEN_REC.k === k && ASEN_REC.n === n)
    return `<div class="asen-recbar on"><span class="asen-dot"></span><b>Recording</b> <span id="asen-rect">0:00</span><button class="btn pri" onclick="asenRecStop()">\u25A0 Stop</button></div>`;
  if (rc) return `<div class="asen-recbar"><audio controls preload="metadata" data-asrecsrc="${n}.${k}"></audio>
      ${ro ? '' : `<button class="btn" onclick="asenRecStart('${k}')">Record again</button><button class="btn" onclick="asenRecDel('${k}', this)">Delete</button>`}</div>
      <p class="muted sm" style="margin:2px 0 0">Recorded ${asenRecDur(rc.dur)} (${esc(rc.at)})</p>`;
  if (ro || ASEN_CFG.rec === false) return '';
  return `<div class="asen-recbar"><button class="btn" onclick="asenRecStart('${k}')">\uD83C\uDF99 Say it (record)</button><span class="muted sm">If typing is hard, just say it.</span></div>`;
}
function asenRecPaint(){
  const root = asenEl(); if (!root) return;
  root.querySelectorAll('audio[data-asrecsrc]').forEach(async a => {
    if (a.src) return; const key = a.getAttribute('data-asrecsrc');
    try { if (!ASEN_REC.urls[key]){ const v = await asenRecGet(key); if (!v || !v.blob) return; ASEN_REC.urls[key] = URL.createObjectURL(v.blob); } a.src = ASEN_REC.urls[key]; } catch(e){}
  });
}
function asenRecMime(){   /* iPhone / Safari record m4a (AAC), which every messaging app can play; other browsers record webm */
  const ua = navigator.userAgent, apple = /iPad|iPhone|iPod/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|Android|Edg/.test(ua));
  const c = apple ? ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'] : ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  try { for (const m of c) if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m; } catch(e){}
  return '';
}
async function asenRecStart(k){
  if (ASEN_REC.on){ toast('Already recording'); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder){ toast('This browser cannot record. Please open the page in Safari or Chrome.'); return; }
  asenFlush(); save();
  try { if (typeof ttsStop === 'function') ttsStop(); } catch(e){}
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio:true }); } catch(e){ toast('No microphone permission: allow the microphone in your phone settings'); return; }
  const mime = asenRecMime(); let mr;
  try { mr = mime ? new MediaRecorder(stream, { mimeType:mime }) : new MediaRecorder(stream); } catch(e){ stream.getTracks().forEach(t => t.stop()); toast('This phone cannot record'); return; }
  Object.assign(ASEN_REC, { on:true, k:k, n:asenN(), mr:mr, stream:stream, chunks:[], t0:Date.now() }); window.__recBusy = true;
  mr.ondataavailable = e => { if (e.data && e.data.size) ASEN_REC.chunks.push(e.data); };
  mr.onstop = asenRecDone; mr.start(1000);
  asenRefresh();
  ASEN_REC.tick = setInterval(() => { const s = (Date.now() - ASEN_REC.t0) / 1000, el = $('#asen-rect'); if (el) el.textContent = asenRecDur(s) + ' / ' + asenRecDur(ASEN_REC_MAX); if (s >= ASEN_REC_MAX) asenRecStop(); }, 500);
}
function asenRecStop(){ if (!ASEN_REC.on || !ASEN_REC.mr) return; try { if (ASEN_REC.mr.state !== 'inactive') ASEN_REC.mr.stop(); else asenRecDone(); } catch(e){ asenRecDone(); } }
async function asenRecDone(){
  if (!ASEN_REC.on) return;
  clearInterval(ASEN_REC.tick); const dur = (Date.now() - ASEN_REC.t0) / 1000, k = ASEN_REC.k, n = ASEN_REC.n, type = (ASEN_REC.mr && ASEN_REC.mr.mimeType) || 'audio/mp4';
  try { ASEN_REC.stream.getTracks().forEach(t => t.stop()); } catch(e){}
  const blob = new Blob(ASEN_REC.chunks, { type:type });
  Object.assign(ASEN_REC, { on:false, mr:null, stream:null, chunks:[] }); window.__recBusy = false;
  if (dur < 1 || !blob.size){ toast('That was too short. Please record again.'); asenRefresh(); return; }
  const key = n + '.' + k;
  try { await asenRecPut(key, { blob:blob, type:type, dur:dur, at:asenToday() }); } catch(e){ toast('Not enough space on this phone: the recording was not saved'); asenRefresh(); return; }
  if (ASEN_REC.urls[key]){ try { URL.revokeObjectURL(ASEN_REC.urls[key]); } catch(e){} delete ASEN_REC.urls[key]; }
  const st = asenSt(n); st.rec = st.rec || {}; st.rec[k] = { dur:Math.round(dur), at:asenToday(), type:type };
  save(); asenRefresh(); toast('Recorded. Tap \u25B6 to listen.');
}
async function asenRecDel(k, btn){
  if (btn && !btn.__sure){ btn.__sure = 1; btn.textContent = 'Tap again to delete'; setTimeout(() => { try { btn.__sure = 0; btn.textContent = 'Delete'; } catch(e){} }, 3000); return; }
  const n = asenN(), st = asenSt(n), key = n + '.' + k;
  try { await asenRecRm(key); } catch(e){}
  if (st.rec) delete st.rec[k];
  if (ASEN_REC.urls[key]){ try { URL.revokeObjectURL(ASEN_REC.urls[key]); } catch(e){} delete ASEN_REC.urls[key]; }
  save(); asenRefresh(); toast('Recording deleted');
}
function asenRecName(n, k, type){
  const m = asenRoot().meta, ext = /mp4|aac|m4a/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm';
  const base = [ASEN_CFG.book, +n === 99 ? 'Whole book' : ASEN_CFG.unit + ' ' + n, asenPartName(k)].concat(m.name.trim() ? [m.name.trim()] : []).join('_');
  return base.replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-') + '.' + ext;
}
async function asenShareRec(){
  asenFlush(); const n = asenN(), st = asenSt(n);
  if (!st.quiz || !st.hwDone){ toast('Please submit the quiz and finish the homework first'); return; }
  const files = [];
  for (const k of ['see', 'rec', 'act']){
    if (!asenRecOf(st, k)) continue;
    let v = null; try { v = await asenRecGet(n + '.' + k); } catch(e){}
    if (!v || !v.blob){ toast('The recording for \u201C' + asenPartName(k) + '\u201D is missing. Please record it again.'); return; }
    files.push(new File([v.blob], asenRecName(n, k, v.type), { type:v.type.split(';')[0] }));
  }
  if (!files.length){ toast('There are no recordings'); return; }
  if (navigator.canShare && navigator.canShare({ files:files })){
    try { await navigator.share({ files:files }); return; } catch(e){ if (e && e.name === 'AbortError') return; }
  }
  /* browsers that cannot share files: download them, then send them yourself */
  files.forEach(f => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); });
  toast('The audio files were downloaded. Please send them to your home group and teaching assistant.');
}
(function(){ if (document.getElementById('asen-css')) return; const st = document.createElement('style'); st.id = 'asen-css';
  st.textContent = `#asen{overflow-wrap:anywhere}.asen-opt{display:flex;gap:8px;align-items:flex-start;padding:9px 10px;margin:4px 0;border:1px solid var(--line);border-radius:10px;line-height:1.55;min-width:0}.asen-opt span{min-width:0}
.asen-opt.sel{background:rgba(0,0,0,.06)}.asen-opt.ok{background:rgba(40,140,70,.14)}.asen-opt.no{background:rgba(190,60,50,.12)}
.asen-rec{margin:8px 0 2px}.asen-recbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.asen-recbar .btn{font-size:17px;padding:10px 14px}.asen-recbar audio{flex:1 1 200px;min-width:0;max-width:100%;height:44px}
.asen-recbar.on{padding:10px 12px;border-radius:12px;border:1.5px solid var(--clay);font-size:18px}.asen-recbar.on .btn{margin-left:auto}.asen-dot{width:12px;height:12px;border-radius:50%;background:var(--clay);animation:asenblink 1s infinite}@keyframes asenblink{50%{opacity:.25}}`;
  document.head.appendChild(st); })();
