# 1블럭 지상층 세팅 현황 (Cloudflare Workers + D1)

로그인 없이 링크로 들어온 사람이 날짜를 고르면 바로 저장되고, 다른 사람 화면에는 5초 안에 반영됩니다.

## 구성
```
block1-setting/
├─ public/index.html   화면 (표, 달력, 복사 버튼)
├─ src/worker.js       저장/조회 API
├─ schema.sql          D1 테이블 (현재 값 + 수정 이력)
└─ wrangler.toml       Cloudflare 설정
```

## 배포 순서 (한 번만 하면 됩니다)

1. **Cloudflare 계정**: dash.cloudflare.com 에서 kksyor@gmail.com 으로 가입하거나 로그인합니다.
2. **도구 설치** (Node.js 필요):
   ```
   npm install -g wrangler
   wrangler login
   ```
3. **프로젝트 폴더로 이동** 후 D1 데이터베이스를 만듭니다:
   ```
   wrangler d1 create block1-setting
   ```
   출력된 `database_id` 값을 `wrangler.toml` 의 `REPLACE_WITH_D1_DATABASE_ID` 자리에 붙여넣습니다.
4. **테이블 생성**:
   ```
   wrangler d1 execute block1-setting --remote --file=schema.sql
   ```
5. **배포**:
   ```
   wrangler deploy
   ```
   끝나면 `https://block1-setting.<내-서브도메인>.workers.dev` 주소가 나옵니다. 이 링크를 공유하면 됩니다.

## GitHub 연결 (선택)
- GitHub에 새 저장소를 만들고 이 폴더를 push 합니다.
- Cloudflare 대시보드 → Workers & Pages → block1-setting → Settings → Builds 에서 GitHub 저장소를 연결하면, push할 때마다 자동 배포됩니다.

## 운영 메모
- **수정 이력**: `history` 테이블에 모든 저장 기록이 남습니다. 잘못 고쳤을 때 확인할 수 있습니다.
- **요청 제한**: 대시보드에서 Security → WAF → Rate limiting rules 로 `/api/cells/*` 에 PUT 요청 횟수 제한을 걸 수 있습니다. 악의적인 대량 입력을 막으려면 권장합니다.
- **이름**: 화면 상단의 이름 칸은 기록용입니다. 입력하지 않으면 "익명"으로 저장됩니다. 로그인 기능은 없으므로 본인 확인은 되지 않습니다.
- **날짜 형식 검사**: 서버가 `YYYY-MM-DD` 형식과 실제 존재하는 날짜인지 확인합니다.
