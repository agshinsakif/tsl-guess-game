/* =====================  1. YOUR FIREBASE CONFIG  =====================
   Firebase console → Project settings → Your apps → Web app → "Config".
   Paste the values below (these keys are safe to publish; security comes from the Firestore rules). */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDmlEEygEfhvDfJ59kMWb6j_TZKUenNmZ0",
  authDomain: "tsl-guess-game.firebaseapp.com",
  projectId: "tsl-guess-game",
  storageBucket: "tsl-guess-game.firebasestorage.app",
  messagingSenderId: "830265079163",
  appId: "1:830265079163:web:8f773508c5d98e146ab9de"
};
/* ==================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, updatePassword } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocs, setDoc, deleteDoc, collection, writeBatch, serverTimestamp, Timestamp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const EMAIL_DOMAIN = "tsl-guess.app";      // fake e-mail domain used behind usernames
const PAGE = document.body.dataset.page;          // "login" | "game" | "admin"
document.body.insertAdjacentHTML("beforeend", `
<header id="hdr"></header>
<main id="main"></main>
<div class="savebar" id="savebar"><div class="bar"><span id="saveInfo"></span><div class="sp"></div>
  <button class="btn" data-act="discard" data-t="discard"></button><button class="btn pri" data-act="confirm" data-t="confirm"></button></div></div>
<dialog id="dlgPw"><form class="card" method="dialog" id="formPw">
  <h2 style="margin:0 0 4px" data-t="changePw"></h2>
  <label data-t="newPw"></label><input type="password" id="pw1" autocomplete="new-password" required minlength="6">
  <label data-t="repeatPw"></label><input type="password" id="pw2" autocomplete="new-password" required minlength="6">
  <div class="err" id="pwErr"></div>
  <div class="row" style="margin-top:6px"><button type="button" class="btn" data-act="pwClose" data-t="cancel"></button><button class="btn pri" data-t="save"></button></div>
</form></dialog>
<div class="toast" id="toast"></div>`);
const $ = s => document.querySelector(s);
const setFlash = m => sessionStorage.setItem("tsl.flash", m);
const takeFlash = () => { const m = sessionStorage.getItem("tsl.flash") || ""; sessionStorage.removeItem("tsl.flash"); return m; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------------- texts ---------------- */
const TX = {
 en:{title:"Süper Lig Predictor",changePw:"Change password",overall:"Overall",weeksCol:"Weeks won",logCol:"Log",logNote:"Weeks won = weeks where you had the most correct picks alone. Log = log of the odds product, base = number of correct picks.",adminLogin:"Admin",logout:"Log out",password:"Password",username:"Username",signIn:"Sign in",cancel:"Cancel",save:"Save",
  welcome:"Welcome back",loginSub:"Sign in with the account your admin gave you.",adminTitle:"Admin sign in",adminSetup:"Create the admin account",adminSetupSub:"First visit: the admin username and password you choose now are saved and used from then on.",
  repeatPw:"Repeat password",changePw:"Change password",newPw:"New password",game:"Game",admin:"Admin",week:"Week",home:"Home win",draw:"Draw",away:"Away win",
  confirm:"Confirm picks",discard:"Discard",unsaved:n=>`${n} unsaved change${n==1?"":"s"}`,saved:"Picks saved",locked:"Locked",ft:"FT",live:"Live",checking:"Checking…",pending:"Result pending",pullGo:"Release to refresh",refreshed:"Updated",ht:"HT",startsIn:s=>`Starts in ${s}`,liveNote:"Yellow numbers include live matches. The other rankings count a match only after its final score is saved.",
  nextKick:"Next kickoff",in:"in",missing:n=>`You have not picked ${n} open match${n==1?"":"es"} this week.`,allPicked:"All open matches picked ✓",
  standings:"Standings",gameTab:"Game",leagueTab:"Süper Lig",rCorrect:"Correct picks",rOdds:"Odds product (×)",rWc:"Weeks won · correct",rWo:"Weeks won · odds",
  player:"Player",correct:"✓",odds:"Odds ×",weeksWon:"Weeks",weekScores:w=>`Week ${w} scores`,weekLive:"in progress",weekDone:"final",
  noPlayers:"No players yet.",team:"Team",P:"P",W:"W",D:"D",L:"L",GD:"GD",Pts:"Pts",
  errLogin:"Wrong username or password.",errNotAdmin:"This account is not the admin.",errRemoved:"This account was removed.",errPwMatch:"Passwords do not match.",errPwLen:"Use at least 6 characters.",
  errUser:"Username: 2–20 letters, digits, . _ -",errSave:"Some picks could not be saved (match already started, or admin has not synced fixtures yet).",errRecent:"For security, log out and in again, then retry.",
  pwChanged:"Password changed",rules:"How it works: pick 1 / X / 2 for each match and press Confirm. You can change or undo a pick until kickoff. Other players' picks appear when a match starts.",
  aPlayers:"Players",aPlayersSub:"Only you can create accounts. Players cannot sign up themselves.",add:"Add",del:"Delete",reset:"Reset password",
  confirmDel:u=>`Delete ${u}? Their past picks stay in the database but they disappear from the standings.`,newPwFor:u=>`New password for ${u}`,
  aSeason:"Season & data",dataUpdated:"Fixture data updated",startWeek:"Game starts from week",syncNow:"Sync kickoff times",syncOk:n=>`Synced (${n} changed)`,syncNeeded:"Kickoff times changed — syncing…",
  aImport:"Import picks from Excel",aImportSub:"Copies the picks saved in your spreadsheet to player accounts.",
  importBtn:"Import",imported:n=>`${n} picks imported`,skip:"— skip —",refreshCache:"Clear players' pick cache",kickoff:"Kickoff (local)",score:"Score",
  setupTitle:"Almost there",setupText:"Paste your Firebase config at the top of <code>index.html</code> (see README.md).",created:"Created",
  current:"This week",rename:"Rename",newNameFor:u=>`New username for ${u}`,errTaken:"That username is already taken.",deleted:u=>`${u} deleted`,pwReset:u=>`Password reset for ${u}`,startSaved:w=>`Game now starts from week ${w}`,cacheCleared:"Pick cache cleared",savedOv:id=>`Saved ${id}`,added:u=>`Player ${u} added`,renamed:(a,b)=>`${a} → ${b} (picks moved)`,working:"Working…",loadErr:"Could not load. Check your connection and refresh the page.",rTeam:"Correct by team",sortAZ:"A–Z",sortTable:"By standings",teamNote:"Correct picks out of the finished matches of each team (matches where someone picked). The best player in each row is bold.",tab_matches:"Matches",tab_results:"Results",tab_standings:"Standings",viewAll:"All",viewTabs:"Tabs",goals:"Goals",you:"you",none:"—",pick:"Pick"},
 tr:{title:"Süper Lig Predictor",changePw:"Şifre değiştir",overall:"Genel",weeksCol:"Kazanılan hafta",logCol:"Log",logNote:"Kazanılan hafta = tek başına en çok doğru tahmini yaptığın haftalar. Log = oran çarpımının logaritması, taban = doğru tahmin sayısı.",adminLogin:"Yönetici",logout:"Çıkış",password:"Şifre",username:"Kullanıcı adı",signIn:"Giriş yap",cancel:"Vazgeç",save:"Kaydet",
  welcome:"Tekrar hoş geldin",loginSub:"Yöneticinin verdiği hesapla giriş yap.",adminTitle:"Yönetici girişi",adminSetup:"Yönetici hesabını oluştur",adminSetupSub:"İlk giriş: şimdi seçtiğin kullanıcı adı ve şifre kaydedilir ve bundan sonra kullanılır.",
  repeatPw:"Şifre tekrar",changePw:"Şifre değiştir",newPw:"Yeni şifre",game:"Oyun",admin:"Yönetim",week:"Hafta",home:"Ev sahibi",draw:"Beraberlik",away:"Deplasman",
  confirm:"Tahminleri onayla",discard:"Vazgeç",unsaved:n=>`${n} kaydedilmemiş değişiklik`,saved:"Tahminler kaydedildi",locked:"Kilitli",ft:"MS",live:"Canlı",checking:"Kontrol ediliyor…",pending:"Sonuç bekleniyor",pullGo:"Yenilemek için bırak",refreshed:"Güncellendi",ht:"İY",startsIn:s=>`${s} sonra başlıyor`,liveNote:"Sarı sayılar canlı maçları da içerir. Diğer sıralamalar maçı ancak sonucu kaydedilince sayar.",
  nextKick:"Sıradaki maç",in:"",missing:n=>`Bu hafta ${n} açık maça tahmin yapmadın.`,allPicked:"Tüm açık maçlar tahmin edildi ✓",
  standings:"Sıralama",gameTab:"Oyun",leagueTab:"Süper Lig",rCorrect:"Doğru tahmin",rOdds:"Oran çarpımı (×)",rWc:"Kazanılan hafta · doğru",rWo:"Kazanılan hafta · oran",
  player:"Oyuncu",correct:"✓",odds:"Oran ×",weeksWon:"Hafta",weekScores:w=>`${w}. hafta puanları`,weekLive:"devam ediyor",weekDone:"bitti",
  noPlayers:"Henüz oyuncu yok.",team:"Takım",P:"O",W:"G",D:"B",L:"M",GD:"AV",Pts:"P",
  errLogin:"Kullanıcı adı veya şifre yanlış.",errNotAdmin:"Bu hesap yönetici değil.",errRemoved:"Bu hesap silinmiş.",errPwMatch:"Şifreler aynı değil.",errPwLen:"En az 6 karakter kullan.",
  errUser:"Kullanıcı adı: 2–20 harf, rakam, . _ -",errSave:"Bazı tahminler kaydedilemedi (maç başladı ya da yönetici fikstürü henüz eşitlemedi).",errRecent:"Güvenlik için çıkış yapıp tekrar gir, sonra yeniden dene.",
  pwChanged:"Şifre değişti",rules:"Nasıl oynanır: her maç için 1 / X / 2 seç ve Onayla'ya bas. Maç başlayana kadar tahminini değiştirebilir veya geri alabilirsin. Diğer oyuncuların tahminleri maç başlayınca görünür.",
  aPlayers:"Oyuncular",aPlayersSub:"Hesapları sadece sen açabilirsin. Oyuncular kendileri kayıt olamaz.",add:"Ekle",del:"Sil",reset:"Şifre sıfırla",
  confirmDel:u=>`${u} silinsin mi? Eski tahminleri veritabanında kalır ama sıralamadan çıkar.`,newPwFor:u=>`${u} için yeni şifre`,
  aSeason:"Sezon ve veri",dataUpdated:"Fikstür verisi güncellendi",startWeek:"Oyun şu haftadan başlar",syncNow:"Maç saatlerini eşitle",syncOk:n=>`Eşitlendi (${n} değişti)`,syncNeeded:"Maç saatleri değişti — eşitleniyor…",
  aImport:"Excel'den tahmin aktar",aImportSub:"Tablondaki tahminleri oyuncu hesaplarına kopyalar.",
  importBtn:"Aktar",imported:n=>`${n} tahmin aktarıldı`,skip:"— atla —",refreshCache:"Oyuncu tahmin önbelleğini temizle",kickoff:"Başlama (yerel)",score:"Skor",
  setupTitle:"Az kaldı",setupText:"Firebase ayarlarını <code>index.html</code> dosyasının başına yapıştır (README.md'ye bak).",created:"Oluşturuldu",
  current:"Bu hafta",rename:"Yeniden adlandır",newNameFor:u=>`${u} için yeni kullanıcı adı`,errTaken:"Bu kullanıcı adı zaten alınmış.",deleted:u=>`${u} silindi`,pwReset:u=>`${u} şifresi sıfırlandı`,startSaved:w=>`Oyun artık ${w}. haftadan başlıyor`,cacheCleared:"Tahmin önbelleği temizlendi",savedOv:id=>`${id} kaydedildi`,added:u=>`${u} eklendi`,renamed:(a,b)=>`${a} → ${b} (tahminler taşındı)`,working:"Çalışıyor…",loadErr:"Yüklenemedi. Bağlantını kontrol edip sayfayı yenile.",rTeam:"Takıma göre doğru",sortAZ:"A–Z",sortTable:"Puan sırası",teamNote:"Her takımın biten maçlarından (en az bir kişinin tahmin ettiği) kaçı doğru bilindi. Satırdaki en iyi oyuncu kalın.",tab_matches:"Maçlar",tab_results:"Sonuçlar",tab_standings:"Puan Durumu",viewAll:"Hepsi",viewTabs:"Sekmeler",goals:"Gol",you:"sen",none:"—",pick:"Tahmin"}
};
let lang = localStorage.getItem("tsl.lang") || ((navigator.language||"").startsWith("tr") ? "tr" : "en");
const t = (k, ...a) => { const v = TX[lang][k] ?? TX.en[k] ?? k; return typeof v === "function" ? v(...a) : v; };
const LOC = () => lang === "tr" ? "tr-TR" : "en-GB";

