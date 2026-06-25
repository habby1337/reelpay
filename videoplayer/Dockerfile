FROM nginx:apline

COPY nginx.conf /etc/nginx/nginx.conf

COPY ./hls-output /usr/share/nginx/html/hls

EXPOSE 80 

CMD ["nginx", "-g", "daemon off;"]