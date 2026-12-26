# Serviço de conversão para Markdown (MarkItDown) das Utilidades.
FROM python:3.15-slim

WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

RUN useradd --system --no-create-home app
USER app

ENV PORT=8000
EXPOSE 8000
# `create_app()` como fábrica: o serviço só sobe com MARKITDOWN_SIGNING_SECRET.
# Hypercorn atende HTTP/1.1 e HTTP/2 sem TLS (h2c) na mesma porta.
CMD ["sh", "-c", "hypercorn \"app.main:create_app()\" --bind 0.0.0.0:${PORT}"]