/* ---------------- state ---------------- */
const S = { data:null, M:[], byId:{}, weeks:[], ov:{}, cfg:{}, me:null, players:[], picks:{}, draft:{}, week:null, view:"game", tab:"c", side:"game", pane:"matches", now:Date.now() };
let app, auth, db;

/* ---------------- helpers ---------------- */
const effS = m => m.s || (S.live?.[m.id]?.fin ? S.live[m.id].s : null);   // saved score, or ESPN's final score until the Action saves it
const res = m => { const sc = effS(m); if (!sc) return null; const [h, a] = sc.split("-").map(Number); return h > a ? "1" : h < a ? "2" : "X"; };
const team = k => S.data.teams[k] || { n:k, c:k };
// round team badge in the club's own colours (+ short code); drawn here, no club artwork
const BADGE = { ALY:["#f58220","#00964b"], AMD:["#d71920","#0a7d3b"], BJK:["#141414","#ffffff"], CRS:["#0a8f4d","#1b4f9c"], CRM:["#c8102e","#141414"], ERZ:["#1d5fa8","#ffffff"], EYP:["#5b2a86","#f4c20d"], FB:["#0b2a5b","#ffd400"], GS:["#a90432","#fdb913"], GFK:["#d71920","#141414"], GEN:["#d71920","#141414"], GOZ:["#f4c20d","#d71920"], BFK:["#f26522","#0c2340"], KSP:["#0b2a5b","#ffffff"], KOC:["#0a8f4d","#141414"], KON:["#0a7d3b","#ffffff"], SAM:["#d71920","#ffffff"], TS:["#7a1230","#2aa3dc"] };
const logoUrl = k => `logos/${k}.png`;               // club logos live in the logos folder (KEY.png)
const badge = k => { const [a, b] = BADGE[k] || ["#555555", "#ffffff"], v = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), dark = (v[0] * .299 + v[1] * .587 + v[2] * .114) < 150;
  return `<i class="tb" style="--a:${a};--b:${b};--t:${dark ? "#fff" : "#111"}"><b>${esc(team(k).c)}</b><img src="${logoUrl(k)}" alt="" onload="this.parentNode.classList.add('has')" onerror="this.remove()"></i>`; };
// ---- live scores straight from ESPN's public feed (display only; standings use the saved final scores)
const ESPN = "https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/scoreboard";
const ALIASES = { AMD:["Amedspor","Amed"], CRS:["Rizespor"], CRM:["Corum"], BFK:["Basaksehir"], GFK:["Gaziantep"], ERZ:["Erzurum"] };
const nrm = s => (s || "").replace(/ı/g, "i").replace(/İ/g, "I").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
function espnTeam(names) {
  const list = Object.entries(S.data.teams).flatMap(([k, t]) => [t.n, ...(ALIASES[k] || [])].map(a => [nrm(a), k]));
  for (const x of names.map(nrm).filter(Boolean)) {
    const hit = list.find(([a]) => a === x) || list.find(([a]) => a.length >= 5 && (x.includes(a) || a.includes(x)));
    if (hit) return hit[1];
    const pre = [...new Set(list.filter(([a]) => x.length >= 6 && a.startsWith(x.slice(0, 6))).map(h => h[1]))];
    if (pre.length === 1) return pre[0];
  }
  return null;
}
S.live = {};
// newest data.json: straight from the repo (a fresh URL every time, so no cache), the site's own copy as backup
const fetchData = () => fetch("https://raw.githubusercontent.com/agshinsakif/tsl-guess-game/main/data.json?" + Date.now(), { cache:"no-store" })
  .then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { if (!d.matches) throw 0; return d; })
  .catch(() => fetch("data.json?" + Date.now(), { cache:"no-store" }).then(r => r.json()));
