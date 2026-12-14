#!/bin/bash
# Rerun of the non-known failures, one pass, workers=1.
export NODE_OPTIONS="--dns-result-order=ipv4first --no-network-family-autoselection"
O=docs/regression-staging-2026-12-02
for g in core reports sms; do while read -r proj locs; do [ -z "$proj" ] && continue
  echo "=== $g/$proj start $(date -u +%H:%M:%S)" >> $O/rerun-progress.txt
  PLAYWRIGHT_JSON_OUTPUT_NAME=$O/rerun-$g-$proj.json npx playwright test --project=$proj $locs --no-deps --workers=1 --retries=0 --reporter=json,line > $O/rerun-$g-$proj.log 2>&1
  echo "=== $g/$proj done $(date -u +%H:%M:%S): $(tail -6 $O/rerun-$g-$proj.log | grep -E 'passed|failed|flaky|skipped' | tr '\n' ' ')" >> $O/rerun-progress.txt
done < <(cat $O/rerun-$g.txt; echo); done
echo "ALL DONE $(date -u +%H:%M:%S)" >> $O/rerun-progress.txt
