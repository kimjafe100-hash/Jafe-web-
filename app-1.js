/* ============================================================
   JAFE — app logic
   Storage: localStorage for personal device prefs (language,
   theme, session pointer) + Firebase Firestore for shared data
   (user directory, saved quotes, like counts, admin profile).
   Sign up / sign in run on real Firebase Authentication.
   ============================================================ */

(function(){
  "use strict";

  /* ---------------- DATA: QUOTES ---------------- */
  // Each quote: { en, sw, ref (optional source/citation) }
  const QUOTES = {
    love: [
      {en:"Love isn't proven by words, but by the quiet act of staying.", sw:"Mapenzi hayathibitishwi na maneno, bali na kitendo cha kukaa kimya na kuendelea kuwepo.", ref:"JAFE Originals"},
      {en:"The best relationships are built by two people who refuse to give up on each other.", sw:"Mahusiano bora yanajengwa na watu wawili wanaokataa kukatishana tamaa.", ref:"JAFE Originals"},
      {en:"To love is to be willing to be changed by another person.", sw:"Kupenda ni kukubali kubadilishwa na mtu mwingine.", ref:"JAFE Originals"},
      {en:"A good partner doesn't complete you — they remind you that you were never broken.", sw:"Mpenzi mzuri hakukamilishi — anakukumbusha kwamba haukuwa umevunjika kamwe.", ref:"JAFE Originals"},
      {en:"Real love is patient with the version of you that's still healing.", sw:"Mapenzi ya kweli yana subira na sehemu yako inayoponya bado.", ref:"JAFE Originals"},
      {en:"You don't fall in love. You build it, one honest day at a time.", sw:"Hupendani kwa bahati. Mnajenga upendo, siku moja ya ukweli kwa wakati.", ref:"JAFE Originals"},
      {en:"The right person makes distance feel smaller and silence feel safe.", sw:"Mtu sahihi hufanya umbali uhisi mdogo na ukimya uhisi salama.", ref:"JAFE Originals"},
      {en:"Choose someone who is a peaceful place to come home to.", sw:"Chagua mtu ambaye ni mahali pa amani pa kurudi nyumbani.", ref:"JAFE Originals"},
      {en:"Trust is built in drops and lost in buckets — handle it gently.", sw:"Imani hujengwa kwa matone na hupotea kwa madebe — ishike kwa upole.", ref:"JAFE Originals"},
      {en:"A relationship without communication is two people guessing in the dark.", sw:"Uhusiano bila mawasiliano ni watu wawili wanaobahatisha gizani.", ref:"JAFE Originals"},
    ],
    business: [
      {en:"A business that only chases profit eventually loses the customer who paid for it.", sw:"Biashara inayofukuzia faida tu, hatimaye humpoteza mteja aliyeilipia.", ref:"JAFE Originals"},
      {en:"Cash flow keeps you alive; vision decides if it's worth staying alive for.", sw:"Mzunguko wa fedha unakuishi; dira ndiyo huamua kama inafaa kuishi kwa ajili yake.", ref:"JAFE Originals"},
      {en:"The market doesn't pay for effort. It pays for problems solved.", sw:"Soko halilipi jitihada. Linalipa matatizo yaliyotatuliwa.", ref:"JAFE Originals"},
      {en:"Small, consistent profit beats a big plan that never launches.", sw:"Faida ndogo ya kudumu inashinda mpango mkubwa usiozinduliwa kamwe.", ref:"JAFE Originals"},
      {en:"Your reputation is a balance sheet nobody can audit but everyone can read.", sw:"Heshima yako ni daftari la fedha lisiloweza kuhakikiwa na mtu, lakini kila mtu anaweza kulisoma.", ref:"JAFE Originals"},
      {en:"Negotiate the price, never the integrity.", sw:"Jadiliana kuhusu bei, kamwe usijadiliane kuhusu uadilifu.", ref:"JAFE Originals"},
      {en:"The first sale is luck. The hundredth sale is a system.", sw:"Mauzo ya kwanza ni bahati. Mauzo ya mia ni mfumo.", ref:"JAFE Originals"},
      {en:"Debt is a tool when it builds something; a trap when it covers a lifestyle.", sw:"Mkopo ni zana unapojenga kitu; ni mtego unapofunika maisha ya kujionyesha.", ref:"JAFE Originals"},
      {en:"Customers forgive a mistake. They rarely forgive being ignored.", sw:"Wateja husamehe kosa. Mara nyingi hawasamehe kupuuzwa.", ref:"JAFE Originals"},
      {en:"Price tells the market what you think you're worth.", sw:"Bei humwambia soko unajiona una thamani gani.", ref:"JAFE Originals"},
    ],
    education: [
      {en:"What you learn under pressure is what you keep for life.", sw:"Unachojifunza chini ya msukumo ni kile unachokibeba maisha yote.", ref:"JAFE Originals"},
      {en:"A degree opens a door. Discipline is what keeps you in the room.", sw:"Shahada hufungua mlango. Nidhamu ndiyo hukubakisha chumbani.", ref:"JAFE Originals"},
      {en:"Ask the question that makes you look foolish for thirty seconds, not the one that keeps you foolish for thirty years.", sw:"Uliza swali litakalokufanya uonekane mjinga kwa sekunde thelathini, si lile litakalokufanya uwe mjinga kwa miaka thelathini.", ref:"JAFE Originals"},
      {en:"Read what is hard before you decide reading isn't for you.", sw:"Soma kile kigumu kabla ya kuamua kusoma si kwako.", ref:"JAFE Originals"},
      {en:"Knowledge without practice is just a well-dressed opinion.", sw:"Elimu bila vitendo ni maoni yaliyovalishwa vizuri tu.", ref:"JAFE Originals"},
      {en:"The slow student who finishes is ahead of the fast one who quit.", sw:"Mwanafunzi mwepesi anayemaliza yupo mbele ya mwepesi aliyekata tamaa.", ref:"JAFE Originals"},
      {en:"Every expert was once a beginner who didn't quit on the boring days.", sw:"Kila mtaalamu alikuwa mwanzilishi aliyekataa kukata tamaa siku za kuchosha.", ref:"JAFE Originals"},
      {en:"Curiosity is the only school fee that never runs out.", sw:"Udadisi ni ada ya shule pekee isiyoisha kamwe.", ref:"JAFE Originals"},
      {en:"You don't need to be the smartest in the room — you need to be the most consistent.", sw:"Haukuhitaji kuwa mwerevu zaidi chumbani — unahitaji kuwa wa kudumu zaidi.", ref:"JAFE Originals"},
      {en:"Mistakes are tuition. Pay it once and remember the lesson.", sw:"Makosa ni ada ya masomo. Lipa mara moja na ukumbuke somo.", ref:"JAFE Originals"},
    ],
    motivation: [
      {en:"Discipline is choosing what you want most over what you want now.", sw:"Nidhamu ni kuchagua unachokitaka zaidi badala ya unachokitaka sasa hivi.", ref:"JAFE Originals"},
      {en:"You won't always feel ready. Start anyway — readiness is built by starting.", sw:"Hutahisi tayari kila wakati. Anza hata hivyo — utayari hujengwa kwa kuanza.", ref:"JAFE Originals"},
      {en:"Small steps taken daily outrun big plans taken occasionally.", sw:"Hatua ndogo zinazopigwa kila siku huzidi mipango mikubwa inayofanyika mara chache.", ref:"JAFE Originals"},
      {en:"Tired is not the same as done. Rest, then return.", sw:"Kuchoka si sawa na kukamilisha. Pumzika, kisha urejee.", ref:"JAFE Originals"},
      {en:"Nobody is coming to do your push-ups, study your notes, or make your calls. That part is yours.", sw:"Hakuna atakayekuja kufanya push-up zako, kusoma notisi zako, au kupiga simu zako. Sehemu hiyo ni yako.", ref:"JAFE Originals"},
      {en:"Your future is built in the rooms nobody is watching you in.", sw:"Maisha yako ya baadaye yanajengwa katika vyumba ambavyo hakuna anayekuangalia.", ref:"JAFE Originals"},
      {en:"Comparison steals the joy of your own pace.", sw:"Kulinganisha kunaiba furaha ya kasi yako mwenyewe.", ref:"JAFE Originals"},
      {en:"The version of you that gives up today will have to start over tomorrow. Just keep going.", sw:"Wewe wa leo anayekata tamaa atalazimika kuanza tena kesho. Songa mbele tu.", ref:"JAFE Originals"},
      {en:"Motivation gets you started. Habit is what finishes the job.", sw:"Motisha hukuanzisha. Tabia ndiyo humalizia kazi.", ref:"JAFE Originals"},
      {en:"You are not behind. You are exactly where your effort has placed you — change the effort, change the place.", sw:"Haujachelewa. Upo sawasawa na pale jitihada yako ilipokuweka — badilisha jitihada, badilisha mahali.", ref:"JAFE Originals"},
    ],
    faith_christian: [
      {en:"Trust in the Lord with all your heart, and do not rely on your own understanding.", sw:"Mtumaini Bwana kwa moyo wako wote, wala usizitegemee akili zako.", ref:"Proverbs 3:5"},
      {en:"I can do all things through him who strengthens me.", sw:"Naweza kufanya mambo yote katika yeye anitiaye nguvu.", ref:"Philippians 4:13"},
      {en:"For I know the plans I have for you — plans for peace, not disaster, to give you a future filled with hope.", sw:"Kwa maana nayajua mawazo niliyowawazia ninyi, ndiyo mawazo ya amani, wala si ya mabaya, kuwapa ninyi tumaini siku zenu za mwisho.", ref:"Jeremiah 29:11"},
      {en:"Above all else, guard your heart, for everything you do flows from it.", sw:"Ulinde moyo wako kuliko vitu vyote uvilindavyo, maana ndio chanzo cha uzima.", ref:"Proverbs 4:23"},
      {en:"Be strong and courageous; do not be afraid, for the Lord your God goes with you.", sw:"Uwe hodari na shujaa; usiogope, kwa kuwa Bwana, Mungu wako, yu pamoja nawe.", ref:"Joshua 1:9"},
      {en:"Love is patient, love is kind. It does not envy, it does not boast.", sw:"Upendo huvumilia, hufadhili. Upendo hauoni wivu, haujivuni.", ref:"1 Corinthians 13:4"},
      {en:"Cast all your anxiety on him because he cares for you.", sw:"Mtwike yeye fadhaa zenu zote, kwa kuwa yeye hujishughulisha nanyi.", ref:"1 Peter 5:7"},
      {en:"Commit your work to the Lord, and your plans will be established.", sw:"Mkabidhi Bwana kazi zako, na mashauri yako yatathibitika.", ref:"Proverbs 16:3"},
    ],
    faith_islamic: [
      {en:"Indeed, with hardship comes ease.", sw:"Hakika pamoja na taabu huja faraja.", ref:"Qur'an 94:5–6"},
      {en:"So remember Me; I will remember you.", sw:"Basi nikumbukeni, Mimi nitakukumbukeni.", ref:"Qur'an 2:152"},
      {en:"Allah does not burden a soul beyond what it can bear.", sw:"Mwenyezi Mungu hamlazimishi mtu zaidi ya alivyomjalia.", ref:"Qur'an 2:286"},
      {en:"And rely upon Allah; and sufficient is Allah as Disposer of affairs.", sw:"Na mtegemeeni Mwenyezi Mungu, na Mwenyezi Mungu anatosha kuwa Mtegemewa.", ref:"Qur'an 4:81"},
      {en:"Indeed, Allah loves those who rely upon Him.", sw:"Hakika Mwenyezi Mungu huwapenda wanaomtegemea.", ref:"Qur'an 3:159"},
      {en:"The best of people are those who are most beneficial to others.", sw:"Bora ya watu ni yule anayewafaa wengine zaidi.", ref:"Hadith — recorded by al-Daraqutni"},
      {en:"None of you truly believes until he loves for his brother what he loves for himself.", sw:"Hakuna anayeamini kikamilifu mpaka apende kwa ndugu yake kile anachojipendea mwenyewe.", ref:"Hadith — Bukhari & Muslim"},
      {en:"And when My servants ask you about Me — indeed I am near.", sw:"Na waja wangu wakikuuliza habari zangu, basi hakika mimi nipo karibu.", ref:"Qur'an 2:186"},
    ]
  };

  // Growth tips
  const TIPS = {
    men: [
      {en:"Build something every day — a skill, a habit, a relationship. Idle hands grow restless, then reckless.", sw:"Jenga kitu kila siku — ujuzi, tabia, uhusiano. Mikono isiyo na kazi huwa na wasiwasi, kisha huwa hatari."},
      {en:"Strength without self-control is just a louder way to lose.", sw:"Nguvu bila kujizuia ni njia ya kupiga kelele tu wakati unapoteza."},
      {en:"Provide, but don't disappear while doing it. Presence is part of providing.", sw:"Toa riziki, lakini usipotee ukifanya hivyo. Kuwepo ni sehemu ya kutoa riziki."},
      {en:"A man who can't be told 'no' has never really been tested.", sw:"Mwanaume asiyeweza kuambiwa 'hapana' hajawahi kupimwa kweli."},
      {en:"Apologize quickly, fully, and without a 'but'.", sw:"Omba msamaha haraka, kikamilifu, na bila 'lakini'."},
      {en:"Your word is your currency — spend it carefully, and never counterfeit it.", sw:"Neno lako ni sarafu yako — litumie kwa uangalifu, na kamwe usilighushi."},
      {en:"Lead your home the way you'd want to be led — with patience, not volume.", sw:"Ongoza nyumba yako kwa namna unavyotaka kuongozwa — kwa subira, si kwa sauti."},
    ],
    women: [
      {en:"Your worth was never up for negotiation — don't discount it for company.", sw:"Thamani yako haikuwa kwa majadiliano kamwe — usiipunguze kwa ajili ya kuwa na mtu."},
      {en:"Softness and strength are not opposites. You can be both in the same sentence.", sw:"Upole na nguvu si vinyume. Unaweza kuwa vyote viwili kwenye sentensi moja."},
      {en:"Build a life so full that a man is an addition to it, not a rescue from it.", sw:"Jenga maisha yaliyojaa hadi mwanaume awe nyongeza, si uokoaji."},
      {en:"Peace is a standard, not a luxury. Don't apologize for keeping it.", sw:"Amani ni kiwango, si starehe ya ziada. Usijisikie vibaya kwa kuilinda."},
      {en:"Choose friendships and rooms that grow you, not ones that just admire you.", sw:"Chagua urafiki na mazingira yanayokukuza, si yale yanayokupongeza tu."},
      {en:"You can be ambitious and kind in the same breath — never trade one for the other.", sw:"Unaweza kuwa na malengo makubwa na huruma kwa pumzi moja — usibadilishe moja kwa ajili ya nyingine."},
      {en:"Know your finances. Independence is the quietest form of self-respect.", sw:"Fahamu hali yako ya kifedha. Uhuru wa kiuchumi ni aina tulivu ya kujiheshimu."},
    ]
  };

  const ADMIN_EMAIL = "admin@jafe.com";
  const ADMIN_PASSWORD = "Jafe@100";

  const DEFAULT_AVATARS = ["👤","🦁","🌿","⭐","🌙","🔥","🌊","🪶","🧭","🎯"];
  const THEMES = [
    {id:"charcoal", name:"Charcoal (Original)", bg:"#1E1E1D", accent:"#C9A06A"},
    {id:"jasper", name:"J · Jasper", bg:"#1A1411", accent:"#C25B3E"},
    {id:"amber", name:"A · Amber", bg:"#221B0E", accent:"#E0A52E"},
    {id:"forest", name:"F · Forest", bg:"#11201A", accent:"#4FA37D"},
    {id:"ebony", name:"E · Ebony", bg:"#0E0E10", accent:"#9D8CF0"},
    {id:"dusk", name:"Dusk", bg:"#1B1F2A", accent:"#8FA8D8"},
    {id:"olive", name:"Olive", bg:"#1C1F1A", accent:"#9CAD6C"},
    {id:"rosewood", name:"Rosewood", bg:"#201517", accent:"#D08E7C"},
    {id:"ink", name:"Ink", bg:"#15161A", accent:"#7CC4C4"},
    {id:"parchment", name:"Parchment", bg:"#EDE6D6", accent:"#8A4B3B"},
  ];

  /* ---------------- STATE ---------------- */
  let state = {
    lang: "en",
    theme: "charcoal",
    catView: "love",
    faithView: "christian",
    user: null,           // {name, email, avatarEmoji, avatarPhoto}
    saved: [],            // array of {cat, idx, en, sw, ref}
    dailySeed: null,
  };

  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  function showToast(msg){
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(()=> t.classList.remove("show"), 2400);
  }

  /* ---------------- STORAGE HELPERS ----------------
     Personal/local prefs (language, theme, session pointer) live in
     localStorage on the device. Shared data that needs to be visible
     across devices (user directory, saved quotes, like counts, admin
     profile) lives in Firestore, in a collection called "jafe_data"
     where each document id is the storage key and its content is
     {value: <the JSON-encoded data>}.
  ------------------------------------------------------------------ */
  async function storeGet(key){
    try{
      const raw = localStorage.getItem("jafe_local:" + key);
      return raw ? JSON.parse(raw) : null;
    }catch(e){ return null; }
  }
  async function storeSet(key, val){
    try{
      localStorage.setItem("jafe_local:" + key, JSON.stringify(val));
      return true;
    }catch(e){ console.error("local storage set failed", e); return false; }
  }
  async function storeGetShared(key){
    try{
      const docRef = window.jafeDb.collection("jafe_data").doc(key);
      const snap = await docRef.get();
      if(!snap.exists) return null;
      const data = snap.data();
      return data && ("value" in data) ? data.value : null;
    }catch(e){ console.error("firestore get failed", key, e); return null; }
  }
  async function storeSetShared(key, val){
    try{
      const docRef = window.jafeDb.collection("jafe_data").doc(key);
      await docRef.set({value: val});
      return true;
    }catch(e){ console.error("firestore set failed", key, e); return false; }
  }

  function firebaseErrorMessage(e){
    const code = e && e.code ? e.code : "";
    const isEn = state.lang === "en";
    switch(code){
      case "auth/email-already-in-use":
        return isEn ? "An account with this email already exists." : "Akaunti yenye barua pepe hii ipo tayari.";
      case "auth/invalid-email":
        return isEn ? "That email address looks invalid." : "Barua pepe hii haisahihi.";
      case "auth/weak-password":
        return isEn ? "Password should be at least 6 characters." : "Nenosiri liwe na herufi 6 au zaidi.";
      case "auth/user-not-found":
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return isEn ? "Incorrect email or password." : "Barua pepe au nenosiri si sahihi.";
      case "auth/too-many-requests":
        return isEn ? "Too many attempts. Please wait and try again." : "Majaribio mengi. Tafadhali subiri kisha jaribu tena.";
      case "auth/network-request-failed":
        return isEn ? "Network error. Check your connection." : "Hitilafu ya mtandao. Angalia muunganisho wako.";
      default:
        return isEn ? "Something went wrong. Please try again." : "Hitilafu imetokea. Tafadhali jaribu tena.";
    }
  }

  /* ---------------- DAILY SEED (so quotes rotate per day, same for everyone that day) ---------------- */
  function todaySeedNumber(){
    const d = new Date();
    const ymd = d.getFullYear()*10000 + (d.getMonth()+1)*100 + d.getDate();
    return ymd;
  }
  function seededIndex(seed, length, salt){
    // simple deterministic pseudo-random based on seed+salt
    let x = Math.sin(seed * 9301 + salt * 49297) * 233280;
    x = x - Math.floor(x);
    return Math.floor(x * length);
  }

  /* ---------------- RENDER: HERO QUOTE ---------------- */
  let heroState = {cat:"love", idx:0};

  function pickHeroQuote(forceRandom=false){
    const cats = ["love","business","education","motivation"];
    const seed = todaySeedNumber();
    let cat, idx;
    if(forceRandom){
      cat = cats[Math.floor(Math.random()*cats.length)];
      idx = Math.floor(Math.random()*QUOTES[cat].length);
    } else {
      cat = cats[seededIndex(seed, cats.length, 1)];
      idx = seededIndex(seed, QUOTES[cat].length, 7);
    }
    heroState = {cat, idx};
    renderHeroQuote();
  }

  function renderHeroQuote(){
    const q = QUOTES[heroState.cat][heroState.idx];
    const textEl = $("#heroQuoteText");
    const srcEl = $("#heroQuoteSource");
    textEl.classList.remove("quote-fade");
    void textEl.offsetWidth; // restart animation
    textEl.classList.add("quote-fade");
    textEl.textContent = state.lang === "en" ? q.en : q.sw;
    srcEl.textContent = q.ref || "JAFE";
    // restart thought-line animation
    const line = $("#thoughtLine");
    line.style.animation = "none";
    void line.offsetWidth;
    line.style.animation = "";
    updateHeroFavButton();
  }

  function isHeroSaved(){
    return state.saved.some(s => s.cat === heroState.cat && s.idx === heroState.idx);
  }
  function updateHeroFavButton(){
    const btn = $("#heroFavBtn");
    btn.classList.toggle("active", isHeroSaved());
  }

  /* ---------------- RENDER: CATEGORY GRIDS ---------------- */
  function renderGrid(cat){
    const gridId = cat === "faith" ? "grid-faith" : `grid-${cat}`;
    const grid = $("#"+gridId);
    if(!grid) return;
    grid.innerHTML = "";

    let list, sourceCat;
    if(cat === "faith"){
      sourceCat = state.faithView === "christian" ? "faith_christian" : "faith_islamic";
      list = QUOTES[sourceCat];
    } else if (cat === "saved"){
      renderSavedGrid();
      return;
    } else {
      sourceCat = cat;
      list = QUOTES[cat];
    }

    list.forEach((q, idx) => {
      const card = document.createElement("div");
      card.className = "quote-card";
      const saved = state.saved.some(s => s.cat === sourceCat && s.idx === idx);
      card.innerHTML = `
        <div class="quote-card-text">${escapeHtml(state.lang === "en" ? q.en : q.sw)}</div>
        <div class="quote-card-meta">
          <span>${escapeHtml(q.ref || "JAFE")}</span>
          <button class="fav-btn ${saved ? "active":""}" data-fav-cat="${sourceCat}" data-fav-idx="${idx}">${saved ? "♥" : "♡"}</button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function renderSavedGrid(){
    const grid = $("#grid-saved");
    const empty = $("#savedEmpty");
    grid.innerHTML = "";
    if(state.saved.length === 0){
      empty.style.display = "block";
      return;
    }
    empty.style.display = "none";
    state.saved.forEach((s) => {
      const card = document.createElement("div");
      card.className = "quote-card";
      card.innerHTML = `
        <div class="quote-card-text">${escapeHtml(state.lang === "en" ? s.en : s.sw)}</div>
        <div class="quote-card-meta">
          <span>${escapeHtml(s.ref || "JAFE")}</span>
          <button class="fav-btn active" data-fav-cat="${s.cat}" data-fav-idx="${s.idx}">♥</button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function escapeHtml(str){
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }

  function toggleSave(cat, idx){
    const q = QUOTES[cat][idx];
    const existingPos = state.saved.findIndex(s => s.cat===cat && s.idx===idx);
    let added = true;
    if(existingPos >= 0){
      state.saved.splice(existingPos, 1);
      added = false;
      showToast(state.lang==="en" ? "Removed from saved" : "Imeondolewa kwenye hifadhi");
    } else {
      state.saved.push({cat, idx, en:q.en, sw:q.sw, ref:q.ref});
      showToast(state.lang==="en" ? "Saved" : "Imehifadhiwa");
    }
    persistSaved();
    bumpGlobalLikeCount(cat, idx, added);
    renderGrid(state.catView);
    updateHeroFavButton();
  }

  async function persistSaved(){
    if(state.user){
      await storeSetShared(`saved:${state.user.email}`, state.saved);
    }
  }

  // Tracks how many users liked/saved each quote, globally, for the admin dashboard.
  async function bumpGlobalLikeCount(cat, idx, added){
    const key = "stats:like-counts";
    let counts = await storeGetShared(key) || {};
    const ck = `${cat}:${idx}`;
    counts[ck] = (counts[ck] || 0) + (added ? 1 : -1);
    if(counts[ck] < 0) counts[ck] = 0;
    await storeSetShared(key, counts);
  }

  /* ---------------- RENDER: TIPS ---------------- */
  function renderTips(){
    const menEl = $("#tips-men");
    const womenEl = $("#tips-women");
    menEl.innerHTML = TIPS.men.map((t,i)=>`
      <div class="tip-item"><span class="num">${String(i+1).padStart(2,"0")}</span><span>${escapeHtml(state.lang==="en"?t.en:t.sw)}</span></div>
    `).join("");
    womenEl.innerHTML = TIPS.women.map((t,i)=>`
      <div class="tip-item"><span class="num">${String(i+1).padStart(2,"0")}</span><span>${escapeHtml(state.lang==="en"?t.en:t.sw)}</span></div>
    `).join("");
  }

  /* ---------------- LANGUAGE ---------------- */
  function setLang(lang){
    state.lang = lang;
    document.documentElement.setAttribute("data-lang", lang);
    $$("[data-lang-opt]").forEach(el => {
      el.classList.toggle("active", el.getAttribute("data-lang-opt") === lang);
    });
    renderHeroQuote();
    renderAllGrids();
    renderTips();
    loadQotd();
    persistPrefs();
  }

  function renderAllGrids(){
    ["love","business","education","motivation","faith","saved"].forEach(renderGrid);
  }

  /* ---------------- THEME ---------------- */
  function setTheme(themeId){
    state.theme = themeId;
    document.documentElement.setAttribute("data-theme", themeId === "charcoal" ? "" : themeId);
    renderThemeGrid();
    persistPrefs();
  }
  function renderThemeGrid(){
    const grid = $("#themeGrid");
    grid.innerHTML = THEMES.map(t => `
      <button class="theme-swatch ${state.theme===t.id ? "active":""}" data-theme-id="${t.id}"
        style="background:${t.bg}; color:${t.accent};">
        ${t.name}
      </button>
    `).join("");
  }

  /* ---------------- CATEGORY NAV ---------------- */
  function setCategory(cat){
    state.catView = cat;
    $$("#catNav button").forEach(b => b.classList.toggle("active", b.dataset.cat === cat));
    $$("#mainContent .section").forEach(s => {
      s.style.display = s.dataset.panel === cat ? "" : "none";
    });
    if(cat === "saved") renderSavedGrid();
  }

  /* ---------------- AUTH ---------------- */
  let authMode = "login"; // or "signup"

  function openAuthModal(){
    if(state.user && state.user.isAdmin){
      openAdminDashboard();
      return;
    }
    $("#authModal").classList.add("open");
    if(state.user){
      $("#authLoggedOut").style.display = "none";
      $("#authLoggedIn").style.display = "block";
      renderProfileBlock();
    } else {
      $("#authLoggedOut").style.display = "block";
      $("#authLoggedIn").style.display = "none";
      setAuthMode("login");
    }
  }
  function closeModals(){
    $$(".modal-overlay").forEach(m => m.classList.remove("open"));
    document.getElementById("submitQuoteModal").classList.remove("open");
    $("#authError").style.display = "none";
  }

  function setAuthMode(mode){
    authMode = mode;
    const isLogin = mode === "login";
    $("#authModalTitle").innerHTML = isLogin
      ? `<span data-i18n-en>Sign in</span><span data-i18n-sw>Ingia</span>`
      : `<span data-i18n-en>Create account</span><span data-i18n-sw>Fungua akaunti</span>`;
    $("#authSubmitBtn").innerHTML = isLogin
      ? `<span data-i18n-en>Sign in</span><span data-i18n-sw>Ingia</span>`
      : `<span data-i18n-en>Create account</span><span data-i18n-sw>Fungua akaunti</span>`;
    $("#authSwitchText").innerHTML = isLogin
      ? `<span data-i18n-en>New here?</span><span data-i18n-sw>Mgeni?</span>`
      : `<span data-i18n-en>Already have an account?</span><span data-i18n-sw>Una akaunti tayari?</span>`;
    $("#authSwitchBtn").innerHTML = isLogin
      ? `<span data-i18n-en>Create an account</span><span data-i18n-sw>Fungua akaunti</span>`
      : `<span data-i18n-en>Sign in</span><span data-i18n-sw>Ingia</span>`;
    $("#authError").style.display = "none";
  }

  async function handleAuthSubmit(){
    const name = $("#authName").value.trim();
    const email = $("#authEmail").value.trim().toLowerCase();
    const password = $("#authPassword").value;
    const errEl = $("#authError");

    if(!email || !password || (authMode==="signup" && !name)){
      errEl.textContent = state.lang==="en" ? "Please fill in all fields." : "Tafadhali jaza sehemu zote.";
      errEl.style.display = "block";
      return;
    }

    // Admin login check (admin is not part of the regular signup flow)
    if(email === ADMIN_EMAIL){
      if(authMode === "signup"){
        errEl.textContent = state.lang==="en" ? "This email is reserved." : "Barua pepe hii imehifadhiwa.";
        errEl.style.display = "block";
        return;
      }
      if(password !== ADMIN_PASSWORD){
        errEl.textContent = state.lang==="en" ? "Incorrect email or password." : "Barua pepe au nenosiri si sahihi.";
        errEl.style.display = "block";
        return;
      }
      const savedAdminProfile = await storeGetShared("admin:profile");
      state.user = {
        name:"JAFE Admin", email: ADMIN_EMAIL,
        avatarEmoji: savedAdminProfile?.avatarEmoji || "👑",
        avatarPhoto: savedAdminProfile?.avatarPhoto || null,
        isAdmin:true
      };
      await storeSet("session:current", {email: ADMIN_EMAIL});
      showToast(state.lang==="en" ? "Welcome, CEO" : "Karibu, Mkurugenzi");
      closeModals();
      await openAdminDashboard();
      updateAccountIcon();
      return;
    }

    const usersKey = "users:directory";

    if(authMode === "signup"){
      try{
        const cred = await window.jafeAuth.createUserWithEmailAndPassword(email, password);
        let users = await storeGetShared(usersKey) || {};
        users[email] = {name, email, avatarEmoji:"👤", avatarPhoto:null};
        await storeSetShared(usersKey, users);
        state.user = users[email];
        showToast(state.lang==="en" ? "Account created" : "Akaunti imefunguliwa");
      }catch(e){
        errEl.textContent = firebaseErrorMessage(e);
        errEl.style.display = "block";
        return;
      }
    } else {
      try{
        await window.jafeAuth.signInWithEmailAndPassword(email, password);
        let users = await storeGetShared(usersKey) || {};
        const u = users[email];
        if(!u){
          // Auth succeeded but no profile doc exists yet (edge case) — create a minimal one.
          users[email] = {name: name || email.split("@")[0], email, avatarEmoji:"👤", avatarPhoto:null};
          await storeSetShared(usersKey, users);
        }
        state.user = users[email];
        showToast(state.lang==="en" ? "Welcome back" : "Karibu tena");
      }catch(e){
        errEl.textContent = firebaseErrorMessage(e);
        errEl.style.display = "block";
        return;
      }
    }

    await storeSet("session:current", {email: state.user.email});
    const savedData = await storeGetShared(`saved:${state.user.email}`);
    state.saved = savedData || [];
    renderAllGrids();
    updateHeroFavButton();
    updateAccountIcon();
    openAuthModal(); // re-render into logged-in view
  }

  async function handleLogout(){
    const wasAdmin = state.user && state.user.isAdmin;
    state.user = null;
    state.saved = [];
    await storeSet("session:current", null);
    if(!wasAdmin){
      try{ await window.jafeAuth.signOut(); }catch(e){ /* ignore */ }
    }
    updateAccountIcon();
    renderAllGrids();
    updateHeroFavButton();
    closeModals();
    showToast(state.lang==="en" ? "Signed out" : "Umetoka");
  }

  function renderProfileBlock(){
    if(!state.user) return;
    $("#profileName").textContent = state.user.name || "—";
    $("#profileEmail").textContent = state.user.email || "—";
    const avaEl = $("#profileAva");
    if(state.user.avatarPhoto){
      avaEl.innerHTML = `<img src="${state.user.avatarPhoto}" alt="">`;
    } else {
      avaEl.textContent = state.user.avatarEmoji || "👤";
    }
    renderAvatarPicker();
    updateAccountIcon();
  }

  function renderAvatarPicker(){
    const picker = $("#avatarPicker");
    picker.innerHTML = DEFAULT_AVATARS.map(e => `
      <button class="avatar-opt ${(!state.user.avatarPhoto && state.user.avatarEmoji===e) ? "active":""}" data-avatar-emoji="${e}">${e}</button>
    `).join("");
  }

  async function setUserAvatarEmoji(emoji){
    state.user.avatarEmoji = emoji;
    state.user.avatarPhoto = null;
    await persistUser();
    renderProfileBlock();
  }

  async function setUserAvatarPhoto(dataUrl){
    state.user.avatarPhoto = dataUrl;
    await persistUser();
    renderProfileBlock();
  }

  async function removeUserPhoto(){
    state.user.avatarPhoto = null;
    await persistUser();
    renderProfileBlock();
  }

  async function persistUser(){
    const usersKey = "users:directory";
    let users = await storeGetShared(usersKey) || {};
    users[state.user.email] = state.user;
    await storeSetShared(usersKey, users);
  }

  function updateAccountIcon(){
    const inner = $("#avatarBtnInner");
    const submitBtn = document.getElementById("submitQuoteBtn");
    if(state.user){
      if(state.user.avatarPhoto){
        inner.parentElement.innerHTML = `<img src="${state.user.avatarPhoto}" alt="">`;
      } else {
        inner.parentElement.innerHTML = `<span>${state.user.avatarEmoji || "👤"}</span>`;
      }
      if(submitBtn) submitBtn.style.display = state.user.isAdmin ? "none" : "";
    } else {
      $("#avatarBtn").innerHTML = `<span id="avatarBtnInner">＋</span>`;
      if(submitBtn) submitBtn.style.display = "none";
    }
  }

  /* ---------------- ADMIN DASHBOARD ---------------- */
  function allQuoteRefByKey(key){
    // key like "love:3" -> returns the quote object plus its category
    const [cat, idxStr] = key.split(":");
    const idx = parseInt(idxStr, 10);
    let list;
    if(cat === "faith_christian" || cat === "faith_islamic") list = QUOTES[cat];
    else list = QUOTES[cat];
    if(!list || !list[idx]) return null;
    return {cat, idx, ...list[idx]};
  }

  async function openAdminDashboard(){
    closeModals();
    const usersDir = await storeGetShared("users:directory") || {};
    const likeCounts = await storeGetShared("stats:like-counts") || {};

    const userList = Object.values(usersDir);
    const rankedQuotes = Object.entries(likeCounts)
      .map(([key, count]) => ({key, count, q: allQuoteRefByKey(key)}))
      .filter(r => r.q && r.count > 0)
      .sort((a,b) => b.count - a.count)
      .slice(0, 15);

    let overlay = document.getElementById("adminModal");
    if(!overlay){
      overlay = document.createElement("div");
      overlay.id = "adminModal";
      overlay.className = "modal-overlay";
      document.body.appendChild(overlay);
      overlay.addEventListener("click", (e) => { if(e.target === overlay) overlay.classList.remove("open"); });
    }

    const usersHtml = userList.length ? userList.map(u => `
      <div class="quote-card" style="padding:14px 0;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-weight:600; font-size:14px;">${escapeHtml(u.name||"—")}</div>
            <div style="font-family:var(--mono); font-size:11px; color:var(--bone-dim);">${escapeHtml(u.email)}</div>
          </div>
          <div style="font-size:18px;">${u.avatarPhoto ? `<img src="${u.avatarPhoto}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;">` : (u.avatarEmoji||"👤")}</div>
        </div>
      </div>
    `).join("") : `<p style="color:var(--bone-dim); font-size:13px;">No users have signed up yet.</p>`;

    const quotesHtml = rankedQuotes.length ? rankedQuotes.map((r,i) => `
      <div class="quote-card" style="padding:14px 0;">
        <div class="quote-card-text" style="font-size:14.5px;">${escapeHtml(r.q.en)}</div>
        <div class="quote-card-meta">
          <span>${escapeHtml(r.q.ref||"JAFE")} · ${r.q.cat}</span>
          <span style="color:var(--accent); font-weight:600;">♥ ${r.count}</span>
        </div>
      </div>
    `).join("") : `<p style="color:var(--bone-dim); font-size:13px;">No likes recorded yet.</p>`;

    overlay.innerHTML = `
      <div class="modal" style="max-width:480px;">
        <div class="modal-title">
          <span>👑 JAFE Admin</span>
          <button class="modal-close" id="adminCloseBtn">✕</button>
        </div>
        <p class="modal-sub">Signed in as the site owner. This view is only visible to admin@jafe.com.</p>

        <div class="user-pill">
          <div class="ava" id="adminAva">${state.user.avatarPhoto ? `<img src="${state.user.avatarPhoto}" alt="">` : (state.user.avatarEmoji||"👑")}</div>
          <div>
            <div class="name">${escapeHtml(state.user.name)}</div>
            <div class="email">${escapeHtml(state.user.email)}</div>
          </div>
        </div>
        <div class="upload-row">
          <label class="upload-label" for="adminAvatarUpload">Upload photo</label>
          <input type="file" id="adminAvatarUpload" accept="image/*">
          <button class="btn" id="adminRemovePhotoBtn">Remove</button>
        </div>
        <div class="field">
          <label>Or pick an icon</label>
          <div class="avatar-picker" id="adminAvatarPicker"></div>
        </div>

        <div class="tips-col-head" style="margin-top:6px;">Registered users (${userList.length})</div>
        <div style="max-height:160px; overflow-y:auto; margin-bottom:18px;">${usersHtml}</div>

        <div class="tips-col-head">Most-loved quotes</div>
        <div style="max-height:220px; overflow-y:auto; margin-bottom:18px;">${quotesHtml}</div>

        <button class="btn primary full-btn" id="adminQotdBtn" style="margin-bottom:10px;">📣 ${state.lang==="en" ? "Publish Quote of the Day" : "Chapisha Msemo wa Leo"}</button>
        <button class="btn full-btn" id="adminLogoutBtn">Sign out of admin</button>
      </div>
    `;

    overlay.classList.add("open");
    document.getElementById("adminCloseBtn").addEventListener("click", () => overlay.classList.remove("open"));
    document.getElementById("adminLogoutBtn").addEventListener("click", async () => {
      overlay.classList.remove("open");
      await handleLogout();
    });
    document.getElementById("adminQotdBtn").addEventListener("click", () => {
      overlay.classList.remove("open");
      openAdminPublishModal();
    });

    const adminPicker = document.getElementById("adminAvatarPicker");
    adminPicker.innerHTML = DEFAULT_AVATARS.concat(["👑"]).map(e => `
      <button class="avatar-opt ${(!state.user.avatarPhoto && state.user.avatarEmoji===e) ? "active":""}" data-admin-avatar-emoji="${e}">${e}</button>
    `).join("");
    adminPicker.addEventListener("click", async (e) => {
      const btn = e.target.closest(".avatar-opt");
      if(!btn) return;
      state.user.avatarEmoji = btn.dataset.adminAvatarEmoji;
      state.user.avatarPhoto = null;
      await persistAdminProfile();
      updateAccountIcon();
      openAdminDashboard();
    });

    document.getElementById("adminAvatarUpload").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        state.user.avatarPhoto = reader.result;
        await persistAdminProfile();
        updateAccountIcon();
        openAdminDashboard();
      };
      reader.readAsDataURL(file);
    });
    document.getElementById("adminRemovePhotoBtn").addEventListener("click", async () => {
      state.user.avatarPhoto = null;
      await persistAdminProfile();
      updateAccountIcon();
      openAdminDashboard();
    });
  }

  async function persistAdminProfile(){
    // Admin profile (photo/emoji) is stored separately from the regular users directory.
    await storeSetShared("admin:profile", {
      avatarEmoji: state.user.avatarEmoji,
      avatarPhoto: state.user.avatarPhoto
    });
  }

  /* ---------------- QUOTE OF THE DAY SYSTEM ---------------- */

  // Load and display the published Quote of the Day
  async function loadQotd(){
    const qotd = await storeGetShared("qotd:current");
    const banner = document.getElementById("qotdBanner");
    if(!qotd || !qotd.en){
      banner.style.display = "none";
      return;
    }
    banner.style.display = "block";
    const textEl = document.getElementById("qotdText");
    const authorEl = document.getElementById("qotdAuthor");
    textEl.textContent = state.lang === "en" ? (qotd.en || "") : (qotd.sw || qotd.en || "");
    const submittedBy = qotd.submittedBy ? `— submitted by ${qotd.submittedBy}` : "— JAFE";
    authorEl.textContent = submittedBy;
  }

  // Admin publishes a quote (either their own or from submissions)
  async function publishQotd(en, sw, submittedBy){
    if(!en.trim()) return false;
    const qotd = {
      en: en.trim(),
      sw: sw.trim() || en.trim(),
      submittedBy: submittedBy || null,
      publishedAt: new Date().toISOString()
    };
    await storeSetShared("qotd:current", qotd);
    await loadQotd();
    return true;
  }

  // User submits a quote suggestion
  async function submitUserQuote(en, sw){
    const submissionsRaw = await storeGetShared("quote_submissions") || [];
    const newItem = {
      id: Date.now().toString(),
      en: en.trim(),
      sw: sw.trim(),
      submittedBy: state.user.name || state.user.email,
      submittedAt: new Date().toISOString(),
      status: "pending"
    };
    submissionsRaw.push(newItem);
    await storeSetShared("quote_submissions", submissionsRaw);
    return true;
  }

  // Open the submit quote modal (for logged-in users)
  function openSubmitQuoteModal(){
    document.getElementById("submitQuoteEn").value = "";
    document.getElementById("submitQuoteSw").value = "";
    document.getElementById("submitQuoteError").style.display = "none";
    document.getElementById("submitQuoteModal").classList.add("open");
  }

  // Open admin's publish modal (from admin dashboard)
  async function openAdminPublishModal(){
    const modal = document.getElementById("adminPublishModal");
    document.getElementById("adminDirectEn").value = "";
    document.getElementById("adminDirectSw").value = "";
    document.getElementById("adminDirectError").style.display = "none";

    // Load pending submissions
    const submissions = await storeGetShared("quote_submissions") || [];
    const pending = submissions.filter(s => s.status === "pending");
    const listEl = document.getElementById("adminSubmissionsList");

    if(pending.length === 0){
      listEl.innerHTML = `<p style="color:var(--bone-dim); font-size:13px; padding:8px 0;">${state.lang==="en" ? "No pending submissions yet." : "Hakuna mapendekezo yanayosubiri bado."}</p>`;
    } else {
      listEl.innerHTML = pending.map(s => `
        <div class="quote-card" style="padding:14px 0; border-top:1px solid var(--line);">
          <div class="quote-card-text" style="font-size:14px;">${escapeHtml(s.en)}</div>
          ${s.sw ? `<div style="font-size:13px; color:var(--bone-dim); margin-top:4px; font-style:italic;">${escapeHtml(s.sw)}</div>` : ""}
          <div class="quote-card-meta" style="margin-top:10px;">
            <span style="color:var(--accent);">— ${escapeHtml(s.submittedBy)}</span>
            <button class="btn" style="font-size:11px; padding:6px 12px;" data-publish-submission="${s.id}">
              ${state.lang==="en" ? "✓ Publish this" : "✓ Chapisha hii"}
            </button>
          </div>
        </div>
      `).join("");

      // Bind publish buttons for each submission
      listEl.querySelectorAll("[data-publish-submission]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const id = btn.dataset.publishSubmission;
          const sub = pending.find(s => s.id === id);
          if(!sub) return;
          await publishQotd(sub.en, sub.sw, sub.submittedBy);
          // Mark as published
          const all = await storeGetShared("quote_submissions") || [];
          const updated = all.map(s => s.id === id ? {...s, status:"published"} : s);
          await storeSetShared("quote_submissions", updated);
          document.getElementById("adminPublishModal").classList.remove("open");
          showToast(state.lang==="en" ? `✓ Published! — submitted by ${sub.submittedBy}` : `✓ Imechapishwa! — iliyotumwa na ${sub.submittedBy}`);
        });
      });
    }

    modal.classList.add("open");
  }

  /* ---------------- TIME & WEATHER ---------------- */
  function updateClock(){
    const now = new Date();
    const hh = String(now.getHours()).padStart(2,"0");
    const mm = String(now.getMinutes()).padStart(2,"0");
    $("#statusTime").textContent = `${hh}:${mm}`;
  }

  async function initLocationAndWeather(){
    if(!navigator.geolocation){
      $("#statusLocation").textContent = state.lang==="en" ? "Location unavailable" : "Mahali hapapatikani";
      $("#statusWeather").textContent = "—";
      return;
    }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const {latitude, longitude} = pos.coords;
      try{
        // Reverse geocode + timezone via Open-Meteo (no key needed)
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?latitude=${latitude}&longitude=${longitude}`);
        const wxRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`);
        const wx = await wxRes.json();

        let placeName = state.lang==="en" ? "Your location" : "Mahali ulipo";
        try{
          const revRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
          const rev = await revRes.json();
          placeName = rev.address?.city || rev.address?.town || rev.address?.county || rev.address?.state || placeName;
        }catch(e){ /* ignore, keep fallback */ }

        $("#statusLocation").textContent = placeName;

        if(wx.current_weather){
          const temp = Math.round(wx.current_weather.temperature);
          $("#statusWeather").textContent = `${temp}°C`;
        }

        if(wx.timezone){
          updateLocalTimeForZone(wx.timezone);
        }
      }catch(e){
        $("#statusLocation").textContent = state.lang==="en" ? "Location unavailable" : "Mahali hapapatikani";
        $("#statusWeather").textContent = "—";
      }
    }, () => {
      $("#statusLocation").textContent = state.lang==="en" ? "Location permission denied" : "Ruhusa ya mahali imekataliwa";
      $("#statusWeather").textContent = "—";
    }, {timeout:8000});
  }

  function updateLocalTimeForZone(tz){
    function tick(){
      try{
        const now = new Date();
        const fmt = new Intl.DateTimeFormat("en-GB", {hour:"2-digit", minute:"2-digit", hour12:false, timeZone: tz});
        $("#statusTime").textContent = fmt.format(now);
      }catch(e){ updateClock(); }
    }
    tick();
    clearInterval(window._jafeClockTimer);
    window._jafeClockTimer = setInterval(tick, 1000*30);
  }

  /* ---------------- PERSIST PREFS ---------------- */
  async function persistPrefs(){
    await storeSet("prefs:local", {lang: state.lang, theme: state.theme});
  }
  async function loadPrefs(){
    const p = await storeGet("prefs:local");
    if(p){
      state.lang = p.lang || "en";
      state.theme = p.theme || "charcoal";
    }
  }

  /* ---------------- INIT ---------------- */
  async function restoreSession(){
    const session = await storeGet("session:current");
    if(session && session.email === ADMIN_EMAIL){
      const savedAdminProfile = await storeGetShared("admin:profile");
      state.user = {
        name:"JAFE Admin", email: ADMIN_EMAIL,
        avatarEmoji: savedAdminProfile?.avatarEmoji || "👑",
        avatarPhoto: savedAdminProfile?.avatarPhoto || null,
        isAdmin:true
      };
      return;
    }
    if(session && session.email){
      const users = await storeGetShared("users:directory") || {};
      const u = users[session.email];
      if(u){
        state.user = u;
        const savedData = await storeGetShared(`saved:${u.email}`);
        state.saved = savedData || [];
      }
    }
  }

  function bindEvents(){
    $("#langToggle").addEventListener("click", () => setLang(state.lang === "en" ? "sw" : "en"));

    $("#newQuoteBtn").addEventListener("click", () => pickHeroQuote(true));
    $("#heroFavBtn").addEventListener("click", () => {
      if(!state.user){ openAuthModal(); showToast(state.lang==="en"?"Sign in to save quotes":"Ingia kuhifadhi misemo"); return; }
      toggleSave(heroState.cat, heroState.idx);
    });

    $("#catNav").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-cat]");
      if(btn) setCategory(btn.dataset.cat);
    });

    $("#mainContent").addEventListener("click", (e) => {
      const favBtn = e.target.closest(".fav-btn");
      if(favBtn){
        if(!state.user){ openAuthModal(); showToast(state.lang==="en"?"Sign in to save quotes":"Ingia kuhifadhi misemo"); return; }
        toggleSave(favBtn.dataset.favCat, parseInt(favBtn.dataset.favIdx, 10));
      }
    });

    $("#faithToggle").addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-faith]");
      if(btn){
        state.faithView = btn.dataset.faith;
        $$("#faithToggle button").forEach(b => b.classList.toggle("active", b===btn));
        renderGrid("faith");
      }
    });

    $("#avatarBtn").addEventListener("click", openAuthModal);
    $("#themeBtn").addEventListener("click", () => { renderThemeGrid(); $("#themeModal").classList.add("open"); });
    $$("[data-close-modal]").forEach(b => b.addEventListener("click", closeModals));
    $$(".modal-overlay").forEach(m => m.addEventListener("click", (e) => { if(e.target === m) closeModals(); }));

    $("#authSubmitBtn").addEventListener("click", handleAuthSubmit);
    $("#authSwitchBtn").addEventListener("click", () => setAuthMode(authMode==="login" ? "signup":"login"));
    $("#logoutBtn").addEventListener("click", handleLogout);

    $("#avatarUpload").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = () => setUserAvatarPhoto(reader.result);
      reader.readAsDataURL(file);
    });
    $("#removePhotoBtn").addEventListener("click", removeUserPhoto);
    $("#avatarPicker").addEventListener("click", (e) => {
      const btn = e.target.closest(".avatar-opt");
      if(btn) setUserAvatarEmoji(btn.dataset.avatarEmoji);
    });

    $("#themeGrid").addEventListener("click", (e) => {
      const btn = e.target.closest(".theme-swatch");
      if(btn) setTheme(btn.dataset.themeId);
    });

    document.addEventListener("keydown", (e) => {
      if(e.key === "Escape") closeModals();
    });

    // Submit Quote modal (for logged-in users)
    document.getElementById("submitQuoteBtn").addEventListener("click", () => {
      if(!state.user){ openAuthModal(); return; }
      openSubmitQuoteModal();
    });
    document.getElementById("submitQuoteConfirmBtn").addEventListener("click", async () => {
      const en = document.getElementById("submitQuoteEn").value.trim();
      const sw = document.getElementById("submitQuoteSw").value.trim();
      const errEl = document.getElementById("submitQuoteError");
      if(!en){
        errEl.textContent = state.lang==="en" ? "Please enter a quote in English." : "Tafadhali andika msemo kwa Kiingereza.";
        errEl.style.display = "block";
        return;
      }
      await submitUserQuote(en, sw);
      document.getElementById("submitQuoteModal").classList.remove("open");
      showToast(state.lang==="en" ? "✓ Quote submitted for review!" : "✓ Msemo umetumwa kwa mapitio!");
    });

    // Admin publish modal close
    document.getElementById("adminPublishCloseBtn").addEventListener("click", () => {
      document.getElementById("adminPublishModal").classList.remove("open");
    });
    document.getElementById("adminPublishModal").addEventListener("click", (e) => {
      if(e.target === document.getElementById("adminPublishModal"))
        document.getElementById("adminPublishModal").classList.remove("open");
    });

    // Admin direct publish
    document.getElementById("adminDirectPublishBtn").addEventListener("click", async () => {
      const en = document.getElementById("adminDirectEn").value.trim();
      const sw = document.getElementById("adminDirectSw").value.trim();
      const errEl = document.getElementById("adminDirectError");
      if(!en){
        errEl.textContent = state.lang==="en" ? "Please enter a quote." : "Tafadhali andika msemo.";
        errEl.style.display = "block";
        return;
      }
      await publishQotd(en, sw, null);
      document.getElementById("adminPublishModal").classList.remove("open");
      showToast(state.lang==="en" ? "✓ Quote of the Day published!" : "✓ Msemo wa Leo umechapishwa!");
    });
  }

  async function init(){
    await loadPrefs();
    await restoreSession();

    document.documentElement.setAttribute("data-lang", state.lang);
    document.documentElement.setAttribute("data-theme", state.theme === "charcoal" ? "" : state.theme);
    $$("[data-lang-opt]").forEach(el => el.classList.toggle("active", el.getAttribute("data-lang-opt")===state.lang));

    bindEvents();
    pickHeroQuote(false);
    renderAllGrids();
    renderTips();
    updateAccountIcon();
    renderThemeGrid();

    updateClock();
    setInterval(updateClock, 30000);
    initLocationAndWeather();
    await loadQotd();

    // Show "Submit a quote" button only for logged-in (non-admin) users
    const submitBtn = document.getElementById("submitQuoteBtn");
    if(state.user && !state.user.isAdmin){
      submitBtn.style.display = "";
    } else {
      submitBtn.style.display = "none";
    }

    // splash screen sequence
    const splash = document.getElementById("splash");
    const mark = document.getElementById("splashMark");
    requestAnimationFrame(() => {
      mark.style.opacity = "1";
      mark.style.transform = "translateY(0)";
    });
    setTimeout(() => {
      splash.style.opacity = "0";
      splash.style.visibility = "hidden";
      setTimeout(()=> splash.remove(), 700);
    }, 1500);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