async function refreshAll(quiet) {
  if (S.refreshing || S.lock || PAGE === "login") return; S.refreshing = true;
  try {
    const d = await fetchData().catch(() => null); if (d?.matches) { S.data = d; buildMatches(); }
    await loadCfg().catch(() => {});
    if (S.me) { await loadPlayers(); if (PAGE === "game") { await loadPicks(); await pollLive(); } }
    S.now = Date.now(); render();
    if (!quiet) toast(t("refreshed"));
  } catch (e) { console.error(e); } finally { S.refreshing = false; }
}
// result to colour a match: saved final score, else ESPN's live / just-finished score (prov = not counted yet)
const lres = m => {
  if (effS(m)) return { r:res(m), prov:false, live:false };
  const l = S.live[m.id]; if (!l || !started(m)) return null;
  return { r:res({ s:l.s }), prov:true, live:true };
};
const cdShort = ms => { let s = Math.max(0, Math.round((ms - Date.now()) / 60000)); const d = Math.floor(s / 1440), hh = Math.floor(s % 1440 / 60), mm = s % 60, tr = lang === "tr";
  return d ? `${d}${tr ? "g" : "d"} ${hh}${tr ? "s" : "h"}` : hh ? `${hh}${tr ? "s" : "h"} ${mm}${tr ? "dk" : "m"}` : `${mm}${tr ? "dk" : "m"}`; };
function statusPill(m) {
  if (!started(m)) return `<span class="pill soft" data-cd2="${m.kt}">${t("startsIn", cdShort(m.kt))}</span>`;
  if (effS(m)) return `<span class="pill">${t("ft")}</span>`;
  if (!S.live[m.id]) {                                   // started, no score yet: do not say "Live" unless ESPN says so
    if (!S.liveReady) return `<span class="pill soft">${t("checking")}</span>`;
    if (m.kt + 3 * 3600e3 < Date.now()) return `<span class="pill soft">${t("pending")}</span>`;
  }
  const c = (S.live[m.id]?.clock || "").trim();
  if (/^(HT|Halftime|Half Time)$/i.test(c)) return `<span class="pill ylw">${t("ht")}</span>`;
  return `<span class="pill acc livep"><i></i>${t("live")}${c && /\d/.test(c) ? " " + esc(c) : ""}</span>`;
}
const ymd = t => new Date(t).toISOString().slice(0, 10).replace(/-/g, "");
async function pollLive() {
  const now = Date.now(), act = S.M.filter(m => !m.s && m.kt <= now + 60e3 && m.kt > now - 10 * 86400e3);   // every started match whose score is not saved yet
  if (!act.length) { S.liveReady = true; return; }
  let changed = false;
  for (const day of new Set(act.map(m => ymd(m.kt)))) {
    let ev = [];
    try { ev = (await (await fetch(`${ESPN}?dates=${day}`)).json()).events || []; }
    catch (e) { try { ev = (await (await fetch(`${ESPN.replace("site.api", "site.web.api")}?dates=${day}`)).json()).events || []; } catch (e2) { console.warn("live scores unavailable:", e2); continue; } }
    for (const e of ev) {
      const c = e.competitions?.[0]; if (!c) continue;
      const st = c.status || e.status || {}, ty = st.type || {};
      const side = {}; for (const t of c.competitors || []) side[t.homeAway] = t;
      const h = espnTeam([side.home?.team?.displayName, side.home?.team?.shortDisplayName, side.home?.team?.location]);
      const a = espnTeam([side.away?.team?.displayName, side.away?.team?.shortDisplayName, side.away?.team?.location]);
      if (!h || !a) console.warn("live: unknown team", side.home?.team?.displayName, side.away?.team?.displayName);
      const m = h && a && S.byId[`${h}-${a}`]; if (!m || ty.state === "pre") continue;
      const txt = `${ty.name || ""} ${ty.shortDetail || ""} ${ty.detail || ""} ${ty.description || ""}`;
      const fin = ty.state === "post" || ty.completed === true || /FULL_TIME|FINAL|\bFT\b|full[- ]?time/i.test(txt);   // ESPN may say "FT" a little before it flips the state
      const v = { s:`${parseInt(side.home.score) || 0}-${parseInt(side.away.score) || 0}`, fin, clock:ty.shortDetail || st.displayClock || "" };
      if (JSON.stringify(S.live[m.id]) !== JSON.stringify(v)) { S.live[m.id] = v; changed = true; }
    }
  }
  const first = !S.liveReady; S.liveReady = true;
  if ((changed || first) && S.me && PAGE === "game") renderGame();
}
const fmtX = x => !x ? "0" : x >= 1e12 ? x.toExponential(2) : x.toLocaleString(LOC(), { maximumFractionDigits:2 });
const fmtT = ms => new Date(ms).toLocaleTimeString(LOC(), { hour:"2-digit", minute:"2-digit" });
const fmtD = ms => new Date(ms).toLocaleDateString(LOC(), { weekday:"long", day:"numeric", month:"long" });
const started = m => S.now >= m.kt;
const normU = u => (u || "").trim().toLowerCase();
const validU = u => /^[a-z0-9._-]{2,20}$/.test(u);
const rnd = () => Math.random().toString(36).slice(2, 8);
function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove("show"), 2600); }
const pickOf = (u, id) => S.picks[u]?.[id] || null;

function buildMatches() {
  S.M = S.data.matches.map(m => {
    const k = m.k;
    return { ...m, k, kt: Date.parse(k) };
  });
  S.byId = Object.fromEntries(S.M.map(m => [m.id, m]));
  S.weeks = [...new Set(S.M.map(m => m.w))].sort((a, b) => a - b);
}
const weekMatches = w => S.M.filter(m => m.w === w).sort((a, b) => a.kt - b.kt || a.id.localeCompare(b.id));
function activeWeek() {
  for (const w of S.weeks) { const ms = weekMatches(w); if (Math.max(...ms.map(m => m.kt)) + 3 * 3600e3 > S.now) return w; }
  return S.weeks.at(-1);
}
const startWeek = () => S.weeks[0];   // every week counts; weeks without picks simply score 0
const PANES = ["matches", "results", "standings"];
function parseHash() {
  const [a, b] = location.hash.slice(1).split("/");
  if (/^\d+$/.test(a)) return { pane:"matches", week:+a };                      // old style: game.html#15
  return { pane: PANES.includes(a) ? a : "matches", week: +b || null };
}
function syncHash() { history.replaceState(null, "", "#" + S.pane + (S.pane === "standings" ? "" : "/" + S.week)); }
function setWeek(w) { S.week = w; syncHash(); }
function setPane(p) { S.pane = p; syncHash(); }

/* ---------------- scoring ---------------- */
function scores() {
  const sw = startWeek();
  const rows = S.players.map(p => ({ p, c:0, x:1, anyX:false, wk:{}, wc:0, wo:0 }));
  for (const w of S.weeks.filter(w => w >= sw)) {
    const ms = weekMatches(w);
    for (const r of rows) {
      let c = 0, x = 1, any = false;
      for (const m of ms) {
        const rr = res(m); if (!rr) continue;
        if (pickOf(r.p.u, m.id) === rr) { c++; const o = m.o?.[rr]; if (o) { x *= o; any = true; } }
      }
      r.wk[w] = { c, x: any ? x : 0 };
      r.c += c; if (any) { r.x *= x; r.anyX = true; }
    }
    if (ms.every(m => res(m)) && rows.length) {           // complete week: sole leader wins it
      for (const [key, out] of [["c", "wc"], ["x", "wo"]]) {
        const best = Math.max(...rows.map(r => r.wk[w][key]));
        const top = rows.filter(r => r.wk[w][key] === best);
        if (best > 0 && top.length === 1) top[0][out]++;
      }
    }
  }
  rows.forEach(r => { if (!r.anyX) r.x = 0; });
  return rows;
}
function leagueTable(withLive) {
  const T = Object.fromEntries(Object.keys(S.data.teams).map(k => [k, { k, P:0, W:0, D:0, L:0, F:0, A:0, lv:false }]));
  for (const m of S.M) {
    const lv = withLive && !effS(m) && started(m) ? S.live[m.id] : null, sc = effS(m) || lv?.s;   // finished scores count normally; matches in play count here too (marked yellow)
    if (!sc) continue; const [h, a] = sc.split("-").map(Number); const H = T[m.h], A = T[m.a]; if (!H || !A) continue;
    if (lv) H.lv = A.lv = true;
    H.P++; A.P++; H.F += h; H.A += a; A.F += a; A.A += h;
    if (h > a) { H.W++; A.L++; } else if (h < a) { A.W++; H.L++; } else { H.D++; A.D++; }
  }
  return Object.values(T).map(r => ({ ...r, Pts: r.W * 3 + r.D, GD: r.F - r.A }))
    .sort((a, b) => b.Pts - a.Pts || b.GD - a.GD || b.F - a.F || team(a.k).n.localeCompare(team(b.k).n, "tr"));
}

