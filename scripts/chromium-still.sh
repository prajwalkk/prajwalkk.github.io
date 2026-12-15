#!/bin/sh
# Chromium that asks pages for reduced motion, so the detector reads each page at rest and not mid fade-in.
# check-rendered.mjs points IMPECCABLE_BROWSER at this; REAL_CHROMIUM says which Chromium to run.
exec "${REAL_CHROMIUM:?REAL_CHROMIUM is not set}" --force-prefers-reduced-motion "$@"
