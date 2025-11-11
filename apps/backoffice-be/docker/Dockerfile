FROM alpine:3.12

EXPOSE 8080

COPY backoffice /app/
RUN mkdir -p /app/res
RUN mkdir -p /app/assets
RUN mkdir -p /app/res/web

COPY apps/backoffice-be/docker/res /app/res/
COPY apps/backoffice-be/docker/assets /app/assets/
COPY build/backoffice-fe /app/web

WORKDIR /app/

ENTRYPOINT ["/app/backoffice"]