/* ---------------- firebase data ---------------- */
async function loadCfg() { const s = await getDoc(doc(db, "config", "public")); S.cfg = s.exists() ? s.data() : {}; }
async function loadPlayers() {
  const qs = await getDocs(collection(db, "users"));
  S.players = qs.docs.map(d => ({ uid:d.id, ...d.data() })).sort((a, b) => a.d.localeCompare(b.d, "tr"));
}
function cacheGet() {
  try { const c = JSON.parse(localStorage.getItem("tsl.cache") || "{}"); return c.v === (S.cfg.cacheVer || 1) ? c : { v:(S.cfg.cacheVer || 1), d:{} }; }
  catch { return { v:(S.cfg.cacheVer || 1), d:{} }; }
}
async function loadPicks() {
  S.now = Date.now(); const sw = startWeek(); S.picks = {};
  if (S.me.admin) {                                     // admin may read everything
    await Promise.all(S.players.map(async p => {
      const qs = await getDocs(collection(db, "picks", p.u, "m"));
      S.picks[p.u] = Object.fromEntries(qs.docs.map(d => [d.id, d.data().p]));
    }));
    return;
  }
  const mine = await getDocs(collection(db, "picks", S.me.u, "m"));
  S.picks[S.me.u] = Object.fromEntries(mine.docs.map(d => [d.id, d.data().p]));
  // others: only matches that already started (picks are immutable then, so cache them on this device)
  const cache = cacheGet(), todo = [];
  const done = S.M.filter(m => m.w >= sw && m.kt < S.now - 60e3);
  for (const p of S.players) {
    if (p.u === S.me.u) continue; S.picks[p.u] = {};
    for (const m of done) {
      const key = p.u + "|" + m.id;
      if (key in cache.d) { if (cache.d[key]) S.picks[p.u][m.id] = cache.d[key]; }
      else todo.push([p.u, m.id, key]);
    }
  }
  for (let i = 0; i < todo.length; i += 60) {
    await Promise.all(todo.slice(i, i + 60).map(async ([u, id, key]) => {
      try { const s = await getDoc(doc(db, "picks", u, "m", id)); const v = s.exists() ? s.data().p : ""; cache.d[key] = v; if (v) S.picks[u][id] = v; }
      catch (e) { /* not revealed yet on the server: try again next time */ }
    }));
  }
  try { localStorage.setItem("tsl.cache", JSON.stringify(cache)); } catch {}
}
function kickSig() { let h = 0; for (const m of S.M) for (const ch of m.id + m.k) h = (h * 31 + ch.charCodeAt(0)) | 0; return String(h); }
async function syncMatches(force) {                     // admin: copy kickoff times to Firestore (used by the lock rule)
  const sig = kickSig();
  if (!force && S.cfg.syncSig === sig) return null;
  const qs = await getDocs(collection(db, "matches"));
  const have = Object.fromEntries(qs.docs.map(d => [d.id, d.data()]));
  const ch = S.M.filter(m => !have[m.id] || have[m.id].k?.toMillis() !== m.kt || have[m.id].w !== m.w);
  for (let i = 0; i < ch.length; i += 400) {
    const b = writeBatch(db);
    ch.slice(i, i + 400).forEach(m => b.set(doc(db, "matches", m.id), { k: Timestamp.fromMillis(m.kt), w: m.w }));
    await b.commit();
  }
  await setDoc(doc(db, "config", "public"), { syncSig: sig }, { merge:true }); S.cfg.syncSig = sig;
  return ch.length;
}

/* ---------------- auth ---------------- */
async function emailFor(u) { const s = await getDoc(doc(db, "names", u)); return s.exists() ? s.data().email : null; }
async function login(uRaw, pw, wantAdmin) {
  const u = normU(uRaw); const email = validU(u) && await emailFor(u);
  if (!email) throw new Error(t("errLogin"));
  S.wantAdmin = wantAdmin;
  try { await signInWithEmailAndPassword(auth, email, pw); } catch { throw new Error(t("errLogin")); }
}
async function setupAdmin(uRaw, pw) {
  const u = normU(uRaw); if (!validU(u)) throw new Error(t("errUser"));
  const email = `${u}.admin.${rnd()}@${EMAIL_DOMAIN}`;
  S.settingUp = true;
  const cred = await createUserWithEmailAndPassword(auth, email, pw);
  const b = writeBatch(db);
  b.set(doc(db, "config", "admin"), { uid:cred.user.uid, u });
  b.set(doc(db, "names", u), { email, uid:cred.user.uid, admin:true });
  b.set(doc(db, "config", "public"), { adminSet:true, cacheVer:1 }, { merge:true });
  await b.commit(); S.settingUp = false; await onUser(cred.user);
}
async function onUser(user) {
  if (S.settingUp) return;
  if (!user) { S.me = null; if (PAGE === "game") return location.replace("index.html"); return render(); }
  window.__prog?.(60);
  const [a, s] = await Promise.all([getDoc(doc(db, "config", "admin")).catch(() => null), getDoc(doc(db, "users", user.uid)).catch(() => null)]);
  let me = null;
  if (a?.exists() && a.data().uid === user.uid) me = { uid:user.uid, u:a.data().u, d:a.data().u, admin:true };
  else if (s?.exists()) me = { uid:user.uid, ...s.data() };
  window.__prog?.(72);
  if (!me) { setFlash(t("errRemoved")); await signOut(auth); return; }            // sign-out triggers onUser(null)
  if (PAGE === "login") return location.replace(me.admin ? "admin.html" : "game.html");
  if (PAGE === "admin" && !me.admin) {
    S.me = null;
    if (S.wantAdmin) { S.wantAdmin = false; setFlash(t("errNotAdmin")); await signOut(auth); return; }
    return render();                                                              // a player opened admin.html: show the admin login
  }
  S.wantAdmin = false; S.me = me;
  buildMatches(); await loadPlayers(); window.__prog?.(82);
  if (me.admin) { const n = await syncMatches(false).catch(e => (console.warn(e), null)); if (n) toast(t("syncOk", n)); }
  if (PAGE === "game") { await loadPicks(); window.__prog?.(94); const hp = parseHash(); S.pane = hp.pane; S.week = S.weeks.includes(hp.week) ? hp.week : activeWeek(); }
  render();
  if (PAGE === "game") pollLive();                       // ask ESPN right away: the saved data can be older than the match
}

/* ---------------- render ---------------- */
function renderHeader() {
  const li = !!S.me, adm = !!S.me?.admin;
  const brand = `<a class="brand" href="${PAGE === "admin" ? "admin.html" : li ? "game.html" : "index.html"}"><img class="logo" src="logos/league.png" alt=""><span>${t("title")}</span></a>`;
  $("#hdr").innerHTML = `${li ? `<div class="whorow">${brand}</div>` : ""}<div class="bar">
    ${li ? `<div class="whowrap"><button class="who" data-act="whoMenu" aria-haspopup="true">${adm ? "★ " : ""}${esc(S.me.d)} <i>▾</i></button><div class="umenu hidden" id="umenu"><button data-act="pwOpen">${t("changePw")}</button><button data-act="logout">${t("logout")}</button></div></div>` : brand}<div class="sp"></div>
    ${PAGE === "login" ? `<a class="btn sm" href="admin.html">${t("adminLogin")}</a>` : ""}
    ${PAGE === "game" && adm ? `<a class="btn sm" href="admin.html">${t("admin")}</a>` : ""}
    ${PAGE === "admin" && adm ? `<a class="btn sm" href="game.html">${t("game")}</a>` : ""}
    <div class="seg"><button data-act="lang" data-v="en" class="${lang === "en" ? "on" : ""}">EN</button><button data-act="lang" data-v="tr" class="${lang === "tr" ? "on" : ""}">TR</button></div></div>`;
}
function render() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
  document.title = t("title");
  renderHeader();
  window.__bootDone?.();
  if (PAGE === "login") return renderLogin();
  if (PAGE === "admin") return S.me?.admin ? renderAdmin() : renderAdminLogin();
  renderGame();
}
function renderLogin() {
  $("#main").innerHTML = `<div class="login"><form class="card" id="formLogin">
    <h1>${t("welcome")}</h1><div class="mut">${t("loginSub")}</div>
    <label>${t("username")}</label><input type="text" id="lu" autocomplete="username" autocapitalize="none" required>
    <label>${t("password")}</label><input type="password" id="lp" autocomplete="current-password" required>
    <div class="err" id="loginErr">${esc(takeFlash())}</div><button class="btn pri full">${t("signIn")}</button></form></div>`;
  $("#formLogin").onsubmit = async e => {
    e.preventDefault(); $("#loginErr").textContent = "";
    const bt = e.target.querySelector("button"); if (bt.classList.contains("busy")) return; bt.classList.add("busy");
    try { await login($("#lu").value, $("#lp").value, false); } catch (er) { $("#loginErr").textContent = er.message; }
    bt.classList.remove("busy");
  };
}
function renderAdminLogin() {
  const setup = !S.cfg.adminSet;
  $("#main").innerHTML = `<div class="login"><form class="card" id="formAdmin">
    <h1>${setup ? t("adminSetup") : t("adminTitle")}</h1><div class="mut">${setup ? t("adminSetupSub") : ""}</div>
    <label>${t("username")}</label><input type="text" id="admU" autocomplete="username" autocapitalize="none" required>
    <label>${t("password")}</label><input type="password" id="admP" autocomplete="${setup ? "new-password" : "current-password"}" required>
    ${setup ? `<label>${t("repeatPw")}</label><input type="password" id="admP2" autocomplete="new-password" required>` : ""}
    <div class="err" id="admErr">${esc(takeFlash())}</div><button class="btn pri full" id="admGo">${setup ? t("save") : t("signIn")}</button></form></div>`;
  $("#formAdmin").onsubmit = async e => {
    e.preventDefault(); $("#admErr").textContent = "";
    const u = $("#admU").value, p = $("#admP").value, bt = $("#admGo"); if (bt.classList.contains("busy")) return; bt.classList.add("busy");
    try {
      if (setup) {
        if (p !== $("#admP2").value) throw new Error(t("errPwMatch"));
        if (p.length < 6) throw new Error(t("errPwLen"));
        await setupAdmin(u, p);
      } else await login(u, p, true);
    } catch (er) { S.settingUp = false; $("#admErr").textContent = er.message; }
    bt.classList.remove("busy");
  };
}

