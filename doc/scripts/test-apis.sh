#!/usr/bin/env bash
# 客户端 OpenAPI 接口验证 — 对齐 http://localhost:8080/v3/api-docs
# 用法: bash doc/scripts/test-apis.sh [BASE_URL]

set -euo pipefail

BASE="${1:-http://127.0.0.1:8080/api}"
BASE="${BASE%/}"

pass=0
fail=0

check() {
    local name="$1"
    local code
    code=$(echo "$2" | python3 -c "import sys,json; print(json.load(sys.stdin).get('code', -1))" 2>/dev/null || echo "-1")
    if [ "$code" = "0" ]; then
        echo "✅ $name"
        pass=$((pass + 1))
    else
        echo "❌ $name  code=$code"
        echo "   $2"
        fail=$((fail + 1))
    fi
}

echo "=== 客户端 API 验证 BASE=$BASE ==="
echo "文档: http://localhost:8080/swagger-ui.html"

LOGIN=$(curl -s -X POST "$BASE/user/login" -H 'Content-Type: application/json' -d '{"code":"mock"}')
check "POST /user/login" "$LOGIN"

TOKEN=$(echo "$LOGIN" | python3 -c "import sys,json; print(json.load(sys.stdin)['data']['token'])")
AUTH="Authorization: Bearer $TOKEN"

check "GET /user/info" "$(curl -s "$BASE/user/info" -H "$AUTH")"
check "POST /user/update" "$(curl -s -X POST "$BASE/user/update" -H "$AUTH" -H 'Content-Type: application/json' -d '{"nickname":"SDK验证"}')"
check "GET /wallet/info" "$(curl -s "$BASE/wallet/info" -H "$AUTH")"
check "GET /wallet/record" "$(curl -s "$BASE/wallet/record?page=1&pageSize=5" -H "$AUTH")"
check "GET /config/get" "$(curl -s "$BASE/config/get?key=reward.video.gold" -H "$AUTH")"
check "GET /config/list" "$(curl -s "$BASE/config/list" -H "$AUTH")"
check "GET /game/list" "$(curl -s "$BASE/game/list" -H "$AUTH")"
check "POST /game/save" "$(curl -s -X POST "$BASE/game/save" -H "$AUTH" -H 'Content-Type: application/json' -d '{"gameCode":"merge","saveData":{"level":1}}')"
check "POST /rank/submit" "$(curl -s -X POST "$BASE/rank/submit" -H "$AUTH" -H 'Content-Type: application/json' -d '{"gameCode":"merge","score":8888}')"
check "GET /rank/top100" "$(curl -s "$BASE/rank/top100?gameCode=merge" -H "$AUTH")"
check "GET /rank/myRank" "$(curl -s "$BASE/rank/myRank?gameCode=merge" -H "$AUTH")"
check "GET /ad/info" "$(curl -s "$BASE/ad/info?adType=reward_video" -H "$AUTH")"
check "POST /ad/reward" "$(curl -s -X POST "$BASE/ad/reward" -H "$AUTH" -H 'Content-Type: application/json' -d '{"adType":"reward_video"}')"
check "GET /activity/list" "$(curl -s "$BASE/activity/list" -H "$AUTH")"
check "GET /activity/sign/info" "$(curl -s "$BASE/activity/sign/info" -H "$AUTH")"

echo ""
echo "=== 结果: $pass 通过, $fail 失败 ==="
[ "$fail" -eq 0 ]
