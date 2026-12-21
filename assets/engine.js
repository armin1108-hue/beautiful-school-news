/* ═══════════════════════════════════════════════════════════════════════
   아름다운학교신문 · 아름다운학교TV — 내장 AI 엔진 (브라우저·서버 공용 UMD)
   · 자사 기사 기반 RAG 검색: 한국어 토크나이징 + BM25 + 핵심 문장 추출 (환각 0%)
   · AI 뉴스룸: 메모 → 제목 3종 · 본문 · 요약 · 형광펜 · Vids 대본 · 유튜브 설명란 · 영문 요약 · OB3.0 배지 2종
   · 글로벌·국가기관 수집: 적합도 스코어링 + 아름다운학교신문 시각 재구성
   · NotebookLM 다중 제작 도우미: 인포그래픽 · CSV(엑셀) · PPT 목차 · 4~8컷 만화 콘티
   · Google AI Studio(Gemini) 프롬프트 빌더
   외부 LLM 키 없이 100% 클라이언트에서 동작합니다.
   ═══════════════════════════════════════════════════════════════════════ */
(function (root) {
  "use strict";

  /* ── SHA-1 (OB3 ID·slug용 결정적 해시) ── */
  function sha1(str) {
    function utf8(s) {
      const out = [];
      for (let i = 0; i < s.length; i++) {
        let c = s.charCodeAt(i);
        if (c < 0x80) out.push(c);
        else if (c < 0x800) { out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f)); }
        else if (c >= 0xd800 && c <= 0xdbff) {
          const c2 = s.charCodeAt(++i);
          c = 0x10000 + ((c & 0x3ff) << 10) + (c2 & 0x3ff);
          out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
        } else { out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f)); }
      }
      return out;
    }
    const bytes = utf8(String(str));
    const ml = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    const hi = Math.floor(ml / 0x100000000), lo = ml >>> 0;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255,
      (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
    const w = new Array(80);
    for (let i = 0; i < bytes.length; i += 64) {
      for (let j = 0; j < 16; j++) w[j] = (bytes[i + j * 4] << 24) | (bytes[i + j * 4 + 1] << 16) | (bytes[i + j * 4 + 2] << 8) | bytes[i + j * 4 + 3];
      for (let j = 16; j < 80; j++) {
        const x = w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16];
        w[j] = (x << 1) | (x >>> 31);
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let j = 0; j < 80; j++) {
        let f, k;
        if (j < 20) { f = (b & c) | ((~b) & d); k = 0x5a827999; }
        else if (j < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
        else if (j < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
        else { f = b ^ c ^ d; k = 0xca62c1d6; }
        const t = (((a << 5) | (a >>> 27)) + f + e + k + w[j]) | 0;
        e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = t;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4].map(x => ((x >>> 0).toString(16).padStart(8, "0"))).join("");
  }

  /* ── 한국어 토크나이징 · BM25 검색 엔진 ── */
  const STOPWORDS = new Set(("은 는 이 가 을 를 의 에 에서 으로 로 와 과 도 만 까지 부터 에게 께 보다 이나 나 라도 이며 며 및 등 " +
    "그 이 저 것 수 있다 없다 하다 되다 이다 아니다 위해 대한 통해 관한 위한 그리고 그러나 하지만 또한 " +
    "오늘 이번 올해 지난 내년 관련 예정 진행 운영 있다는 한다는 했다 한다 된다 이란 라는 이라는 그런 어떤 " +
    "무엇 어떻게 어떤 누구 언제 어디 왜 좀 더 잘 못 안 또 다").split(/\s+/));
  const PARTICLES = ["에서는", "에서도", "으로는", "로는", "에게는", "까지는", "부터는", "이라고", "라는",
    "에서", "에게", "으로", "까지", "부터", "보다", "처럼", "하고", "이나", "에는", "에도", "와는",
    "과는", "은", "는", "이", "가", "을", "를", "의", "에", "로", "와", "과", "도", "만"].sort((a, b) => b.length - a.length);
  const SYNONYMS = {
    "기후위기": ["기후변화", "탄소중립", "온난화", "산불", "폭염", "기후교육"],
    "기후변화": ["기후위기", "탄소중립", "산불", "온난화", "기후교육"],
    "탄소중립": ["탄소", "온실가스", "기후위기", "감축", "넷제로", "생태전환"],
    "아름다운학교": ["아름다운학교대상", "시상식", "수상", "교육부장관상", "아름다운학교운동본부", "아름다운학교TV"],
    "아름다운학교대상": ["아름다운학교", "시상식", "수상", "장관상", "교육감상", "대표상"],
    "수상": ["선정", "대상", "시상식", "장관상", "교육감상", "받았다"],
    "esg": ["지속가능", "esg경영", "경영대상", "환경", "사회", "지배구조", "지속가능경영"],
    "지속가능": ["esg", "지속가능경영", "탄소중립", "재생에너지", "상생"],
    "ai": ["인공지능", "에듀테크", "디지털", "챗gpt", "해커톤", "sw", "정보교육"],
    "에듀테크": ["인공지능", "ai", "디지털교육", "스마트", "온라인교육"],
    "배지": ["디지털배지", "오픈배지", "인증", "세듀넷", "학습이력관리"],
    "세듀넷": ["디지털배지", "학습이력관리", "오픈배지", "배지", "학습기록"],
    "학습이력관리": ["세듀넷", "디지털배지", "학습기록", "자격증", "온라인과정"],
    "디지털배지": ["세듀넷", "배지", "오픈배지", "학습이력관리"],
    "교육청": ["시도교육청", "교육감", "교육부", "정책"],
    "정책": ["교육부", "교육청", "정부", "정책브리핑", "제도"],
    "환경": ["기후", "탄소", "생태", "해양", "오염", "산림", "재활용"],
    "교육": ["학교", "학생", "교육부", "교사", "청소년", "교육과정", "수업"],
    "학교": ["초등학교", "중학교", "고등학교", "학생", "교사"]
  };

  function stripParticle(w) {
    for (const p of PARTICLES) if (w.length > p.length + 1 && w.endsWith(p)) return w.slice(0, -p.length);
    return w;
  }
  function tokenize(text) {
    text = (text || "").toLowerCase();
    const words = text.match(/[가-힣]+|[a-z0-9]+/g) || [];
    const out = [];
    for (const w of words) {
      if (STOPWORDS.has(w) || w.length < 2) continue;
      out.push(w);
      const stem = stripParticle(w);
      if (stem !== w && stem.length >= 2 && !STOPWORDS.has(stem)) out.push(stem);
      if (/^[가-힣]+$/.test(w) && w.length >= 3) {
        for (let i = 0; i < w.length - 1; i++) {
          const bg = w.slice(i, i + 2);
          if (!STOPWORDS.has(bg)) out.push(bg);
        }
      }
    }
    return out;
  }
  function tokenizeQuery(query) {
    const qw = {};
    const put = (k, v) => { qw[k] = Math.max(qw[k] || 0, v); };
    const text = (query || "").toLowerCase();
    for (const w of (text.match(/[가-힣]+|[a-z0-9]+/g) || [])) {
      if (STOPWORDS.has(w) || w.length < 2) continue;
      put(w, 1.0);
      const stem = stripParticle(w);
      if (stem !== w && stem.length >= 2) put(stem, 1.0);
      if (/^[가-힣]+$/.test(w) && w.length >= 3) {
        for (let i = 0; i < w.length - 1; i++) {
          const bg = w.slice(i, i + 2);
          if (!STOPWORDS.has(bg)) put(bg, 0.32);
        }
      }
      for (const key of Object.keys(SYNONYMS)) {
        if (key === w || key === stem || (key.length >= 2 && w.includes(key))) {
          for (const s of SYNONYMS[key]) for (const t of tokenize(s)) put(t, 0.55);
        }
      }
    }
    return qw;
  }
  function docText(a) {
    return [a.title || "", a.title || "", a.dek || "", (a.summary || []).join(" "), (a.tags || []).join(" "), a.body || ""].join(" ");
  }
  function buildIndex(articles) {
    const docs = [], df = {};
    for (const a of articles) {
      const toks = tokenize(docText(a));
      const tf = {};
      for (const t of toks) tf[t] = (tf[t] || 0) + 1;
      docs.push({ id: a.id, tf, len: Math.max(1, toks.length) });
      for (const t of Object.keys(tf)) df[t] = (df[t] || 0) + 1;
    }
    const n = Math.max(1, docs.length);
    const avgdl = docs.length ? docs.reduce((s, d) => s + d.len, 0) / n : 1.0;
    return { docs, df, n, avgdl: avgdl || 1.0 };
  }
  function bm25Rank(articles, query, topK) {
    topK = topK || 5;
    const idx = buildIndex(articles);
    const qw = tokenizeQuery(query);
    const byId = {};
    for (const a of articles) byId[a.id] = a;
    const k1 = 1.5, b = 0.75;
    const qPrimary = Object.keys(qw).filter(t => qw[t] >= 0.9);
    const scored = [];
    for (const d of idx.docs) {
      let s = 0;
      for (const t of Object.keys(qw)) {
        const f = d.tf[t] || 0;
        if (!f) continue;
        const df = idx.df[t] || 0;
        const idf = Math.log(1 + (idx.n - df + 0.5) / (df + 0.5));
        s += qw[t] * idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / idx.avgdl));
      }
      if (s <= 0) continue;
      const art = byId[d.id];
      const lowText = docText(art).toLowerCase();
      let cov = 0;
      if (qPrimary.length) {
        const hit = qPrimary.filter(t => lowText.includes(t)).length;
        cov = hit / qPrimary.length;
      }
      scored.push({ id: d.id, score: s, coverage: cov, article: art });
    }
    scored.sort((x, y) => y.score - x.score);
    return { ranked: scored.slice(0, topK), qw };
  }

  /* 문장 분리 — 마침표·물음표·느낌표 뒤 공백에서 분리 (Python lookbehind와 동일 규칙) */
  function splitSentences(text) {
    const out = [];
    for (const rawPara of String(text || "").split(/\n+/)) {
      const para = rawPara.trim();
      if (!para) continue;
      const parts = splitOnSentenceEnd(para);
      let buf = "";
      for (let p of parts) {
        p = p.trim();
        if (!p) continue;
        buf = buf ? (buf + " " + p) : p;
        if (/[.!?。？！]$/.test(buf)) { out.push(buf); buf = ""; }
      }
      if (buf) out.push(buf);
    }
    return out.filter(s => s.length >= 6);
  }
  function splitOnSentenceEnd(para) {
    const res = [];
    let start = 0;
    for (let i = 0; i < para.length; i++) {
      const ch = para[i];
      if (ch === "." || ch === "!" || ch === "?" || ch === "。" || ch === "？" || ch === "！") {
        let j = i + 1;
        while (j < para.length && /\s/.test(para[j])) j++;
        if (j > i + 1) { res.push(para.slice(start, i + 1)); start = j; i = j - 1; }
      }
    }
    if (start < para.length) res.push(para.slice(start));
    return res;
  }
  function sentTokens(s) { return new Set(tokenize(s)); }

  function answerFromArticles(articles, query) {
    const { ranked, qw } = bm25Rank(articles, query, 4);
    const qPrimary = Object.keys(qw).filter(t => qw[t] >= 0.9);
    if (!ranked.length || ranked[0].coverage < 0.28 || ranked[0].score < 0.8) {
      return {
        answered: false,
        answer: "자사 기사 아카이브에서 질문과 직접 관련된 근거를 찾지 못했습니다. 다른 검색어로 질문하시거나, 아직 보도되지 않은 내용이라면 AI 뉴스룸에서 새로 취재·발행해 주세요.",
        evidence: [], sources: [],
        note: "근거가 없을 때는 답변을 만들지 않습니다(환각 0% 원칙)."
      };
    }
    const top = ranked[0];
    const chosen = [top];
    for (const r of ranked.slice(1, 3)) {
      if (r.score >= top.score * 0.35 && r.coverage >= 0.18) chosen.push(r);
    }
    const evidence = [];
    const seenTokens = [];
    for (let rankI = 0; rankI < chosen.length; rankI++) {
      const r = chosen[rankI];
      const art = r.article;
      const sents = splitSentences(art.body || "");
      const scored = [];
      for (let si = 0; si < sents.length; si++) {
        const s = sents[si];
        const st = sentTokens(s);
        let sc = 0;
        for (const t of Object.keys(qw)) if (st.has(t)) sc += qw[t];
        sc = st.size ? sc / Math.sqrt(Math.max(6, st.size)) : 0;
        if (/\d/.test(s)) sc += 0.35;
        if (si === 0) sc += 0.25;
        if (qPrimary.some(t => s.toLowerCase().includes(t))) sc += 0.2;
        scored.push({ sc, si, s });
      }
      scored.sort((a, b) => b.sc - a.sc || a.si - b.si);
      const take = rankI === 0 ? 3 : 2;
      const picked = [];
      for (const c of scored.slice(0, take + 2)) {
        if (c.sc <= 0) continue;
        const toks = sentTokens(c.s);
        let dup = false;
        for (const pt of seenTokens.concat(picked.map(p => p.toks))) {
          let inter = 0; const union = new Set([...toks, ...pt]);
          for (const x of toks) if (pt.has(x)) inter++;
          if (inter / Math.max(1, union.size) > 0.55) { dup = true; break; }
        }
        if (!dup) picked.push({ sc: c.sc, si: c.si, s: c.s, toks });
        if (picked.length >= take) break;
      }
      picked.sort((a, b) => a.si - b.si);
      for (const p of picked) {
        seenTokens.push(p.toks);
        evidence.push({ text: p.s, doc_id: art.id, doc_title: art.title, section: art.section, citation: "[" + (rankI + 1) + "]", doc_rank: rankI + 1 });
      }
    }
    if (!evidence.length) return { answered: false, answer: "관련 기사를 찾았지만 핵심 문장을 추출하지 못했습니다.", evidence: [], sources: [] };
    const answer = "자사 기사 원문에서 추출한 문장만으로 구성한 답변입니다(환각 0%).\n\n" + evidence.map(ev => ev.text + " " + ev.citation).join("\n");
    const sources = chosen.map(r => {
      const ev = evidence.find(e => e.doc_id === r.article.id);
      return {
        id: r.article.id, title: r.article.title, section: r.article.section,
        published_at: r.article.published_at, source_url: r.article.source_url, source_name: r.article.source_name,
        score: Math.round(r.score * 1000) / 1000, coverage_pct: Math.round(r.coverage * 100),
        snippet: ev ? ev.text.slice(0, 160) : ""
      };
    });
    return {
      answered: true, answer, evidence, sources,
      note: "자사 기사 " + articles.length + "건 중 상위 " + chosen.length + "건에서 근거 " + evidence.length + "문장을 추출했습니다."
    };
  }

  /* ── AI 뉴스룸 생성 엔진 ── */
  const NUM_RE = /(?<![\d.])\d[\d,.]*\s?(?:%|％|곳|개교|개소|개|명|건|원|억원|만원|톤|t|℃|㎜|㎝|회|차|가구|호|시간|배|년|월|일)/g;
  const ORG_RE = /[가-힣A-Za-z]{0,12}(?:운동본부|대학교|교육연구소|공사|공단|협회|재단|연구원|연구소|위원회|교육청|초등학교|중학교|고등학교|여고|도청|시청|구청|본부|교육부|국토교통부|행정안전부|기후에너지환경부|환경부|보건복지부|외교부|국방부|문화체육관광부|농림축산식품부|산업통상자원부|여성가족부|고용노동부|중소벤처기업부|기획재정부|법무부|통일부)/g;
  const ACTION_VERBS = [
    ["개최했다", "개최"], ["개최한다", "개최"], ["개최하였다", "개최"], ["열었다", "개최"], ["열린다", "개최"],
    ["발표했다", "발표"], ["발표한다", "발표"], ["밝혔다", "발표"], ["선정됐다", "선정"], ["선정되었다", "선정"],
    ["선정했다", "선정"], ["체결했다", "체결"], ["수상했다", "수상"], ["출시했다", "출시"], ["착공했다", "착공"],
    ["개소했다", "개소"], ["출범했다", "출범"], ["모집한다", "모집"], ["모집했다", "모집"], ["수여했다", "수여"],
    ["협약했다", "협약"], ["받았다", "수상"], ["안았다", "수상"], ["이어갔다", "진행"], ["했다", ""], ["한다", ""], ["였다", ""], ["이다", ""]
  ];
  const GENERIC_WORDS = new Set(("기관 이번 올해 지난 오늘 관련 예정 진행 운영 발표 개최 실시 위한 대한 통해 관한 그리고 그러나 " +
    "하지만 또한 있다 없다 이다 아니다 했다 한다 된다 밝혔다 강조했다 설명했다 등 총 명 곳 개 건 원 톤 회 차 배 년 월 일 인한 " +
    "오전 오후 시 분 예정이다 계획이다 전했다").split(/\s+/));
  const BIG_UNITS = new Set("%％곳개교개소개명건원억원만원톤t℃㎜㎝회차가구호배".split(""));

  function cleanText(text) {
    text = String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const lines = [];
    for (let ln of text.split("\n")) {
      ln = ln.replace(/^\s*(?:[-·•ㅇ○■◆▶▶\-*]|\d+[.)]|[①-⑩])\s*/, "").trim();
      lines.push(ln);
    }
    text = lines.join("\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    return text;
  }
  function ensureSentences(text) {
    const out = [];
    for (const raw of String(text || "").split(/\n+/)) {
      let p = raw.trim();
      if (!p) continue;
      if (!/[.!?。？！]$/.test(p)) p += ".";
      out.push(p);
    }
    return out;
  }
  function trim(s, limit) {
    limit = limit || 95;
    s = String(s || "").trim();
    if (s.length <= limit) return s;
    let cut = s.slice(0, limit);
    const sp = cut.lastIndexOf(" ");
    if (sp > limit * 0.55) cut = cut.slice(0, sp);
    return cut.replace(/[\s,·…]+$/, "") + "…";
  }
  function numSnippets(text, limit, bigOnly) {
    limit = limit || 4; text = text || "";
    const cands = [];
    NUM_RE.lastIndex = 0;
    let m;
    while ((m = NUM_RE.exec(text))) {
      const raw = m[0];
      const unit = raw[raw.length - 1];
      if ("년월일".includes(unit)) continue;
      if (bigOnly && !BIG_UNITS.has(unit)) continue;
      const preText = text.slice(Math.max(0, m.index - 32), m.index);
      const pm = preText.match(/([가-힣A-Za-z0-9]+(?:\s+[가-힣A-Za-z0-9]+){0,1})\s*$/);
      let pre = pm ? pm[1] : "";
      const base = m.index - preText.length;
      if (pre) {
        const idx = preText.lastIndexOf(pre);
        if (base + idx > 0 && /[A-Za-z0-9가-힣]/.test(text[base + idx - 1])) pre = pre.includes(" ") ? pre.split(" ", 2)[1] : "";
      }
      let toks = pre ? pre.split(" ") : [];
      while (toks.length > 1 && /(에서는|에게는|에는|은|는|이|가|과|와|및|등)$/.test(toks[0])) toks.shift();
      pre = toks.join(" ");
      let start;
      if (pre) start = base + preText.lastIndexOf(pre); else start = m.index;
      const snip = text.slice(start, m.index + raw.length).trim();
      if (snip.length >= 3 && snip.length <= 42 && !cands.some(c => c.snip === snip)) {
        let prio = BIG_UNITS.has(unit) ? 3 : 1;
        if (/제\s*$/.test(pre)) prio = 0;
        cands.push({ prio, start, snip });
      }
    }
    cands.sort((a, b) => b.prio - a.prio || a.start - b.start);
    return cands.slice(0, limit).map(c => c.snip);
  }
  function matchAll(text, re) {
    const out = []; re.lastIndex = 0; let m;
    while ((m = re.exec(text))) { out.push(m); if (m.index === re.lastIndex) re.lastIndex++; }
    return out;
  }
  function highlightSpans(body, limit) {
    limit = limit || 4;
    const spans = [];
    const add = (s) => {
      s = String(s || "").trim();
      if (!s || spans.includes(s) || s.length < 3 || s.length > 46) return;
      if (!body.includes(s)) return;
      for (const x of spans) if (s.includes(x) || x.includes(s)) return;
      spans.push(s);
    };
    for (const m of matchAll(body, /\d{4}년\s*\d{1,2}월\s*\d{1,2}일(?:\s*(?:오전|오후)\s*\d{1,2}시)?/g)) {
      if (spans.length < limit) add(m[0]);
    }
    for (const sn of numSnippets(body, limit * 2 + 2, true)) { if (spans.length < limit) add(sn); }
    for (const m of matchAll(body, ORG_RE)) { if (spans.length < limit && m[0].length >= 3) add(m[0]); }
    if (spans.length < limit) {
      for (const kw of keywords(body, 10)) {
        if (["아름다운학교신문", "아름다운학교TV", "보도", "기사", "자료", "세듀넷", "아름다운학교"].includes(kw)) continue;
        if (spans.length < limit && body.includes(kw) && kw.length >= 2) add(kw);
      }
    }
    return spans.slice(0, limit);
  }
  function summarize(body) {
    const sents = splitSentences(body);
    if (!sents.length) return [String(body || "").slice(0, 100)];
    const line1 = sents[0];
    const rest = sents.slice(1);
    let numBest = null, bestN = -1;
    for (const s of rest) { const n = (s.match(NUM_RE) || []).length; if (n > bestN) { bestN = n; numBest = s; } }
    const line2 = (numBest && bestN > 0) ? numBest : (rest[0] || line1);
    const tail = rest.length ? rest.slice().reverse() : sents.slice();
    let line3 = tail[0];
    for (const s of tail.slice(0, 4)) {
      if (/밝혔다|전망|예정|계획|강조|이어간다|확산|제안|필요|당부/.test(s)) { line3 = s; break; }
    }
    const out = [];
    for (const s of [line1, line2, line3].concat(sents)) {
      const t = trim(s, 96);
      if (!out.includes(t)) out.push(t);
      if (out.length === 3) break;
    }
    return out;
  }
  function keywords(text, k) {
    k = k || 6;
    text = String(text || "").replace(/https?:\/\/\S+/g, " ");
    const words = text.match(/[가-힣]{2,}|[A-Z]{2,8}(?![A-Za-z])/g) || [];
    const freq = {};
    for (let w of words) {
      if (STOPWORDS.has(w) || GENERIC_WORDS.has(w) || GENERIC_WORDS.has(stripParticle(w))) continue;
      if (/(습니다|합니다|됩니다|입니다|였다|했다|한다|된다)$/.test(w)) continue;
      w = stripParticle(w);
      if (w.length < 2) continue;
      freq[w] = (freq[w] || 0) + 1;
    }
    const ranked = Object.entries(freq).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length);
    const out = [];
    for (const [w] of ranked) { if (!out.includes(w)) out.push(w); if (out.length >= k) break; }
    return out;
  }
  function guessSection(text) {
    const t = String(text || "").toLowerCase();
    const cnt = (arr) => arr.reduce((s, w) => s + t.split(w).length - 1, 0);
    const score = {
      "아름다운학교대상": cnt(["아름다운학교대상", "시상식", "장관상", "교육감상", "대표상", "수상", "선정"]),
      "ESG·지속가능": cnt(["esg", "지속가능", "탄소중립", "기후", "재생에너지", "재활용", "상생", "환경교육"]),
      "AI·에듀테크": cnt(["ai", "인공지능", "에듀테크", "해커톤", "sw", "디지털교육", "배지", "세듀넷", "학습이력관리", "온라인과정"]),
      "정책·교육청": cnt(["교육부", "교육청", "정책", "제도", "예산", "법안", "정부", "개정"]),
      "지역·현장학교": cnt(["지역", "마을", "현장", "작은학교", "공간혁신", "학부모", "주민", "초등학교", "중학교", "고등학교"]),
      "아름다운학교TV": cnt(["유튜브", "영상", "숏폼", "캐롤", "다큐", "방송"])
    };
    let best = "지역·현장학교";
    for (const k of Object.keys(score)) if (score[k] > score[best]) best = k;
    return score[best] > 0 ? best : "지역·현장학교";
  }
  function headlineFact(sentences) {
    const eventRe = /개최|발표|선정|체결|수상|출범|개소|착공|출시|모집|수여|협약|진행|열렸|개강|수료/;
    let cand = null;
    for (const s of sentences) { if (eventRe.test(s) && s.length >= 12) { cand = s; break; } }
    if (!cand) cand = sentences[0] || "";
    let s = cand.trim().replace(/\.$/, "");
    const ms = matchAll(s, /에서\s+/g);
    if (ms.length) s = s.slice(ms[ms.length - 1].index + ms[ms.length - 1][0].length);
    s = s.replace(/^[가-힣A-Za-z0-9\s()]{2,18}(?:은|는|이|가|에서는)\s+/, "");
    s = s.replace(/^\d{4}년\s*\d{1,2}월\s*\d{1,2}일\s*(?:오전|오후)?\s*\d{0,2}시?\s*/, "");
    let verbDone = false;
    for (const [end, rep] of ACTION_VERBS) {
      if (s.endsWith(end)) { s = s.slice(0, -end.length) + (rep ? " " + rep : ""); verbDone = true; break; }
    }
    if (verbDone) s = s.replace(/(을|를|가|이|은|는)\s+(?=[가-힣]*$)/, " ");
    s = s.replace(/\s+/g, " ").replace(/^[\s,…]+|[\s,…]+$/g, "");
    if (!s) s = cand;
    return trim(s, 46);
  }
  function headlineNumber(sentences) {
    const spansOf = (s) => numSnippets(s, 5, true).filter(x => !/^제\s*\d+\s*회/.test(x) && !/^제\s*\d+\s*부/.test(x));
    if (!sentences.length) return "";
    let best = sentences[0], bestScore = -1;
    for (const s of sentences) {
      const sc = spansOf(s).length * 100 + (s.match(NUM_RE) || []).length;
      if (sc > bestScore) { bestScore = sc; best = s; }
    }
    const spans = spansOf(best);
    let action = "";
    for (const [end, rep] of ACTION_VERBS) if (best.includes(end) && rep) { action = rep; break; }
    if (spans.length) {
      let t;
      if (spans.length === 1) t = spans[0] + (action ? " " + action : "");
      else {
        t = spans.slice(0, 2).join("·");
        const extra = spans.slice(2).filter(x => !/^제\s*\d+\s*부/.test(x));
        if (extra.length) t += "… " + extra[0];
        if (action) t += " " + action;
      }
      return trim(t.replace(/\s+/g, " ").replace(/…\s*$/, "").trim(), 46);
    }
    let clause = best.split(/(?<=[다요.])\s+|,\s*/)[0].trim().replace(/\.$/, "");
    return trim(clause, 46);
  }
  function headlineAngle(sentences, kws) {
    let quote = null;
    for (const s of sentences) {
      const m = s.match(/[“"'‘]([^”"'’]{6,40})[”"'’]/);
      if (m) { quote = m[1]; break; }
    }
    kws = (kws || []).slice(0, 3);
    if (quote) return trim("“" + quote + "”… " + (kws[0] || "현장") + "의 목소리", 46);
    if (kws.length >= 3) return trim("‘" + kws[0] + "’·‘" + kws[1] + "’… " + kws[2] + " 현장을 가다", 46);
    if (kws.length === 2) return trim("‘" + kws[0] + "’가 열어가는 " + kws[1], 46);
    if (kws.length) return trim("‘" + kws[0] + "’… 이번 소식의 의미", 46);
    return sentences.length ? trim(sentences[0], 46) : "";
  }
  function reflowParagraphs(clean) {
    const paras = clean.split(/\n+/).map(p => p.trim()).filter(Boolean);
    if (paras.length >= 2) {
      return paras.map(p => { const es = ensureSentences(p); return es.length === 1 ? es[0] : es.join(" "); }).join("\n\n");
    }
    const sents = splitSentences(clean);
    if (sents.length <= 2) return ensureSentences(clean).join(" ");
    const groups = [sents.slice(0, 2), sents.slice(2, 4), sents.slice(4)];
    return groups.filter(g => g.length).map(g => g.join(" ")).join("\n\n");
  }

  const EN_GLOSSARY = [
    ["아름다운학교운동본부", "Beautiful School Movement"], ["아름다운학교대상", "Beautiful School Awards"],
    ["아름다운학교신문", "Beautiful School News"], ["아름다운학교TV", "Beautiful School TV"],
    ["아름다운학교", "Beautiful School"], ["ESG경영대상", "ESG Management Awards"], ["ESG경영", "ESG management"],
    ["기후변화 대응", "climate action"], ["시상식", "awards ceremony"], ["교육부장관상", "Minister of Education Award"],
    ["기후에너지환경부장관상", "Minister of Climate, Energy and Environment Award"], ["기후에너지환경부", "Ministry of Climate, Energy and Environment"],
    ["고려대학교", "Korea University"], ["백주년기념삼성관", "Centennial Memorial Samsung Hall"], ["세듀넷", "SeDuNet"],
    ["한국교육연구소", "Korea Education Research Institute"], ["학습이력관리", "learning record management"],
    ["디지털 배지", "digital badge"], ["오픈배지", "Open Badges"], ["국토교통부", "Ministry of Land, Infrastructure and Transport"],
    ["행정안전부", "Ministry of the Interior and Safety"], ["교육부", "Ministry of Education"], ["환경부", "Ministry of Environment"],
    ["유네스코", "UNESCO"], ["유엔환경계획", "UNEP"], ["유엔 뉴스", "UN News"], ["탄소중립", "carbon neutrality"],
    ["기후위기", "climate crisis"], ["탄소감축", "carbon reduction"], ["재생에너지", "renewable energy"],
    ["청소년 기자단", "Youth Reporter Corps"], ["청소년", "youth"], ["인공지능", "artificial intelligence"],
    ["교육기관", "educational institutions"], ["우수기관", "outstanding institutions"], ["기관", "organizations"],
    ["교육과정", "curriculum"], ["학교", "school"], ["학생", "students"], ["교사", "teachers"],
    ["지역", "local community"], ["수상", "awards"], ["개최", "hosted"], ["지속가능원", "Office of Sustainability"],
    ["도안초등학교", "Doan Elementary School"], ["부산개성중학교", "Busan Gaeseong Middle School"],
    ["청원여자고등학교", "Cheongwon Girls' High School"], ["양도중학교", "Yangdo Middle School"], ["ESG", "ESG"], ["AI", "AI"]
  ];
  const UNIT_EN = { "곳": "places", "개교": "schools", "개소": "sites", "개": "items", "명": "people", "건": "cases", "원": "KRW", "억원": "100M KRW", "만원": "10K KRW", "톤": "tons", "t": "tons", "℃": "°C", "㎜": "mm", "㎝": "cm", "회": "times", "차": "vehicles", "가구": "households", "호": "units", "시간": "hours", "배": "times", "%": "%", "％": "%" };
  const MONTHS = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function englishBrief(text, title, section) {
    const seen = [];
    const low = text.toLowerCase();
    for (const [ko, en] of EN_GLOSSARY) if (low.includes(ko.toLowerCase()) && !seen.includes(en)) seen.push(en);
    const headline = seen.length ? seen.slice(0, 4).join(" · ") : section;
    let dateEn = "";
    const m = text.match(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/);
    if (m) { const mo = parseInt(m[2], 10), d = parseInt(m[3], 10); if (mo >= 1 && mo <= 12) dateEn = MONTHS[mo] + " " + d + ", " + m[1]; }
    const facts = [];
    for (const sn of numSnippets(text, 8, true)) {
      if (/^제\s*\d+\s*회/.test(sn)) continue;
      const nm = sn.match(/(\d[\d,.]*)\s*(%|％|곳|개교|개소|개|명|건|원|억원|만원|톤|℃|㎜|㎝|회|차|가구|호|시간|배)/);
      if (!nm) continue;
      const num = nm[1].trim(), unit = nm[2];
      const word = (sn.slice(0, nm.index) + " " + sn.slice(nm.index + nm[0].length)).trim().replace(/^[ ·]+|[ ·]+$/g, "");
      let wEn = "";
      for (const [ko, en] of EN_GLOSSARY) {
        if (word && (word.toLowerCase().includes(ko.toLowerCase()) || ko.toLowerCase().includes(word.toLowerCase()))) {
          if (en.length > wEn.length) wEn = en;
        }
      }
      let uEn = UNIT_EN[unit] !== undefined ? UNIT_EN[unit] : unit;
      if (unit === "개") uEn = "";
      const fact = ((wEn ? wEn + " " : "") + num + (uEn ? " " + uEn : "")).trim();
      if (fact && !facts.includes(fact)) facts.push(fact);
      if (facts.length >= 3) break;
    }
    const secEn = { "아름다운학교대상": "Beautiful School Awards", "ESG·지속가능": "ESG & Sustainability", "AI·에듀테크": "AI & EdTech", "지역·현장학교": "Local Schools & Field", "정책·교육청": "Policy & Education Offices", "아름다운학교TV": "Beautiful School TV" }[section] || section;
    const lines = ["EN BRIEF (AI auto-draft)", "Headline: " + headline];
    if (dateEn) lines.push("Dateline: " + dateEn);
    if (facts.length) lines.push("Key figures: " + facts.join("; "));
    lines.push("Beat: " + secEn);
    lines.push("Status: Auto-drafted from the Korean source. Desk review required before publishing.");
    return lines.join("\n");
  }
  function today() {
    const d = new Date(); const kst = new Date(d.getTime() + (d.getTimezoneOffset() + 540) * 60000);
    return kst.getFullYear() + "-" + String(kst.getMonth() + 1).padStart(2, "0") + "-" + String(kst.getDate()).padStart(2, "0");
  }
  function nowIso() {
    const d = new Date(); const kst = new Date(d.getTime() + (d.getTimezoneOffset() + 540) * 60000);
    const p = (n) => String(n).padStart(2, "0");
    return kst.getFullYear() + "-" + p(kst.getMonth() + 1) + "-" + p(kst.getDate()) + "T" + p(kst.getHours()) + ":" + p(kst.getMinutes()) + ":" + p(kst.getSeconds()) + "+09:00";
  }
  function slugify(text, prefix) {
    prefix = prefix || "cms";
    const base = String(text || "").replace(/[^0-9A-Za-z]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24);
    const h = sha1(String(text) + nowIso()).slice(0, 6);
    return prefix + "-" + (base || today().replace(/-/g, "")) + "-" + h;
  }
  function buildYoutube(title, summary, highlights, section, tags, articleUrl, youtubeUrl) {
    const s = summary.concat(["", "", ""]);
    const hookCands = (highlights || []).filter(h => !/^\d{4}년/.test(h));
    const hook = hookCands.length ? hookCands[0] : (highlights && highlights.length ? highlights[0] : trim(s[0], 40));
    const scenes = [
      { t: "0–5초", text: "“" + trim(hook, 38) + "”" },
      { t: "5–20초", text: trim(s[0], 95) },
      { t: "20–40초", text: s[1] ? trim(s[1], 95) : trim(s[0], 95) },
      { t: "40–52초", text: s[2] ? trim(s[2], 95) : trim(s[0], 95) },
      { t: "52–60초", text: "자세한 내용은 아름다운학교신문 기사 원문에서 확인하세요. 좋아요·구독으로 아름다운학교TV를 응원해 주세요." }
    ];
    let videoTitle = "【" + section + "】" + title;
    if (videoTitle.length > 62) videoTitle = videoTitle.slice(0, 61) + "…";
    const hashTags = ([section].concat((tags || []).slice(0, 4))).map(t => "#" + String(t).replace(/\s+/g, "")).join(" ");
    const desc = title + "\n\n" +
      "▶ 아름다운학교신문 기사 원문: " + articleUrl + "\n" +
      "▶ AI 3줄 요약\n1. " + s[0] + "\n2. " + s[1] + "\n3. " + s[2] + "\n\n" +
      "이 영상은 아름다운학교신문 AI 뉴스룸이 기사를 바탕으로 제작한 60초 숏폼 대본입니다. 취재·보도자료 원문과 후속 보도는 아름다운학교신문(school1004.net)에서 확인하실 수 있습니다.\n\n" +
      "#아름다운학교신문 #아름다운학교TV " + hashTags;
    return {
      video_title: videoTitle, youtube_url: youtubeUrl || "", scenes, description: desc,
      pinned_comment: "이 영상의 기사 원문은 여기에서 확인하세요 → " + articleUrl
    };
  }
  function ob3(issuer, achievementId, achievementName, achievementDesc, criteria, tags, evidenceUrl, evidenceName, recipientId, validFrom) {
    return {
      "@context": ["https://www.w3.org/ns/credentials/v2", "https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json", "https://purl.imsglobal.org/spec/ob/v3p0/extensions.json"],
      "id": "https://www.school1004.net/badges/assertions/" + sha1(achievementId + recipientId + evidenceUrl).slice(0, 12),
      "type": ["VerifiableCredential", "OpenBadgeCredential"],
      "name": achievementName,
      "description": achievementDesc,
      "image": { "id": "https://www.school1004.net/badges/images/bnews-ai-newsroom.png", "type": "Image", "caption": achievementName },
      "issuer": issuer,
      "validFrom": validFrom,
      "validUntil": validFrom.slice(0, 4) + "-12-31T23:59:59Z",
      "credentialSubject": {
        "id": recipientId,
        "type": ["AchievementSubject"],
        "achievement": {
          "id": achievementId, "type": ["Achievement"], "achievementType": "Badge", "name": achievementName,
          "description": achievementDesc, "inLanguage": "ko",
          "criteria": { "id": achievementId + "#criteria", "narrative": criteria },
          "tag": tags
        },
        "evidence": [{ "id": evidenceUrl, "type": ["Evidence"], "name": evidenceName, "description": "아름다운학교신문 기사 원문 링크를 공식 증빙(Evidence URL)으로 사용합니다." }],
        "result": [{ "type": ["Result"], "resultDescription": achievementId + "#completion", "status": "Completed" }]
      }
    };
  }
  function buildBadges(title, author, org, section, articleUrl, validDate, tags) {
    const issuer = {
      "id": "https://www.school1004.net/issuers/beautiful-school-news", "type": ["Profile"],
      "name": "아름다운학교신문 × 아름다운학교운동본부", "url": "https://www.school1004.net", "email": "beautischool@daum.net",
      "description": "사단법인 아름다운학교운동본부가 발행하는 아름다운학교신문·아름다운학교TV의 디지털 배지 발급기관입니다. 학습기록·배지 플랫폼 세듀넷(Open Badges 3.0) 연계를 준비하고 있습니다."
    };
    const who = String(author || org || "기자").trim();
    const rid = "did:web:school1004.net:recipients:" + sha1(who).slice(0, 12);
    const vf = (validDate || today()) + "T00:00:00Z";
    const writerName = "AI 홍보기자 · 미디어 리터러시";
    const writer = {
      key: "writer", name: writerName, kind: "기사 작성 디지털 배지",
      criteria: "아름다운학교신문 AI 뉴스룸에서 기사 「" + title + "」을(를) 작성·발행한 홍보기자(청소년 기자·기관 홍보 담당자)에게 발급합니다.",
      evidence: articleUrl,
      ob3: ob3(issuer, "https://www.school1004.net/badges/achievements/ai-reporter", writerName,
        "아름다운학교신문 AI 뉴스룸에서 기사를 작성하고 시스템에 발행한 사람에게 주는 디지털 배지입니다.",
        "AI 뉴스룸에서 기사 1건 이상을 작성·발행하면 발급됩니다.", (tags || []).slice(0, 5).concat(["기사작성", "미디어리터러시"]),
        articleUrl, "기사 원문: " + title, rid, vf)
    };
    const activityName = "기사 증빙 활동 인증";
    const activity = {
      key: "activity", name: activityName, kind: "기사 기반 활동 인증 디지털 배지",
      criteria: "아름다운학교신문 기사 「" + title + "」 원문 링크를 공식 증빙(Evidence URL)으로 삼아, 기사에 담긴 실제 ESG·탄소중립·봉사·교육혁신 활동을 인증합니다.",
      evidence: articleUrl,
      ob3: ob3(issuer, "https://www.school1004.net/badges/achievements/activity-evidence", activityName,
        "아름다운학교신문 기사로 보도된 실제 활동(ESG·탄소중립·교육혁신·봉사)을 기사 링크 증빙으로 인증하는 디지털 배지입니다.",
        "활동 내용이 담긴 아름다운학교신문 기사 원문 링크를 증빙으로 제출하면 발급됩니다.", (tags || []).slice(0, 5).concat(["활동인증", "ESG"]),
        articleUrl, "활동 증빙 기사: " + title, rid, vf)
    };
    return [writer, activity];
  }
  function esgTable(text, sentences) {
    const pillars = {
      "E": ["기후", "탄소", "온실가스", "재생에너지", "환경", "오염", "생태", "산불", "해양", "폐기물", "에너지", "정원"],
      "S": ["교육", "청소년", "학생", "지역", "사회", "봉사", "나눔", "기부", "돌봄", "참여", "마을", "어촌"],
      "G": ["투명", "경영", "거버넌스", "협약", "공시", "이사회", "청렴", "윤리", "책임"]
    };
    return Object.keys(pillars).map(p => {
      let ev = null;
      for (const s of sentences) if (pillars[p].some(k => s.includes(k))) { ev = trim(s, 120); break; }
      return { pillar: p, item: ev || "입력 자료에 해당 지표 없음 — 추가 취재 필요", covered: !!ev };
    });
  }

  const LEVEL_INFO = {
    1: { name: "1단계 · 수습기자", focus: "현장 메모·보도자료 입력 → AI가 기사 초안·제목 3종·태그를 자동 생성" },
    2: { name: "2단계 · 전임기자", focus: "기사 1건을 3줄 요약·형광펜·영문 요약·아름다운학교TV 60초 대본까지 확장" },
    3: { name: "3단계 · 전문기자", focus: "자사 아카이브 교차 검증·ESG 지표 구조화로 심층 기획 보도" },
    4: { name: "4단계 · 편집데스크", focus: "팩트체크 7항목·최종 발행 승인·기관 홍보 컨설팅" }
  };

  function generateDraft(memo, level, youtubeUrl, author, org, articles) {
    const memoRaw = String(memo || "").trim();
    if (memoRaw.length < 20) return { ok: false, error: "현장 메모·보도자료 내용이 너무 짧습니다. 20자 이상 입력해 주세요." };
    level = Math.max(1, Math.min(4, parseInt(level, 10) || 1));
    const clean = cleanText(memoRaw);
    let sentences = splitSentences(clean);
    if (!sentences.length) sentences = [clean];
    const body = reflowParagraphs(clean);
    const kws = keywords(clean, 6);
    const section = guessSection(clean);
    const highlights = highlightSpans(body, 4);
    const summary = summarize(body);
    const candidates = [headlineFact(sentences), headlineNumber(sentences), headlineAngle(sentences, kws)];
    const titles = [];
    for (const t of candidates) if (t && !titles.includes(t)) titles.push(t);
    for (const s of sentences) { if (titles.length >= 3) break; const t = trim(s, 46); if (!titles.includes(t)) titles.push(t); }
    const tags = [];
    for (const w of kws.concat([section])) if (!tags.includes(w)) tags.push(w);
    const finalTags = tags.slice(0, 6);
    const enBrief = englishBrief(clean, titles[0], section);
    const placeholderUrl = "https://www.school1004.net/ai-newsroom/{발행번호}";
    const yt = buildYoutube(titles[0], summary, highlights, section, finalTags, placeholderUrl, youtubeUrl);
    const badges = buildBadges(titles[0], author, org, section, placeholderUrl, today(), finalTags);
    const extras = {};
    if (level >= 3) {
      const archive = [];
      const ranked = bm25Rank(articles || [], kws.slice(0, 5).join(" ") + " " + titles[0], 3).ranked;
      for (const r of ranked) {
        if (r.score <= 0) continue;
        archive.push({
          id: r.article.id, title: r.article.title, published_at: r.article.published_at, section: r.article.section,
          similarity_pct: Math.min(99, Math.round(100 * r.coverage)),
          point: r.article.summary && r.article.summary.length ? trim(r.article.summary[0], 90) : ""
        });
      }
      extras.archive_check = archive;
      extras.esg_table = esgTable(clean, sentences);
    }
    if (level >= 4) {
      const nums = (clean.match(NUM_RE) || []).slice(0, 6).map(s => s.trim());
      const orgs = [];
      for (const m of matchAll(clean, ORG_RE)) { if (!orgs.includes(m[0]) && m[0].length >= 3) orgs.push(m[0]); if (orgs.length >= 5) break; }
      const quotes = matchAll(clean, /[“"'‘]([^”"'’]{4,60})[”"'’]/g).map(m => m[1]);
      extras.fact_check = [
        { item: "핵심 수치 대조", detail: nums.length ? "추출 수치: " + nums.join(", ") : "수치 없음", status: nums.length ? "확인 필요" : "해당 없음" },
        { item: "기관·인물 명칭·직함", detail: orgs.length ? orgs.join(", ") : "고유명사 없음", status: orgs.length ? "확인 필요" : "해당 없음" },
        { item: "인용문 원문 일치", detail: quotes.length ? "인용 " + quotes.length + "건 — 원문과 대조" : "직접 인용 없음", status: quotes.length ? "확인 필요" : "해당 없음" },
        { item: "날짜·장소·행사명", detail: "메모의 날짜·장소 표기 확인", status: "확인 필요" },
        { item: "사진·자료 출처 표기", detail: "사진·그래프 저작권 및 제공처 표기", status: "확인 필요" },
        { item: "AI 환각(없는 사실 생성) 점검", detail: "본문이 입력 메모의 사실만 사용했는지 확인", status: "확인 필요" },
        { item: "최종 발행 책임자 승인", detail: "4단계 데스크 승인 후 발행", status: "승인 대기" }
      ];
      extras.consulting = [
        "소속기관 홍보기자 양성교육(AI활용능력 1·2급)과 연계해 담당자 실습 기사로 활용",
        "기사 작성 배지 + 기사 원문 증빙 활동 인증 배지(Open Badges 3.0) 동시 발급",
        "아름다운학교TV 60초 숏폼과 기사 본문 상호 링크로 검색·영상 유입 동시 확보"
      ];
    }
    if (level === 1) extras.tags = finalTags;
    const philosophy = fitScore(titles[0] || "", clean);
    return {
      ok: true, level, level_info: LEVEL_INFO[level], section, titles: titles.slice(0, 3), body, highlights, summary,
      youtube: yt, english_summary: enBrief, badges, tags: finalTags, keywords: kws, extras,
      philosophy: { score: philosophy.score, values: philosophy.values, topValue: philosophy.topValue, matches: philosophy.matches },
      article_url_placeholder: placeholderUrl,
      meta: { author: author || "", org: org || "", youtube_url: youtubeUrl || "", date: today() },
      note: "이 결과는 입력하신 메모·보도자료의 사실만으로 내장 AI 엔진(추출·요약·재구성)이 생성했습니다. 새 사실을 지어내지 않으며, 최종 발행 전 데스크 확인을 권장합니다."
    };
  }

  /* ── 아름다운학교운동본부 철학·보도헌장 (school1004.net 공개 자료 근거) ── */
  const PHILOSOPHY = {
    name: "아름다운학교운동본부 철학 · 보도헌장",
    slogan: "학교를 아름답게, 미래를 지속가능하게",
    mission: "좋은 학교를 찾아 응원하고, 그 경험을 더 넓게 나눕니다. 비판보다 발견을, 경쟁보다 확산을.",
    origin: "1990년대 말 '교실붕괴·학교붕괴'의 대안을 찾는 교육운동으로 시작해 2000년 5월 27개 교육단체 연합으로 창립했습니다. 2002년 비영리민간단체로 등록했고, 2022년 대한민국 ESG경영대상을 신설해 학교교육의 변화와 조직·지역사회의 지속가능한 변화를 함께 다룹니다.",
    steps: [
      { no: "01", name: "발견", text: "잘하고 있는 학교와 교사를 찾습니다." },
      { no: "02", name: "격려", text: "현장의 의미 있는 변화를 응원합니다." },
      { no: "03", name: "확산", text: "한 학교의 경험을 다른 학교와 나눕니다." }
    ],
    values: [
      { key: "발견", en: "DISCOVERY", line: "비판보다 발견을 — 어려운 여건 속에서도 좋은 교육을 만들어가는 학교와 교사의 변화를 찾아 기록합니다.",
        keys: { "학교":1, "학교교육":2, "교실":2, "수업":2, "수업혁신":3, "교육과정":3, "학생":1, "학생자치":3, "자치":2, "공간":1, "공간혁신":3, "학교공간":2, "작은학교":3, "농어촌":2, "도서벽지":3, "교육격차":3, "기초학력":3, "학력":2, "배움":2, "현장":1, "사례":1, "우수사례":2, "개선":1, "인성":2, "진로":2, "독서":1, "토론":1, "프로젝트":2, "탐구":2, "질문":1, "융합":1, "창의":1, "예술":1, "동아리":2, "방과후":2, "돌봄":2, "유아":2, "특수교육":2, "다문화":2, "장애":1, "소규모":2, "유학":2, "연수":1, "교원":1, "교사":2, "수업혁신":3, "평가":1, "기록":1, "성장":1, "회복":2, "관계회복":3, "학교문화":3, "책임규약":3, "민주":1, "어휘":1, "교과":1, "학습":1, "학습코칭":2, "공교육":2, "교육과정":3 } },
      { key: "격려", en: "ENCOURAGEMENT", line: "경쟁보다 확산을 — 교사의 열정과 학생의 참여, 공동체의 협력을 응원하고 우수사례가 다른 학교의 출발점이 되게 나눕니다.",
        keys: { "시상":3, "수상":3, "선정":2, "표창":3, "장관상":3, "교육감상":3, "대통령상":3, "국무총리상":3, "대상":2, "최우수":3, "우수":2, "장려":2, "공모":2, "공모전":2, "도전":1, "성과":2, "성과공유":3, "나눔":2, "확산":3, "사례공유":3, "우수사례":3, "격려":2, "축하":1, "발굴":2, "도약":1, "혁신":2, "협력":2, "연대":2, "봉사":1, "기부":1, "캠페인":1, "응원":1, "지원사업":1, "선도":2, "시범":1, "도입":1, "간담회":1, "성과공유회":3, "시상식":3 } },
      { key: "지속가능", en: "SUSTAINABILITY", line: "배운 오늘이 지속가능한 내일로 — ESG·SDGs·탄소중립·생태전환교육, 기후위기 대응을 학교 현장의 실천과 연결합니다.",
        keys: { "기후":3, "기후변화":3, "기후위기":4, "탄소":3, "탄소중립":4, "온실가스":3, "감축":2, "재생에너지":3, "태양광":3, "에너지":2, "전기요금":2, "자립":2, "생태":3, "생태전환":4, "생태계":3, "생물다양성":4, "환경":2, "환경교육":4, "환경안전":3, "친환경":3, "순환경제":4, "재활용":2, "자원순환":3, "폐기물":2, "플라스틱":2, "미세먼지":2, "대기":1, "수질":2, "물":1, "해양":2, "갯벌":2, "산림":2, "산불":2, "숲":1, "국립공원":2, "기상":2, "엘니뇨":3, "라니냐":3, "가뭄":2, "홍수":2, "이상기상":3, "재난":2, "esg":4, "sdgs":4, "지속가능":3, "지속가능발전":4, "지속가능경영":3, "사회적책임":3, "지배구조":2, "녹색":2, "그린":1, "넷제로":3, "climate":3, "carbon":3, "emission":3, "biodiversity":3, "ocean":2, "renewable":2, "environment":2, "water":2, "wildfire":3, "flood":2, "el niño":3, "el nino":3, "sustainability":3, "sustainable":3 } },
      { key: "미래역량", en: "FUTURE CAPABILITY", line: "현장의 경험을 AI 시대의 역량으로 — AI·디지털·에듀테크, 학습이력·디지털 배지가 배움과 수업을 바꾸는 실제와 윤리를 함께 봅니다.",
        keys: { "ai":4, "인공지능":4, "생성형":3, "챗봇":2, "에이전틱":3, "에듀테크":4, "디지털":2, "디지털교육":4, "디지털배지":4, "디지털 배지":4, "배지":2, "open badges":4, "학습이력":4, "학습이력관리":5, "세듀넷":5, "온라인교육":2, "온라인 과정":2, "자격":2, "자격증":2, "sw":2, "소프트웨어":2, "코딩":2, "컴퓨팅":2, "정보교육":3, "데이터":2, "로봇":2, "피지컬":2, "반도체":2, "해커톤":3, "플랫폼":1, "스마트":2, "인공지능기본법":4, "ai기본법":4, "모두의 ai":4, "모두아이":3, "프롬프트":2, "메타버스":2, "가상융합":2, "xr":2, "vr":1, "클라우드":1, "사이버보안":2, "개인정보":2, "딥페이크":3, "연구개발":1, "특허":1, "스타트업":1, "창업":1, "인공지능":4, "artificial intelligence":4, "digital":1, "edtech":4, "badge":2, "data":1, "robot":2 } },
      { key: "공동체", en: "COMMUNITY", line: "함께 만드는 학교 — 학생·교직원·학부모·지역사회가 함께 참여하고 존중·협력하는 학교공동체의 목소리를 담습니다.",
        keys: { "공동체":3, "학교공동체":4, "마을":2, "지역":2, "지역사회":3, "주민":2, "학부모":2, "학부모회":2, "지자체":2, "지방정부":2, "협력":2, "협약":2, "협의체":2, "거버넌스":2, "돌봄":2, "통합돌봄":3, "복지":2, "인권":2, "장애인":2, "다문화":2, "포용":2, "평화":3, "공존":3, "연대":2, "세대":1, "시민":1, "참여":2, "자원봉사":2, "봉사":1, "기부":1, "나눔":1, "교육청":2, "대학":1, "기관":1, "국제교류":2, "세계시민":3, "인성":1, "존중":2, "배려":2, "회복":1, "소통":2, "주민자치":2, "공청회":1, "패널":1, "위원회":1, "유네스코학교":3, "유니세프":2, "unicef":2, "oecd":1, "유네스코":1, "unesco":1, "코뮌":1, "community":2, "peace":2, "inclusion":2, "volunteer":1 } }
    ],
    charter: [
      { no: 1, title: "비판보다 발견", text: "문제가 있는 학교를 지적하기보다, 어려운 여건 속에서도 아이들을 위해 좋은 교육을 만들어가는 학교와 교사를 찾아 보도한다." },
      { no: 2, title: "경쟁보다 확산", text: "한 학교의 좋은 변화를 다른 학교가 이어갈 수 있도록 사실과 맥락을 충실히 전하고, 수상·순위 경쟁을 부추기지 않는다." },
      { no: 3, title: "배운 오늘이 지속가능한 내일로", text: "기후위기·탄소중립·ESG·SDGs·생태전환교육을 학교 현장의 실천과 연결해 보도한다." },
      { no: 4, title: "현장의 경험을 AI 시대의 역량으로", text: "AI·디지털·에듀테크, 학습이력·디지털 배지가 학생의 배움과 교사의 수업을 어떻게 바꾸는지 그 실제와 윤리를 함께 보도한다." },
      { no: 5, title: "함께 만드는 학교", text: "학생·교사·학부모·지역사회가 함께 참여하고 서로 존중하는 학교공동체의 목소리를 담는다." },
      { no: 6, title: "사실만, 출처와 함께", text: "확인된 공개 자료의 사실만 사용하고, 출처 기관·원문 링크·날짜를 밝히며, 확인되지 않은 내용은 '확인 필요'로 표시한다." },
      { no: 7, title: "AI 활용의 투명성", text: "AI는 수집·정리·번역·재구성을 돕는 도구이며, 최종 책임은 편집데스크와 발행인에게 있다. AI가 재구성한 기사임을 밝히고 새 사실을 지어내지 않는다." },
      { no: 8, title: "투명한 운영과 독립성", text: "후원·광고는 보도·심사·수상에 영향을 주지 않으며, 기사와 광고를 구분해 표시한다." }
    ],
    areas: {
      award: ["교육과정", "학교공동체", "시설환경", "생태·환경교육"],
      esg: ["보고서 보유 기관: 환경·사회·지배구조 공시", "보고서 미보유 기관: 추진동기·적합성·독창성·참여·지속가능성·변화와 기대효과"],
      ai: ["수업설계", "업무혁신", "콘텐츠 제작", "윤리·안전"],
      path: ["교육", "자격", "프로젝트", "활동"]
    }
  };
  const VALUE_SECTION = { "발견": "지역·현장학교", "격려": "아름다운학교대상", "지속가능": "ESG·지속가능", "미래역량": "AI·에듀테크", "공동체": "지역·현장학교" };
  /* 섹션 분류용 그룹 (면 배정) */
  const FIT_GROUPS = {
    "ESG·지속가능": { "기후":3, "기후변화":3, "기후위기":4, "탄소":3, "탄소중립":4, "온실가스":3, "재생에너지":3, "태양광":2, "산불":3, "산림":2, "생물다양성":3, "미세먼지":2, "폐기물":2, "해양":2, "생태":2, "환경":2, "esg":4, "지속가능":3, "지속가능경영":3, "사회적책임":3, "상생":2, "지배구조":2, "climate":3, "carbon":3, "emission":3, "biodiversity":3, "ocean":2, "renewable":2, "environment":2, "climate action":3, "water":2, "wildfire":3, "flood":2, "el niño":3, "el nino":3, "엘니뇨":3, "가뭄":2, "홍수":2, "순환경제":3, "생태관광":2, "지속가능발전":4, "sdgs":4 },
    "AI·에듀테크": { "ai":4, "인공지능":4, "에듀테크":4, "디지털교육":4, "디지털":2, "해커톤":3, "소프트웨어":2, "sw":2, "학습이력":4, "학습이력관리":5, "세듀넷":5, "디지털배지":4, "디지털 배지":4, "badge":2, "open badges":3, "온라인교육":2, "온라인 과정":2, "자격증":2, "챗gpt":2, "notebooklm":2, "artificial intelligence":4, "digital":1, "정보교육":3, "컴퓨팅":2, "로봇":2, "데이터":2, "피지컬":2, "에이전틱":3, "디지털 배지":4, "배지":2 },
    "정책·교육청": { "교육부":4, "교육청":4, "시도교육청":5, "교육감":3, "정책":3, "제도":2, "개정":2, "법안":2, "예산":2, "정부":2, "정책브리핑":3, "공고":2, "협약":2, "공시":2, "재정":3, "교부금":3, "수능":2, "입시":2, "학사":2, "교육계획":3, "교육":2, "발표":1, "추진":1, "policy":2, "ministry of education":3, "출범":1, "위원회":1, "공청회":2, "기본법":2, "국가교육위원회":4, "인구전략":2 },
    "지역·현장학교": { "학교":2, "학생":2, "교사":2, "교원":2, "학부모":2, "수업":2, "교육과정":3, "공간혁신":3, "마을":2, "지역":2, "현장":2, "작은학교":2, "도서벽지":2, "돌봄":1, "진로":2, "독서":1, "생태학교":2, "여름방학":1, "방과후":2, "동아리":2, "유니세프":3, "unicef":3, "아동":2, "어린이":2, "청소년":2, "school":2, "education":3, "student":2, "teacher":2, "learning":2, "refugee":1, "children":1, "초등":2, "중학":2, "고등":2, "학년":1 },
    "아름다운학교대상": { "아름다운학교":5, "아름다운학교대상":6, "esg경영대상":5, "시상식":3, "수상":2, "선정":2, "장관상":3, "교육감상":3 }
  };
  const FIT_THRESHOLD = 30;
  function countOcc(text, k) { let c = 0, i = 0; while ((i = text.indexOf(k, i)) !== -1) { c++; i += k.length; } return c; }
  /* 영문 키워드는 낱말 경계에서만 센다 — 'Strait' 안의 'ai', 'Swimming' 안의 'sw' 오탐 방지 */
  function countKw(text, k) {
    if (/^[a-z ]+$/.test(k)) {
      const re = new RegExp("(^|[^a-z])" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=[^a-z]|$)", "g");
      let c = 0; while (re.exec(text)) { c++; if (re.lastIndex === 0) break; }
      return c;
    }
    return countOcc(text, k);
  }
  /* 5대 핵심 가치별 점수(운동본부 철학 적합도) */
  function valueScore(title, desc) {
    const text = ((title || "") + " " + (desc || "")).toLowerCase();
    const tLow = (title || "").toLowerCase();
    const raw = {}, norm = {};
    for (const v of PHILOSOPHY.values) {
      let s = 0;
      for (const kw of Object.keys(v.keys)) {
        const k = kw.toLowerCase();
        const c = countKw(text, k);
        if (c) { const ct = countKw(tLow, k); const w = v.keys[kw]; s += w * Math.min(4, ct * 2 + (c - ct)); }
      }
      raw[v.key] = s;
    }
    const maxRaw = Math.max.apply(null, Object.keys(raw).map(k => raw[k]).concat([0]));
    let total = 0;
    for (const v of PHILOSOPHY.values) { norm[v.key] = maxRaw > 0 ? Math.round(100 * raw[v.key] / maxRaw) : 0; total += raw[v.key]; }
    return { raw: raw, norm: norm, total: total };
  }
  function fitScore(title, desc) {
    const text = ((title || "") + " " + (desc || ""));
    const low = text.toLowerCase(); const tLow = (title || "").toLowerCase();
    const cats = {};
    for (const cat of Object.keys(FIT_GROUPS)) {
      let raw = 0;
      for (const kw of Object.keys(FIT_GROUPS[cat])) {
        const k = kw.toLowerCase();
        const c = countKw(low, k);
        if (c) { const ct = countKw(tLow, k); raw += FIT_GROUPS[cat][kw] * (ct * 2 + (c - ct)); }
      }
      cats[cat] = raw;
    }
    const vs = valueScore(title, desc);
    const catTotal = Object.keys(cats).reduce((a, k) => a + cats[k], 0);
    const total = vs.total * 2 + catTotal;
    if (total <= 0) return { score: 0, section: null, cats: cats, values: vs.norm, rawValues: vs.raw, topValue: null, matches: [] };
    const score = Math.min(100, Math.round(100 * (1 - Math.exp(-total / 55))));
    let topValue = null, mx = 0;
    for (const v of PHILOSOPHY.values) if (vs.raw[v.key] > mx) { mx = vs.raw[v.key]; topValue = v.key; }
    const matches = PHILOSOPHY.values.filter(v => vs.raw[v.key] > 0 && vs.norm[v.key] >= 55)
      .sort((a, b) => vs.raw[b.key] - vs.raw[a.key]).map(v => v.key).slice(0, 3);
    if (!matches.length && topValue) matches.push(topValue);
    let best = "지역·현장학교";
    for (const k of Object.keys(cats)) if (cats[k] > cats[best]) best = k;
    if (cats[best] === 0 && topValue) best = VALUE_SECTION[topValue] || "지역·현장학교";
    return { score: score, section: best, cats: cats, values: vs.norm, rawValues: vs.raw, topValue: topValue, matches: matches };
  }
  const PERSPECTIVE = {
    "ESG·지속가능": "운동본부 철학 '지속가능(배운 오늘이 지속가능한 내일로)'의 관점에서 보면, 이번 소식은 학교의 기후위기 대응·탄소중립·생태전환교육과 ESG 실천에 참고할 사례다. 아름다운학교신문은 학교 현장에 주는 시사점을 짚고 후속 취재와 아름다운학교TV 영상으로 이어간다.",
    "AI·에듀테크": "운동본부 철학 '미래역량(현장의 경험을 AI 시대의 역량으로)'의 관점에서 보면, 이번 소식은 학교의 AI·디지털 교육과정과 학습이력·디지털 배지 운영에 참고할 자료다. 아름다운학교신문은 AI가 학생의 배움과 평가, 교사의 수업 설계를 어떻게 바꾸는지, 그 윤리와 함께 취재한다.",
    "정책·교육청": "이번 발표는 학교 현장의 교육과정과 예산·행정 운용에 직접 닿는 정책 소식이다. 아름다운학교신문은 운동본부 철학 '발견(비판보다 발견)'의 관점에서 후속 지침과 현장 적용 과정을 지켜보며, 아름다운학교대상 수상 학교의 실천 사례와 견주어 취재한다.",
    "지역·현장학교": "운동본부 철학 '발견(비판보다 발견)'과 '공동체(함께 만드는 학교)'의 관점에서 보면, 이번 소식은 국내외 학교와 지역사회의 교육 실천에 참고할 현장 사례다. 아름다운학교신문은 한 학교의 경험이 다른 학교의 출발점이 되도록 사례를 기록하고 나눈다.",
    "아름다운학교대상": "이번 소식은 아름다운학교대상·대한민국 ESG경영대상 수상 학교와 기관의 실천 사례와 이어지는 소식이다. 아름다운학교신문은 '경쟁보다 확산'의 원칙으로 학교 현장의 변화를 기록하고 다른 학교와 나누는 일을 계속해 나간다."
  };
  function perspectiveFor(section, matches) {
    const base = PERSPECTIVE[section] || PERSPECTIVE["지역·현장학교"];
    if (matches && matches.length) return "운동본부 5대 가치(" + matches.join("·") + ")로 이어지는 소식이다. " + base;
    return base;
  }
  function fallbackTitleKo(enTitle) {
    const kws = EN_GLOSSARY.filter(([ko, en]) => String(enTitle || "").toLowerCase().includes(en.toLowerCase())).map(([ko]) => ko).slice(0, 3);
    return kws.length ? kws.join("·") + " — 국제기구 보도" : "국제기구 보도: " + String(enTitle || "").slice(0, 50);
  }
  function composeGlobalBody(titleKo, descKo, perspective, sourceName, sourceUrl, dateIso, lang) {
    const parts = [];
    parts.push(descKo ? descKo : (sourceName + " 보도에 따르면, " + titleKo + "."));
    parts.push("아름다운학교신문 시각 — " + perspective);
    parts.push("원문 출처: " + sourceName + " (" + dateIso + ") · " + sourceUrl + " — 이 기사는 " + sourceName + " 공개 보도를 바탕으로 아름다운학교신문 AI 편집 데스크가 " + (lang === "en" ? "한국어로 번역·" : "") + "재구성한 것입니다.");
    return parts.join("\n\n");
  }
  function transformCandidate(raw, score, section, koTitle, koDesc, fits) {
    const lang = raw.lang || "en";
    const dateIso = raw.date || today();
    const titleKo = String(koTitle || "").trim() || raw.title;
    const descKo = String(koDesc || "").trim();
    const phi = fits || fitScore(titleKo, descKo || raw.desc || "");
    const perspective = perspectiveFor(section, phi.matches);
    const bodyKo = composeGlobalBody(titleKo, descKo, perspective, raw.source_name, raw.link, dateIso, lang);
    const pSents = splitSentences(perspective);
    const descSents = descKo ? splitSentences(descKo) : [];
    const l1 = descKo ? trim(descSents[0] || descKo, 96) : trim(raw.source_name + " 소식 — " + titleKo, 96);
    const l2 = pSents.length ? trim(pSents[0], 96) : trim(titleKo, 96);
    const l3 = pSents.length > 1 ? trim(pSents[1], 96) : trim(pSents[0] || titleKo, 96);
    const summary = [];
    for (const x of [l1, l2, l3]) if (x && !summary.includes(x)) summary.push(x);
    for (const s of splitSentences(bodyKo)) {
      if (summary.length >= 3) break;
      const t = trim(s, 96);
      if (!summary.includes(t) && !t.startsWith("원문 출처")) summary.push(t);
    }
    const mainBody = bodyKo.split("\n\n").filter(p => !p.startsWith("원문 출처")).join("\n\n");
    const highlights = highlightSpans(mainBody, 4);
    const tags = keywords(titleKo + " " + descKo, 5);
    const yt = buildYoutube(titleKo, summary, highlights, section, tags, "https://www.school1004.net/ai-newsroom/{발행번호}", "");
    const note = lang === "en" ? "영문 원문 → 한국어 번역·재구성 + 운동본부 5대 가치 관점 해설" : "국문 원문 → AI 재구성(번역 없음) + 운동본부 5대 가치 관점 해설";
    return {
      source_key: raw.source_key, source_name: raw.source_name, source_kind: raw.source_kind,
      original_title: raw.title, original_url: raw.link, original_lang: lang,
      published_at: dateIso, score: score, section: section, title_ko: titleKo, body_ko: bodyKo,
      summary: summary.slice(0, 3), highlights, perspective,
      phil_score: score, phil_values: phi.matches || [], phil_top: phi.topValue || "",
      phil_detail: phi.values || {},
      shortform: { video_title: yt.video_title, scenes: yt.scenes, description: yt.description, pinned_comment: yt.pinned_comment },
      translation_note: note, tags
    };
  }

  /* ── 지원금 정산 ── */
  function supportShare(amount) { return Math.round(Number(amount || 0) * 0.85); }

  /* ── NotebookLM 다중 제작 도우미 ── */
  const SECTION_VISUAL = {
    "아름다운학교대상": { bg: "#1f5d43", label: "AWARD" }, "ESG·지속가능": { bg: "#2f6b3a", label: "ESG" },
    "AI·에듀테크": { bg: "#274b7a", label: "AI·EDTECH" }, "지역·현장학교": { bg: "#8a5a2b", label: "SCHOOL" },
    "정책·교육청": { bg: "#6a4c93", label: "POLICY" }, "아름다운학교TV": { bg: "#b3261e", label: "TV" },
    "전체": { bg: "#171512", label: "NEWS" }
  };
  function sentencesOf(article) {
    const out = splitSentences(article.body || "");
    if (article.summary && article.summary.length) for (const s of article.summary) if (s && !out.includes(s)) out.push(s);
    return out;
  }
  function buildInfographic(article) {
    const body = article.body || "";
    const sents = sentencesOf(article);
    const nums = numSnippets(body, 10, true).filter(n => !/제\s*\d+\s*회/.test(n)).slice(0, 6);
    const stats = nums.map((n, i) => {
      const src = sents.find(s => s.includes(n)) || (article.summary && article.summary[i]) || "";
      return { no: i + 1, value: n, context: trim(src, 64) };
    });
    const dateSet = [];
    for (const m of matchAll(body + " " + (article.summary || []).join(" "), /\d{4}년\s*\d{1,2}월\s*\d{1,2}일(?:\s*(?:오전|오후)\s*\d{1,2}시)?/g)) {
      const d = m[0].replace(/\s+/g, " ").trim();
      if (!dateSet.includes(d)) dateSet.push(d);
    }
    for (const m of matchAll(body, /\d{1,2}월\s*\d{1,2}일/g)) { const d = m[0].trim(); if (!dateSet.includes(d) && dateSet.length < 4) dateSet.push(d); }
    const timeline = dateSet.filter(d => !dateSet.some(o => o !== d && o.includes(d)));
    const orgs = [];
    for (const m of matchAll(body, ORG_RE)) { const o = m[0].trim(); if (o.length >= 3 && !orgs.includes(o)) orgs.push(o); if (orgs.length >= 6) break; }
    const compare = stats.slice(0, 4).map(s => ({ name: s.value, weight: s.value.length }));
    return {
      headline: article.title,
      kicker: (SECTION_VISUAL[article.section] || SECTION_VISUAL["전체"]).label + " · " + article.section,
      lead: article.dek || (article.summary && article.summary[0]) || trim(body, 120),
      stats, timeline: timeline.map(d => ({ date: d, label: (sents.find(s => s.includes(d.replace(/\s+/g, " "))) || "").slice(0, 70) || article.title })),
      orgs, compare,
      footer: "출처: 아름다운학교신문(school1004.net) · 생성: NotebookLM 다중 제작 도우미",
      source_url: article.source_url || ""
    };
  }
  function buildCsvRows(article) {
    const rows = [["구분", "항목", "값", "근거(문장)"]];
    const sents = sentencesOf(article);
    (article.summary || []).forEach((s, i) => rows.push(["AI 3줄 요약", "요약 " + (i + 1), trim(s, 120), "기사 요약"]));
    (article.highlights || []).forEach((h, i) => rows.push(["형광펜 핵심", "하이라이트 " + (i + 1), h, "기사 본문 강조 구절"]));
    let n = 0;
    for (const sn of numSnippets(article.body || "", 14, false)) {
      if (/제\s*\d+\s*회/.test(sn)) continue;
      const src = sents.find(s => s.includes(sn)) || "";
      rows.push(["핵심 수치", "수치 " + (++n), sn, trim(src, 120)]); if (n >= 8) break;
    }
    const seen = new Set();
    let d = 0;
    for (const m of matchAll(article.body || "", /\d{4}년\s*\d{1,2}월\s*\d{1,2}일(?:\s*(?:오전|오후)\s*\d{1,2}시)?|\d{1,2}월\s*\d{1,2}일/g)) {
      const v = m[0].replace(/\s+/g, " ").trim(); if (seen.has(v)) continue; seen.add(v);
      rows.push(["일정·날짜", "날짜 " + (++d), v, trim(sents.find(s => s.includes(v)) || "", 120)]); if (d >= 5) break;
    }
    const orgs = [];
    for (const m of matchAll(article.body || "", ORG_RE)) { const o = m[0].trim(); if (o.length >= 3 && !orgs.includes(o)) orgs.push(o); }
    orgs.slice(0, 6).forEach((o, i) => rows.push(["기관·단체", "기관 " + (i + 1), o, article.section + " 기사 등장"]));
    rows.push(["출처", "기사 원문", article.source_url || "", article.source_name || "아름다운학교신문"]);
    return rows;
  }
  function toCsv(rows) {
    return "\uFEFF" + rows.map(r => r.map(c => '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
  }
  function buildPptOutline(article) {
    const sents = sentencesOf(article);
    const nums = numSnippets(article.body || "", 10, true).filter(n => !/제\s*\d+\s*회/.test(n)).slice(0, 6);
    const sum = article.summary || [];
    const slides = [];
    slides.push({ no: 1, layout: "표지", title: article.title, bullets: [(article.section || "") + " · " + (article.published_at || "") + " · 아름다운학교신문", (article.dek || "").slice(0, 90)], note: "표지 슬라이드 — 제목·면·날짜. 배경은 신문용지 크림, 표제는 세리프." });
    slides.push({ no: 2, layout: "오늘의 이슈", title: "왜 지금 이 기사인가", bullets: sum.slice(0, 3).map(s => trim(s, 100)), note: "3줄 요약을 그대로 불릿 3개로 배치." });
    slides.push({ no: 3, layout: "핵심 수치", title: "숫자로 보는 핵심", bullets: nums.slice(0, 5).map(n => n + " — " + trim((sents.find(s => s.includes(n)) || ""), 70)), note: "수치마다 큰 숫자(48pt) + 한 줄 설명. 차트는 인포그래픽 시트를 캡처해 삽입." });
    if (article.highlights && article.highlights.length)
      slides.push({ no: 4, layout: "핵심 팩트", title: "기억할 핵심 팩트", bullets: article.highlights.slice(0, 5), note: "형광펜 구절을 카드 1장당 1개씩, 노란 강조 박스." });
    const rest = sents.filter(s => !sum.some(x => s.includes(x.slice(0, 18)))).slice(0, 3);
    if (rest.length) slides.push({ no: slides.length + 1, layout: "현장·배경", title: "현장의 목소리 · 배경", bullets: rest.map(s => trim(s, 100)), note: "현장 사진(있으면)과 함께 인용 중심으로." });
    const orgs = [];
    for (const m of matchAll(article.body || "", ORG_RE)) { const o = m[0].trim(); if (o.length >= 3 && !orgs.includes(o)) orgs.push(o); }
    if (orgs.length) slides.push({ no: slides.length + 1, layout: "관계 기관", title: "함께 움직이는 기관", bullets: orgs.slice(0, 6), note: "기관 로고·역할을 한 줄씩 정리." });
    slides.push({ no: slides.length + 1, layout: "아름다운학교신문 시각", title: "우리에게 주는 의미", bullets: [trim(article.dek || (sum[0] || ""), 110), "후속 보도·아름다운학교TV 영상과 연계해 확산", "원문: " + (article.source_url || "school1004.net")], note: "기관 설명회·학교 강의 마무리용. QR 코드로 기사 원문 연결." });
    slides.push({ no: slides.length + 1, layout: "마무리", title: "함께 읽기", bullets: ["아름다운학교신문 " + (article.source_url || ""), "아름다운학교TV 유튜브 영상 연계", "디지털 배지(Open Badges 3.0) 활동 인증"], note: "질의응답 슬라이드. 발표자 노트에 기사 링크 첨부." });
    return slides.map((s, i) => Object.assign(s, { no: i + 1 }));
  }
  function buildComic(article) {
    const sents = sentencesOf(article);
    const sum = (article.summary && article.summary.length) ? article.summary : sents.slice(0, 4);
    const hl = article.highlights || [];
    const nCuts = Math.max(4, Math.min(8, 3 + sum.length + (sents.length > 4 ? 1 : 0)));
    const vis = SECTION_VISUAL[article.section] || SECTION_VISUAL["전체"];
    const title = article.title;
    const cuts = [];
    const push = (c) => { if (cuts.length < nCuts) cuts.push(Object.assign({ no: cuts.length + 1 }, c)); };
    push({
      role: "HOOK", scene: "신문 지면 1면 클로즈업 — 큼직한 표제와 형광펜 자국",
      narration: "오늘의 아름다운학교신문 — " + title,
      dialogue: hl[0] ? "“" + hl[0] + "”" : "“이 소식, 3컷으로 정리해 드립니다.”",
      prompt: "Newspaper front page close-up, bold Korean headline, yellow highlighter mark, editorial illustration, cream paper, " + vis.label + " color accent"
    });
    for (let i = 0; i < sum.length && cuts.length < nCuts - 2; i++) {
      push({
        role: "SCENE " + (i + 1), scene: (i % 2 === 0 ? "학교 교실·회의실 전경" : "현장 인물 미디엄샷") + " — " + article.section + " 현장",
        narration: trim(sum[i], 90), dialogue: "“" + trim(sum[i], 34) + "”",
        prompt: "Warm editorial webtoon panel, Korean " + article.section + " setting, expressive characters, clean line art, " + vis.label + " tone"
      });
    }
    if (sents.length) push({
      role: "DETAIL", scene: "핵심 수치가 적힌 칠판·스크린을 가리키는 기자",
      narration: trim(sents[(sents.length - 1)] || sents[0], 90), dialogue: hl[1] ? "“" + hl[1] + "”" : "“여기서 중요한 숫자를 보세요.”",
      prompt: "Presenter pointing at a big infographic board with Korean numbers, webtoon style, bright highlight, readable composition"
    });
    push({
      role: "OUTRO", scene: "아름다운학교신문 마스코트·로고와 QR 코드가 있는 엔딩 컷",
      narration: "자세한 내용은 아름다운학교신문 기사 원문에서 확인하세요.",
      dialogue: "“기사 원문 → " + (article.source_url || "school1004.net") + "”",
      prompt: "Ending webtoon panel, newspaper mascot waving, QR code, '아름다운학교신문' logo area, cream & " + vis.label + " palette"
    });
    return { title: "「" + title + "」 " + cuts.length + "컷 만화 콘티", cuts };
  }

  /* ── Google AI Studio(Gemini) 프롬프트 빌더 ── */
  function buildAiStudioPrompt(memo, level) {
    const L = LEVEL_INFO[Math.max(1, Math.min(4, parseInt(level, 10) || 1))];
    return [
      "너는 아름다운학교신문·아름다운학교TV의 4단계 AI 뉴스룸 편집 에이전트다.",
      "직무 단계: " + L.name + " — " + L.focus,
      "",
      "[절대 원칙 — 아름다운학교운동본부 철학·보도헌장]",
      "- 입력한 현장 메모·보도자료에 적힌 사실만 사용한다. 없는 수치·기관명·인용문을 지어내지 않는다(환각 0%).",
      "- 사실이 불확실하면 [확인 필요]로 표시한다.",
      "- 한국어 본문은 신문 지면체(간결·객관)로 쓰고, 문단은 3~4개로 나눈다.",
      "- 출처 기관·원문 링크·날짜를 밝히고, AI가 재구성한 기사임을 명시한다.",
      "",
      "[아름다운학교운동본부 5대 핵심 가치 — 기사 관점·해설에 반영]",
      "- 발견: 비판보다 발견을. 어려운 여건 속에서도 좋은 교육을 만들어가는 학교와 교사의 변화를 찾아 기록한다.",
      "- 격려: 경쟁보다 확산을. 교사의 열정·학생의 참여·공동체의 협력을 응원하고 우수사례를 나눈다.",
      "- 지속가능: 배운 오늘이 지속가능한 내일로. 기후위기·탄소중립·ESG·SDGs·생태전환교육을 학교 실천과 연결한다.",
      "- 미래역량: 현장의 경험을 AI 시대의 역량으로. AI·디지털·학습이력·디지털 배지의 실제와 윤리를 함께 본다.",
      "- 공동체: 함께 만드는 학교. 학생·교사·학부모·지역사회의 참여와 존중을 담는다.",
      "",
      "[입력 메모]",
      memo || "(현장 메모를 입력하세요)",
      "",
      "[출력 형식 — 아래 JSON 객체 하나만 반환]",
      "{",
      '  "titles": ["사실 중심 제목", "핵심 수치 제목", "각도·인용 제목"],',
      '  "body": "정제된 기사 본문(문단은 \\n\\n으로 구분)",',
      '  "summary": ["3줄 요약 1", "3줄 요약 2", "3줄 요약 3"],',
      '  "highlights": ["본문에 그대로 등장하는 핵심 수치·기관명 구절 최대 4개"],',
      '  "youtube_script": [{"t":"0–5초","text":"훅"},{"t":"5–20초","text":"..."},{"t":"20–40초","text":"..."},{"t":"40–52초","text":"..."},{"t":"52–60초","text":"CTA"}],',
      '  "youtube_description": "설명란 — 첫 줄에 기사 원문 링크 자리표시자 {{ARTICLE_URL}} 포함, #아름다운학교신문 #아름다운학교TV 해시태그",',
      '  "english_summary": "영문 요약 3~4문장",',
      '  "tags": ["태그 5~6개"]',
      "}"
    ].join("\n");
  }

  const API = {
    sha1, tokenize, tokenizeQuery, bm25Rank, splitSentences, answerFromArticles,
    generateDraft, highlightSpans, summarize, keywords, guessSection, numSnippets, trim,
    buildYoutube, buildBadges, ob3, fitScore, valueScore, transformCandidate, composeGlobalBody, fallbackTitleKo, perspectiveFor,
    supportShare, buildInfographic, buildCsvRows, toCsv, buildPptOutline, buildComic, buildAiStudioPrompt,
    PERSPECTIVE, FIT_THRESHOLD, FIT_GROUPS, PHILOSOPHY, VALUE_SECTION, EN_GLOSSARY, LEVEL_INFO, sentenceSplit: splitSentences,
    today, nowIso, slugify, SECTION_VISUAL
  };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  else root.BnewsEngine = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
