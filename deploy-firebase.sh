#!/bin/sh
# Builds a static copy of the site and uploads it to Firebase Hosting (free plan).
# Usage: ./deploy-firebase.sh            (uses the project in .firebaserc)
set -e
cd "$(dirname "$0")"
rm -rf out
node scripts/build-static.mjs
npx --yes firebase-tools deploy --only hosting
