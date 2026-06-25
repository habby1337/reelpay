
FROM jrottenberg/ffmpeg:8-ubuntu-edge

WORKDIR /work

COPY convert.sh /work/convert.sh

RUN chmod +x /work/convert.sh

CMD ["/work/convert.sh"]