const fz = n => n.length >= 17 ? "fz1" : n.length >= 13 ? "fz2" : "";
function optBtn(m, p, label) {
  const mine = pickOf(S.me.u, m.id), d = m.id in S.draft ? S.draft[m.id] : mine, r = res(m), st = started(m);
  const cls = ["opt"];
  if (d === p) cls.push("sel");
  if (m.id in S.draft && S.draft[m.id] !== mine && d === p) cls.push("draft");
  const L = lres(m);
  if (L && L.r) { const pre = L.live ? "l" : ""; if (mine === p) cls.push(pre + (L.r === p ? "ok" : "no")); if (L.r === p) cls.push(pre + "res"); }
  const o = m.o?.[p];
  return `<button class="${cls.join(" ")}" data-act="pick" data-id="${m.id}" data-p="${p}" ${st ? "disabled" : ""}><span class="${fz(label)}">${label}</span><small>${o ? o.toFixed(2) : "–"}</small></button>`;
}
const paneHtml = p => p === "results" ? renderResults() : p === "standings" ? renderLeague() : renderMatches();
function renderGame() {
  S.now = Date.now();
  const nav = `<nav class="ptabs">${PANES.map(p => `<button class="${S.pane === p ? "on" : ""}" data-act="pane" data-v="${p}">${t("tab_" + p)}</button>`).join("")}</nav>`;
  $("#main").innerHTML = nav + `<div class="panes" id="panes"><div class="pane" id="pane">${paneHtml(S.pane)}</div></div>`;
  $("#wkSel")?.addEventListener("change", e => { setWeek(+e.target.value); renderGame(); });
  updateSavebar();
}
function renderMatches() {
  const w = S.week, ms = weekMatches(w), me = S.me;
  const isPlayer = !me.admin || S.players.some(p => p.u === me.u);
  const open = ms.filter(m => !started(m)), next = S.M.filter(m => !started(m)).sort((a, b) => a.kt - b.kt)[0];
  const missing = isPlayer ? open.filter(m => !(m.id in S.draft ? S.draft[m.id] : pickOf(me.u, m.id))).length : 0;
  let h = `<section class="narrow">
   <div class="weeknav"><button class="btn" data-act="wk" data-d="-1" ${w === S.weeks[0] ? "disabled" : ""}>‹</button>
    <select id="wkSel">${S.weeks.map(x => `<option value="${x}" ${x === w ? "selected" : ""}>${t("week")} ${x}</option>`).join("")}</select>
    <button class="btn" data-act="wk" data-d="1" ${w === S.weeks.at(-1) ? "disabled" : ""}>›</button>
    ${w === activeWeek() ? `<span class="pill acc">${t("current")}</span>` : ""}<div class="sp"></div></div>`;
  if (next) h += `<div class="card notice"><span class="pill acc">${t("nextKick")}</span><b>${esc(team(next.h).n)} – ${esc(team(next.a).n)}</b><span class="mut">${t("in")} <span data-cd="${next.kt}">${cd(next.kt)}</span></span></div>`;
  if (isPlayer && open.length && !me.admin) h += `<div class="notice mut" style="padding:0 4px 4px">${missing ? "⚠️ " + t("missing", missing) : t("allPicked")}</div>`;
  let day = "";
  for (const m of ms) {
    const dl = fmtD(m.kt); if (dl !== day) { day = dl; h += `<div class="day">${esc(dl)}</div>`; }
    const st = started(m), r = res(m), lv = !m.s && st ? S.live[m.id] : null, shown = m.s || lv?.s;
    const H = team(m.h), A = team(m.a);
    const lab = { "1":esc(H.n), "X":t("draw"), "2":esc(A.n) };
    const others = st ? S.players.filter(p => p.u !== me.u || me.admin).map(p => {
      const pk = pickOf(p.u, m.id); if (!pk) return "";
      const L = lres(m), pre = L?.live ? "l" : "";
      return `<span class="chip ${L?.r ? pre + (pk === L.r ? "ok" : "no") : ""}">${esc(p.d)} · ${pk}</span>`; }).join("") : "";
    h += `<div class="card m"><div class="m-top"><span>${fmtT(m.kt)}</span><span>${statusPill(m)} ${st ? "🔒" : (pickOf(me.u, m.id) ? "✓" : "")}</span></div>
      <div class="teams"><span class="h"><span class="${fz(H.n)}">${esc(H.n)}</span>${badge(m.h)}</span>
      <span class="score ${shown ? "" : "vs"} ${lv && !lv.fin ? "lv" : ""}">${shown ? esc(shown.replace("-", " – ")) : "vs"}</span>
      <span class="a">${badge(m.a)}<span class="${fz(A.n)}">${esc(A.n)}</span></span></div>
      ${isPlayer && !me.admin ? `<div class="opts">${optBtn(m, "1", lab["1"])}${optBtn(m, "X", lab["X"])}${optBtn(m, "2", lab["2"])}</div>` :
        `<div class="opts">${["1","X","2"].map(p => `<div class="opt ${lres(m)?.r === p ? (lres(m).live ? "lres" : "res") : ""}"><span>${lab[p]}</span><small>${m.o?.[p]?.toFixed(2) ?? "–"}</small></div>`).join("")}</div>`}
      ${others ? `<div class="others">${others}</div>` : ""}</div>`;
  }
  return h + `<p class="mut" style="font-size:13px;margin:16px 4px">${t("rules")}</p></section>`;
}
function cd(ms) {
  let s = Math.max(0, Math.round((ms - Date.now()) / 1000)); const d = Math.floor(s / 86400); s %= 86400;
  const hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
  return (d ? d + (lang === "tr" ? "g " : "d ") : "") + (d || hh ? hh + (lang === "tr" ? "s " : "h ") : "") + mm + (lang === "tr" ? "dk" : "m") + (d ? "" : " " + ss + (lang === "tr" ? "sn" : "s"));
}
function rankRows(rows, val) {
  let last, rank = 0;
  return rows.map((r, i) => { const v = val(r); if (v !== last) { rank = i + 1; last = v; } return { r, rank }; });
}
function rankDefs() {
  return { c:[t("rCorrect"), r => r.c, r => r.x, (a, b) => b.c - a.c || b.x - a.x, t("correct"), t("odds")],
           x:[t("rOdds"), r => r.x, r => r.c, (a, b) => b.x - a.x || b.c - a.c, t("odds"), t("correct")],
           wc:[t("rWc"), r => r.wc, r => r.c, (a, b) => b.wc - a.wc || b.c - a.c, t("weeksWon"), t("correct")],
           wo:[t("rWo"), r => r.wo, r => r.x, (a, b) => b.wo - a.wo || b.x - a.x, t("weeksWon"), t("odds")],
           t:[t("rTeam")] };
}
function teamTable() {
  const T = {}; Object.keys(S.data.teams).forEach(k => T[k] = { k, n:0, c:{} });
  for (const m of S.M) {
    const r = res(m); if (!r || !S.players.some(p => pickOf(p.u, m.id))) continue;
    for (const k of [m.h, m.a]) { if (!T[k]) continue; T[k].n++; for (const p of S.players) if (pickOf(p.u, m.id) === r) T[k].c[p.u] = (T[k].c[p.u] || 0) + 1; }
  }
  const mode = localStorage.getItem("tsl.ts") === "table" ? "table" : "az", me = S.me.u;
  const order = mode === "table" ? leagueTable().map(x => x.k) : Object.keys(T).sort((a, b) => team(a).n.localeCompare(team(b).n, "tr"));
  return `<div class="tmhead"><div class="seg"><button data-act="ts" data-v="az" class="${mode === "az" ? "on" : ""}">${t("sortAZ")}</button><button data-act="ts" data-v="table" class="${mode === "table" ? "on" : ""}">${t("sortTable")}</button></div><p class="mut">${t("teamNote")}</p></div>
    <div class="xscroll"><table class="tm"><tr><th>${t("team")}</th>${S.players.map(p => `<th class="${p.u === me ? "me" : ""}">${esc(p.d)}</th>`).join("")}</tr>` +
    order.map(k => { const r = T[k], best = Math.max(0, ...S.players.map(p => r.c[p.u] || 0));
      return `<tr><td><span class="tn">${badge(k)}<span>${esc(team(k).n)}</span></span></td>${S.players.map(p => { const c = r.c[p.u] || 0; return `<td class="${p.u === me ? "me" : ""}">${r.n ? (c === best && best > 0 ? `<b>${c}</b>` : c) + `<span class="mut">/${r.n}</span>` : `<span class="mut">–</span>`}</td>`; }).join("")}</tr>`; }).join("") + `</table></div>`;
}
function rankTable(k, sc) {
  if (k === "t") return teamTable();
  const T = rankDefs()[k], me = S.me.u;
  return `<table><tr><th>#</th><th>${t("player")}</th><th>${T[4]}</th><th>${T[5]}</th></tr>` +
    rankRows([...sc].sort(T[3]), T[1]).map(({ r, rank }) => `<tr class="${r.p.u === me ? "me" : ""}"><td>${rank}</td><td>${esc(r.p.d)}</td>
      <td class="big">${k === "x" ? fmtX(r.x) : T[1](r)}</td><td class="mut">${k === "c" || k === "wo" ? fmtX(T[2](r)) : T[2](r)}</td></tr>`).join("") + `</table>`;
}
function weekLive(u, w, base) {                          // extra correct picks / odds from live (not yet saved) scores
  let n = 0, x = base || 1;
  for (const m of weekMatches(w)) { const L = lres(m); if (!L?.prov || !L.r) continue; const pk = pickOf(u, m.id); if (pk && pk === L.r) { n++; x *= m.o?.[pk] || 1; } }
  return n ? { n, x } : null;
}
const logv = (c, x) => c > 1 && x > 1 ? Math.log(x) / Math.log(c) : null;       // log base (correct picks) of the odds product
const fmtL = v => v == null ? "–" : v.toLocaleString(LOC(), { minimumFractionDigits:2, maximumFractionDigits:2 });
S.sort = S.sort || { r:"c", w:"c" };
function sortRows(rows, k) {                              // always: best on top (player: A–Z)
  const num = (a, b, f) => (f(b) ?? -1) - (f(a) ?? -1);
  const by = { p:(a, b) => a.p.d.localeCompare(b.p.d, "tr"), w:(a, b) => num(a, b, r => r.w), l:(a, b) => num(a, b, r => r.l), c:(a, b) => num(a, b, r => r.c), x:(a, b) => num(a, b, r => r.x) };
  return [...rows].sort((a, b) => by[k](a, b) || by.c(a, b) || by.x(a, b) || by.p(a, b));
}
function sortHead(grp, k) {
  const on = S.sort[grp] === k, lab = { p:t("player"), w:t("weeksCol"), l:t("logCol"), c:t("correct"), x:t("odds") }[k];
  return `<th class="${on ? "son" : ""}"><button class="sh" data-act="srt" data-g="${grp}" data-k="${k}">${lab} <i class="ar">↑</i></button></th>`;
}
function statTable(grp, rows, cell) {                     // rows: {p,c,x,l,live?}
  const me = S.me.u;
  return `<table class="st"><tr>${["p", "w", "l", "c", "x"].map(k => sortHead(grp, k)).join("")}</tr>` +
    sortRows(rows, S.sort[grp]).map(r => `<tr class="${r.p.u === me ? "me" : ""}"><td>${esc(r.p.d)}</td>${cell(r)}</tr>`).join("") + `</table>`;
}
function weekCard(sc, w) {
  const ms = weekMatches(w), done = ms.every(m => res(m));
  const rows = sc.map(r => { const L = weekLive(r.p.u, w, r.wk[w].x), c = r.wk[w].c + (L ? L.n : 0), x = L ? L.x : r.wk[w].x; return { p:r.p, c, x, l:logv(c, x), w:r.wc, live:!!L, sc:r }; });   // saved + live (yellow) scores
  const bc = Math.max(...sc.map(r => r.wk[w].c)), bx = Math.max(...sc.map(r => r.wk[w].x));
  const crown = (v, b, k) => done && b > 0 && v === b && sc.filter(r => r.wk[w][k] === b).length === 1 ? ` <span class="crown">♛</span>` : "";
  return `<div class="card pad"><div class="chead"><h3>${t("weekScores", w)} <span class="pill">${done ? t("weekDone") : t("weekLive")}</span></h3>
    <select id="wkSel">${S.weeks.map(x => `<option value="${x}" ${x === w ? "selected" : ""}>${t("week")} ${x}</option>`).join("")}</select></div>` +
    statTable("w", rows, r => { const lv = r.live ? "lvtot" : "";
      return `<td class="wcol">${r.w}</td><td class="${lv}">${fmtL(r.l)}</td><td class="big ${lv}">${r.c}${crown(r.sc.wk[w].c, bc, "c")}</td><td class="${lv}">${fmtX(r.x)}${crown(r.sc.wk[w].x, bx, "x")}</td>`; }) + `</div>`;
}
function renderResults() {
  const sc = scores();
  if (!sc.length) return `<p class="mut">${t("noPlayers")}</p>`;
  const rows = sc.map(r => ({ p:r.p, c:r.c, x:r.x, w:r.wc, l:logv(r.c, r.x) }));
  return `<div class="rcol">${weekCard(sc, S.week)}
    <div class="card pad"><h3>${t("overall")}</h3>${statTable("r", rows, r => `<td class="wcol">${r.w}</td><td>${fmtL(r.l)}</td><td class="big">${r.c}</td><td>${fmtX(r.x)}</td>`)}<p class="mut note">${t("logNote")}</p></div>
    <div class="card pad"><h3>${t("rTeam")}</h3>${teamTable()}</div></div>`;
}
function renderLeague() {
  return `<div class="card pad narrow"><h3 class="lgh"><img class="lgl" src="logos/league.png" alt="" onerror="this.remove()">${t("leagueTab")}</h3><div class="xscroll"><table class="lgt"><tr><th>#</th><th>${t("team")}</th><th>${t("P")}</th><th>${t("W")}</th><th>${t("D")}</th><th>${t("L")}</th><th>${t("goals")}</th><th>${t("GD")}</th><th>${t("Pts")}</th></tr>` +
    leagueTable(true).map((r, i) => `<tr class="${r.lv ? "lvrow" : ""}"><td>${i + 1}</td><td><span class="tn">${badge(r.k)}<span>${esc(team(r.k).n)}</span></span></td><td>${r.P}</td><td>${r.W}</td><td>${r.D}</td><td>${r.L}</td><td>${r.F}:${r.A}</td><td>${r.GD > 0 ? "+" : ""}${r.GD}</td><td class="big">${r.Pts}</td></tr>`).join("") + `</table></div></div>`;
}
function updateSavebar() {
  const n = Object.keys(S.draft).length;
  $("#savebar").classList.toggle("show", n > 0 && S.pane === "matches");
  $("#saveInfo").textContent = t("unsaved", n);
}
async function confirmPicks() {
  const btn = document.querySelector('[data-act="confirm"]'); btn.disabled = true; btn.classList.add("busy");
  S.now = Date.now(); let failed = 0;
  const items = Object.entries(S.draft).filter(([id]) => !started(S.byId[id]));
  failed += Object.keys(S.draft).length - items.length;
  const ref = id => doc(db, "picks", S.me.u, "m", id);
  const write = (b, [id, p]) => p ? b.set(ref(id), { p, t: serverTimestamp() }) : b.delete(ref(id));
  try { const b = writeBatch(db); items.forEach(it => write(b, it)); await b.commit(); items.forEach(apply); }
  catch {                                               // one locked match breaks the batch: retry one by one
    for (const it of items) { try { const b = writeBatch(db); write(b, it); await b.commit(); apply(it); } catch { failed++; } }
  }
  function apply([id, p]) { S.picks[S.me.u] ??= {}; if (p) S.picks[S.me.u][id] = p; else delete S.picks[S.me.u][id]; }
  S.draft = {}; btn.disabled = false; btn.classList.remove("busy"); renderGame(); toast(failed ? t("errSave") : t("saved"));
}

