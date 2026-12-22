#!/bin/bash
set -eo pipefail
ff=${FFMPEG:-$(command -v ffmpeg || ls /tmp/winterff/imageio_ffmpeg/binaries/ffmpeg-linux*)}
python3 scripts/integrate.py 3 7
python3 scripts/encode.py 3 7
"$ff" -y -v error -f concat -safe 0 -i out/edl -i out/mix.m4a -c copy -movflags +faststart out/rejoined.mp4
mv out/rejoined.mp4 out/WinterDocumentary-animatic.mp4
python3 scripts/board.py
python3 scripts/gallery.py out/sequences 1 12
python3 scripts/sheet.py out/sequences 5 352
python3 scripts/verify.py >out/verification.log
"$ff" -hide_banner -i out/WinterDocumentary-animatic.mp4 -vf scale=160:90,blackdetect=d=0.032:pix_th=.04 -af ebur128=peak=true -f null - >out/decode.log 2>&1
tail -15 out/decode.log
