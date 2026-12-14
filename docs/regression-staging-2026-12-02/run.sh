#!/bin/bash
# Full staging regression, 2 Dec 2026. Rehire excluded (standing rule). Groups run one after another.
export NODE_OPTIONS="--dns-result-order=ipv4first --no-network-family-autoselection"
O=docs/regression-staging-2026-12-02
run() { name=$1; shift; echo "=== $name start $(date -u +%H:%M:%S)" >> $O/progress.txt
  PLAYWRIGHT_JSON_OUTPUT_NAME=$O/$name.json npx playwright test "$@" --grep-invert @adds-data --reporter=json,line > $O/$name.log 2>&1
  echo "=== $name done $(date -u +%H:%M:%S): $(tail -6 $O/$name.log | grep -E 'passed|failed|flaky|skipped' | tr '\n' ' ')" >> $O/progress.txt; }
run core --project=api --project=ui --no-deps
run chat --project=api-chat --project=ui-chat --no-deps --workers=1
run announcements --project=api-announcements --project=ui-announcements --no-deps --workers=1
run reports --project=api-reports --project=ui-reports --no-deps --workers=1
run sms --project=ui-sms --no-deps --workers=1
echo "ALL DONE $(date -u +%H:%M:%S)" >> $O/progress.txt
