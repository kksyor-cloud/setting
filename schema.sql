-- 칸별 현재 값 (key 예: "0-1-2" = 행-동-열 인덱스)
CREATE TABLE IF NOT EXISTS cells (
  key TEXT PRIMARY KEY,
  v   TEXT NOT NULL,      -- "YYYY-MM-DD" 또는 "" (지운 상태)
  by  TEXT,               -- 입력한 사람 이름 (없으면 "익명")
  at  TEXT NOT NULL       -- 저장 시각 (ISO)
);

-- 수정 이력 (잘못 고쳤을 때 되돌리기 위해 남김)
CREATE TABLE IF NOT EXISTS history (
  id  INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL,
  v   TEXT NOT NULL,
  by  TEXT,
  at  TEXT NOT NULL
);