/* ---------------- admin ---------------- */
function renderAdmin() {
    const upd = new Date(S.data.updated);
  let h = `<div class="agrid">
  <div class="card"><h3>${t("aPlayers")}</h3><div class="mut" style="font-size:13px">${t("aPlayersSub")}</div>
    <form class="row" id="fAdd" style="margin-top:8px"><div><label>${t("username")}</label><input type="text" id="nu" autocapitalize="none" required></div>
    <div><label>${t("password")}</label><input type="text" id="np" required minlength="6"></div><button class="btn pri">${t("add")}</button></form>
    <div class="err" id="addErr"></div>
    <div class="list">${S.players.map(p => `<div class="li"><b>${esc(p.d)}</b>
      <button class="btn sm" data-act="renameUser" data-uid="${p.uid}">${t("rename")}</button>
      <button class="btn sm" data-act="resetPw" data-uid="${p.uid}">${t("reset")}</button>
      <button class="btn sm danger" data-act="delUser" data-uid="${p.uid}">${t("del")}</button></div>`).join("") || `<p class="mut">${t("noPlayers")}</p>`}</div></div>
  <div class="card"><h3>${t("aSeason")}</h3>
    <p class="mut" style="font-size:13px;margin:4px 0">${t("dataUpdated")}: <b>${upd.toLocaleString(LOC())}</b></p>
    <div class="row" style="margin-top:14px"><button class="btn" data-act="sync">${t("syncNow")}</button><button class="btn" data-act="bumpCache">${t("refreshCache")}</button></div></div>
  </div>
`;
  $("#main").innerHTML = h;
  $("#fAdd").onsubmit = async e => {
    e.preventDefault(); if (S.lock) return; S.lock = true;
    const bt = e.target.querySelector("button"); bt.classList.add("busy"); $("#addErr").textContent = "";
    try { const n = $("#nu").value.trim(); await createPlayer(n, $("#np").value); renderAdmin(); toast(t("added", n)); }
    catch (er) { $("#addErr").textContent = er.message; }
    finally { S.lock = false; bt.classList.remove("busy"); }
  };
}
let secAuth;
async function newAuthUser(u, pw) {
  if (pw.length < 6) throw new Error(t("errPwLen"));
  secAuth ??= getAuth(initializeApp(FIREBASE_CONFIG, "secondary"));   // creating a user here keeps the admin signed in
  const email = `${u}.${rnd()}@${EMAIL_DOMAIN}`;
  const cred = await createUserWithEmailAndPassword(secAuth, email, pw); await signOut(secAuth);
  return { uid:cred.user.uid, email };
}
async function createPlayer(dRaw, pw) {
  const d = dRaw.trim(), u = normU(d);
  if (!validU(u)) throw new Error(t("errUser"));
  if (await emailFor(u)) throw new Error("“" + u + "” ✗");
  const { uid, email } = await newAuthUser(u, pw);
  const b = writeBatch(db);
  b.set(doc(db, "users", uid), { u, d, c:serverTimestamp() });
  b.set(doc(db, "names", u), { email, uid });
  await b.commit(); await loadPlayers();
}
async function resetPlayer(p, pw) {
  const { uid, email } = await newAuthUser(p.u, pw);
  const b = writeBatch(db);
  b.set(doc(db, "users", uid), { u:p.u, d:p.d, c:serverTimestamp() });
  b.set(doc(db, "names", p.u), { email, uid });
  b.delete(doc(db, "users", p.uid));
  await b.commit(); await loadPlayers();
}
async function renamePlayer(p, raw) {
  const d = raw.trim(), u = normU(d);
  if (!validU(u)) throw new Error(t("errUser"));
  if (u === p.u) { await setDoc(doc(db, "users", p.uid), { d }, { merge:true }); await loadPlayers(); return; }   // only the display spelling changes
  if (await emailFor(u)) throw new Error(t("errTaken"));
  const nm = await getDoc(doc(db, "names", p.u));
  const old = await getDocs(collection(db, "picks", p.u, "m"));
  for (let i = 0; i < old.docs.length; i += 400) {                       // 1) copy picks to the new name
    const b = writeBatch(db);
    old.docs.slice(i, i + 400).forEach(x => b.set(doc(db, "picks", u, "m", x.id), x.data()));
    await b.commit();
  }
  const b = writeBatch(db);                                              // 2) switch the account to the new name
  b.set(doc(db, "users", p.uid), { u, d }, { merge:true });
  b.set(doc(db, "names", u), { email: nm.data().email, uid: p.uid });
  b.delete(doc(db, "names", p.u));
  await b.commit();
  for (let i = 0; i < old.docs.length; i += 400) {                       // 3) remove the old picks
    const c = writeBatch(db);
    old.docs.slice(i, i + 400).forEach(x => c.delete(doc(db, "picks", p.u, "m", x.id)));
    await c.commit();
  }
  await bumpCache(); await loadPlayers(); await loadPicks();
}
async function deletePlayer(p) {
  const b = writeBatch(db); b.delete(doc(db, "users", p.uid)); b.delete(doc(db, "names", p.u)); await b.commit(); await loadPlayers();
}
async function bumpCache() { const v = (S.cfg.cacheVer || 1) + 1; await setDoc(doc(db, "config", "public"), { cacheVer:v }, { merge:true }); S.cfg.cacheVer = v; }

