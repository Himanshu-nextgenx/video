#!/bin/bash
set -e
ff=${FFMPEG:-$(command -v ffmpeg || ls /tmp/winterff/imageio_ffmpeg/binaries/ffmpeg-linux*)}
python3 scripts/encode.py 0 11
python3 scripts/encode.py join
"$ff" -v error -y -i out/WinterDocumentary-animatic.mp4 -t 60 -c:v copy -c:a aac -b:a 192k -movflags +faststart out/opening.mp4
"$ff" -v error -y -ss 660 -i out/WinterDocumentary-animatic.mp4 -t 60 -c:v copy -c:a aac -b:a 192k -movflags +faststart out/closing.mp4
python3 scripts/revised.py > out/revised-frames.log
python3 scripts/verify.py > out/verification.log
"$ff" -hide_banner -i out/WinterDocumentary-animatic.mp4 -vf scale=160:90,blackdetect=d=0.032:pix_th=.04 -af ebur128=peak=true -f null - >out/decode.log 2>&1
