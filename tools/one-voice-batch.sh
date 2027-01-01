#!/bin/bash
# Records the next readings for up to $1 minutes, then commits and pushes the new audio.
set -e
cd /home/claude/school-of-the-prophets
MIN=${1:-40}
node tools/one-voice.js --minutes "$MIN" 2>&1 | tail -4
rm -f audio/ot/*.wav audio/ot/*.list audio/ot/*.tmp.mp3
git add audio/ot
if ! git diff --cached --quiet; then
  N=$(node -e "console.log(Object.keys(require('./audio/ot/index.json').readings).length)")
  git -c user.name="Claude" -c user.email="claude@theschooloftheprophets.org" commit -q -m "One Voice: $N of 512 readings recorded"
  git -c push.negotiate=true push -q origin HEAD:main
  echo "pushed: $N readings"
fi