/* ---------------- events ---------------- */
const ASYNC = new Set(["confirm", "delUser", "resetPw", "renameUser", "sync", "bumpCache"]);
document.addEventListener("click", e => { if (!e.target.closest(".whowrap")) $("#umenu")?.classList.add("hidden"); });
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const act = b.dataset.act;
  if (b.classList.contains("busy")) return;
  const slow = ASYNC.has(act);
  if (slow) { if (S.lock) return; S.lock = true; b.classList.add("busy"); }   // one slow action at a time, button shows a spinner
  try {
    if (act === "lang") { lang = b.dataset.v; localStorage.setItem("tsl.lang", lang); render(); }
    else if (act === "logout") { if (Object.keys(S.draft).length && !confirm(t("unsaved", Object.keys(S.draft).length) + " — " + t("logout") + "?")) return; S.draft = {}; await signOut(auth); }
    else if (act === "wk") { const i = S.weeks.indexOf(S.week) + +b.dataset.d; if (S.weeks[i] != null) { setWeek(S.weeks[i]); renderGame(); } }
    else if (act === "tab") { S.tab = b.dataset.v; renderGame(); }
    else if (act === "pane") { setPane(b.dataset.v); renderGame(); }
    else if (act === "ts") { localStorage.setItem("tsl.ts", b.dataset.v); renderGame(); }
    else if (act === "srt") { S.sort[b.dataset.g] = b.dataset.k; renderGame(); }
    else if (act === "rv") { localStorage.setItem("tsl.rv", b.dataset.v); renderGame(); }
    else if (act === "pick") {
      const id = b.dataset.id, p = b.dataset.p, m = S.byId[id]; if (started(m)) return;
      const saved = pickOf(S.me.u, id), cur = id in S.draft ? S.draft[id] : saved;
      const next = cur === p ? null : p;                 // tap again = undo
      if (next === saved) delete S.draft[id]; else S.draft[id] = next;
      renderGame();
    }
    else if (act === "discard") { S.draft = {}; renderGame(); }
    else if (act === "confirm") await confirmPicks();
    else if (act === "whoMenu") { $("#umenu").classList.toggle("hidden"); }
    else if (act === "pwOpen") { $("#umenu")?.classList.add("hidden"); $("#pwErr").textContent = ""; $("#formPw").reset(); $("#dlgPw").showModal(); }
    else if (act === "pwClose") $("#dlgPw").close();
    else if (act === "delUser") { const p = S.players.find(x => x.uid === b.dataset.uid); if (confirm(t("confirmDel", p.d))) { await deletePlayer(p); renderAdmin(); toast(t("deleted", p.d)); } }
    else if (act === "resetPw") { const p = S.players.find(x => x.uid === b.dataset.uid); const pw = prompt(t("newPwFor", p.d)); if (pw) { await resetPlayer(p, pw); renderAdmin(); toast(t("pwReset", p.d)); } }
    else if (act === "renameUser") { const p = S.players.find(x => x.uid === b.dataset.uid), old = p.d; const nv = prompt(t("newNameFor", old), old);
      if (nv && nv.trim() !== old) { await renamePlayer(p, nv); renderAdmin(); toast(t("renamed", old, nv.trim())); } }
    else if (act === "sync") { const n = await syncMatches(true); toast(t("syncOk", n)); }
    else if (act === "bumpCache") { await bumpCache(); toast(t("cacheCleared")); }
  } catch (er) { console.error(er); toast(er.code === "auth/requires-recent-login" ? t("errRecent") : (er.message || "Error")); }
  finally { if (slow) { S.lock = false; b.classList.remove("busy"); } }
});
$("#formPw").onsubmit = async e => {
  e.preventDefault(); const a = $("#pw1").value, b = $("#pw2").value;
  if (a !== b) return $("#pwErr").textContent = t("errPwMatch");
  try { await updatePassword(auth.currentUser, a); $("#dlgPw").close(); toast(t("pwChanged")); }
  catch (er) { $("#pwErr").textContent = er.code === "auth/requires-recent-login" ? t("errRecent") : er.message; }
};
window.addEventListener("hashchange", () => {            // editing the address (#results/15) or back/forward
  if (PAGE !== "game" || !S.me || !S.weeks.length) return;
  const hp = parseHash(); S.pane = hp.pane; if (S.weeks.includes(hp.week)) S.week = hp.week; renderGame();
});
(function pullToRefresh() {
  if (PAGE === "login") return;
  const bar = document.createElement("div"); bar.id = "ptr"; bar.innerHTML = "<span></span>"; document.body.appendChild(bar);
  let y0 = null, dy = 0;
  const reset = () => { bar.classList.remove("spin", "ready"); bar.style.transform = ""; bar.style.opacity = 0; };
  addEventListener("touchstart", e => { y0 = (scrollY <= 0 && e.touches.length === 1 && !S.refreshing && !e.target.closest("select,input,textarea,dialog,.savebar")) ? e.touches[0].clientY : null; dy = 0; }, { passive:true });
  addEventListener("touchmove", e => {
    if (y0 == null) return; if (scrollY > 0) { y0 = null; reset(); return; }
    dy = Math.max(0, e.touches[0].clientY - y0);
    bar.style.transform = `translate(-50%, ${Math.min(dy * 0.45, 64)}px)`; bar.style.opacity = Math.min(1, dy / 70); bar.classList.toggle("ready", dy > 110);
  }, { passive:true });
  addEventListener("touchend", async () => {
    if (y0 == null) return; const go = dy > 110; y0 = null; dy = 0;
    if (!go) return reset();
    bar.classList.add("spin"); bar.style.transform = "translate(-50%, 44px)"; bar.style.opacity = 1;
    await refreshAll(); reset();
  }, { passive:true });
  addEventListener("touchcancel", () => { y0 = null; reset(); }, { passive:true });
})();
let hiddenAt = 0;                                        // coming back to the app after a while (iPhone home-screen app) = refresh
document.addEventListener("visibilitychange", () => {
  if (document.hidden) hiddenAt = Date.now();
  else if (hiddenAt && Date.now() - hiddenAt > 90e3 && S.me) refreshAll(true);
});
window.addEventListener("pageshow", e => { if (e.persisted && S.me) refreshAll(true); });
window.addEventListener("beforeunload", e => { if (Object.keys(S.draft).length) e.preventDefault(); });
setInterval(() => {                                     // live countdown + lock matches at kickoff
  document.querySelectorAll("[data-cd]").forEach(el => el.textContent = cd(+el.dataset.cd));
  document.querySelectorAll("[data-cd2]").forEach(el => el.textContent = t("startsIn", cdShort(+el.dataset.cd2)));
  if (S.me && PAGE === "game" && S.pane === "matches" && S.M.some(m => m.w === S.week && m.kt > S.now && m.kt <= Date.now())) {
    for (const id of Object.keys(S.draft)) if (S.byId[id].kt <= Date.now()) delete S.draft[id];
    renderGame();
  }
}, 1000);
setInterval(() => { if (S.me && PAGE === "game" && !Object.keys(S.draft).length) loadPicks().then(renderGame); }, 5 * 60e3);
setInterval(() => { if (S.me && PAGE === "game" && !document.hidden) pollLive(); }, 60e3);   // live scores every minute

