const { DATA, E, send, body } = require("./_lib.js");
module.exports = function (req, res) {
  const data = body(req);
  const query = String(data.query || "").trim();
  if (!query) return send(res, 400, { ok: false, error: "query가 필요합니다." });
  const result = E.answerFromArticles(DATA.articles, query);
  send(res, 200, Object.assign({ ok: true, query, scope: "아름다운학교신문 자사 기사 원문(내장 아카이브)", article_count: DATA.articles.length }, result));
};
