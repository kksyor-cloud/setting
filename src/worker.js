// 1블럭 지상층 세팅 현황 - API Worker
// GET  /api/cells          : 저장된 모든 칸 값
// PUT  /api/cells/:key     : 칸 하나 저장 (body: {"v": "YYYY-MM-DD" | "", "by": "이름"})
// 그 밖의 요청은 public/ 의 정적 파일(index.html)을 돌려줍니다.

const KEY_RE = /^[0-7]-[0-2]-[0-3]$/;   // 행 0~7, 동 0~2, 열 0~3
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function validDate(s) {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === s;
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (!url.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    // 전체 조회
    if (request.method === "GET" && url.pathname === "/api/cells") {
      const { results } = await env.DB.prepare(
        "SELECT key, v, by, at FROM cells"
      ).all();
      const cells = {};
      for (const r of results) cells[r.key] = { v: r.v, by: r.by, at: r.at };
      return json({ cells });
    }

    // 칸 하나 저장
    const m = url.pathname.match(/^\/api\/cells\/([^/]+)$/);
    if (request.method === "PUT" && m) {
      const key = decodeURIComponent(m[1]);
      if (!KEY_RE.test(key)) return json({ error: "잘못된 칸 위치" }, 400);

      const text = await request.text();
      if (text.length > 1000) return json({ error: "요청이 너무 큽니다" }, 413);

      let body;
      try {
        body = JSON.parse(text);
      } catch {
        return json({ error: "JSON 형식이 아닙니다" }, 400);
      }

      const v = typeof body.v === "string" ? body.v : null;
      if (v === null || (v !== "" && !validDate(v))) {
        return json({ error: "날짜 형식이 올바르지 않습니다" }, 400);
      }

      const by =
        (typeof body.by === "string" ? body.by.trim().slice(0, 20) : "") || "익명";
      const at = new Date().toISOString();

      await env.DB.batch([
        env.DB.prepare(
          `INSERT INTO cells (key, v, by, at) VALUES (?, ?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET v = excluded.v, by = excluded.by, at = excluded.at`
        ).bind(key, v, by, at),
        env.DB.prepare(
          "INSERT INTO history (key, v, by, at) VALUES (?, ?, ?, ?)"
        ).bind(key, v, by, at),
      ]);

      return json({ cell: { v, by, at } });
    }

    return json({ error: "없는 주소입니다" }, 404);
  },
};