/* ---------------- boot ---------------- */
(async function boot() {
  renderHeader();
  if (FIREBASE_CONFIG.apiKey.startsWith("PASTE")) {
    $("#main").innerHTML = `<div class="card setup"><h2>${t("setupTitle")}</h2><p>${t("setupText")}</p></div>`; return;
  }
  window.__prog?.(25);
  try {
    S.data = await (window.__data || fetch("data.json?" + Date.now()).then(r => r.json()));   // already downloading since the page opened
    window.__prog?.(40);
    buildMatches();
    app = initializeApp(FIREBASE_CONFIG); auth = getAuth(app); db = getFirestore(app);
    await loadCfg().catch(() => {});
    window.__prog?.(52);
  } catch (e) { console.error(e); window.__bootFail?.(t("loadErr")); return; }
  onAuthStateChanged(auth, u => onUser(u).catch(e => { console.error(e); window.__bootFail?.(t("loadErr")); }));
})();

/* no pinch-zoom (iOS ignores user-scalable) */
["gesturestart","gesturechange","gestureend"].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
/* swipe between the 3 tabs: the next tab slides in under your finger */
if (PAGE === "game") {
  let g = null, busy = false;
  const GAP = 16;
  const tabOn = p => document.querySelectorAll(".ptabs button").forEach(b => b.classList.toggle("on", b.dataset.v === p));
  const clearAdj = () => { g?.adj?.remove(); if (g) g.adj = null; };
  addEventListener("touchstart", e => {
    g = null; if (busy || e.touches.length !== 1 || !$("#pane")) return;
    if (e.target.closest("select,input,textarea,dialog,.savebar,.umenu")) return;
    const xs = e.target.closest(".xscroll"); if (xs && xs.scrollWidth > xs.clientWidth + 2) return;
    g = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), mode: null, adj: null, dir: 0, dx: 0 };
  }, { passive:true });
  addEventListener("touchmove", e => {
    if (!g || g.mode === "v") return;
    const t0 = e.touches[0], dx = t0.clientX - g.x, dy = t0.clientY - g.y;
    if (!g.mode) { if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; g.mode = Math.abs(dx) > Math.abs(dy) * 1.3 ? "h" : "v"; if (g.mode === "v") return; $("#panes").classList.add("dragging"); }
    const pn = $("#pane"), W = $("#panes").clientWidth, dir = dx < 0 ? 1 : -1;
    if (dir !== g.dir) { clearAdj(); g.dir = dir; const np = PANES[PANES.indexOf(S.pane) + dir];
      if (np) { const d = document.createElement("div"); d.className = "pane adj"; d.innerHTML = paneHtml(np); $("#panes").appendChild(d); g.adj = d; } }
    g.dx = dx; const tx = g.adj ? dx : dx * 0.25;
    tabOn(g.adj && Math.abs(dx) > W * 0.2 ? PANES[PANES.indexOf(S.pane) + dir] : S.pane);   // title follows the finger
    pn.style.transform = `translateX(${tx}px)`;
    if (g.adj) g.adj.style.transform = `translateX(${dir * (W + GAP) + tx}px)`;
  }, { passive:true });
  const end = () => {
    if (!g || g.mode !== "h") { g = null; return; }
    const st = g, pn = $("#pane"), box = $("#panes"), W = box.clientWidth, dx = st.dx;
    const fast = Math.abs(dx) / Math.max(1, Date.now() - st.t) > 0.5 && Math.abs(dx) > 40;
    const commit = !!st.adj && (Math.abs(dx) > W * 0.3 || fast);
    busy = true; g = null;
    const tr = "transform .24s ease-out"; pn.style.transition = tr; if (st.adj) st.adj.style.transition = tr;
    tabOn(commit ? PANES[PANES.indexOf(S.pane) + st.dir] : S.pane);   // tab title changes at once
    pn.style.transform = `translateX(${commit ? -st.dir * (W + GAP) : 0}px)`;
    if (st.adj) st.adj.style.transform = `translateX(${commit ? 0 : st.dir * (W + GAP)}px)`;
    setTimeout(() => {
      busy = false;
      if (commit) { setPane(PANES[PANES.indexOf(S.pane) + st.dir]); renderGame(); scrollTo(0, 0); }
      else { st.adj?.remove(); pn.style.transition = ""; pn.style.transform = ""; box.classList.remove("dragging"); }
    }, 250);
  };
  addEventListener("touchend", end, { passive:true });
  addEventListener("touchcancel", end, { passive:true });
}
