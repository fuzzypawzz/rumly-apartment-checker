#!/bin/zsh
cd /Users/jmaag/projects/rumly-apartment-checker || exit 1

if [ ! -f config.json ]; then
  cp config.example.json config.json
  echo "Created config.json from config.example.json."
  echo "Review config.json if the default ready text or result pattern does not match Rumly."
  echo
fi

npm run count
status=$?

echo
if [ "$status" -ne 0 ]; then
  echo "Rumly check failed with exit code $status."
fi

echo "Press any key to close this window."
read -k 1
exit "$status"
