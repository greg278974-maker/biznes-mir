# все проверки: sh runall.sh <папка-логов>
node build-test.js >/dev/null 2>&1
node build-nonet.js >/dev/null 2>&1
mkdir -p "$1"
for f in jump variants tapetest ribbontest limittest quittest rottest feedtest sharetest sestest net2; do
  timeout 900 node $f.js > "$1/$f.log" 2>&1
  echo "$f exit=$? fail=$(grep -cE '^(СБОЙ|ТЕСТ УПАЛ|НЕ ПРОЙДЕНО)' "$1/$f.log") ok=$(grep -c '^ОК' "$1/$f.log")"
done
for f in landtest teletest; do
  FIELD=1 timeout 900 node $f.js > "$1/$f.log" 2>&1
  echo "$f exit=$? fail=$(grep -cE '^(СБОЙ|ТЕСТ УПАЛ|НЕ ПРОЙДЕНО)' "$1/$f.log") ok=$(grep -c '^ОК' "$1/$f.log")"
done
