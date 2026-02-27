FROM python:3.11-slim

# ── Reproducible, lean image ──────────────────────────────────────────────────
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Create a non-root user for security
RUN groupadd -r appuser && useradd -r -g appuser appuser

# ── System dependencies ───────────────────────────────────────────────────────
# libmagic1  →  required by python-magic (file-type validation for resume uploads)
RUN apt-get update \
    && apt-get install -y --no-install-recommends libmagic1 \
    && rm -rf /var/lib/apt/lists/*

# ── Python dependencies (cached layer) ───────────────────────────────────────
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ── Application source ────────────────────────────────────────────────────────
COPY app ./app
COPY alembic ./alembic
COPY alembic.ini .
COPY entrypoint.sh .

# ── Filesystem setup ──────────────────────────────────────────────────────────
RUN mkdir -p /app/uploads \
    && chmod +x /app/entrypoint.sh \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 8000

# entrypoint.sh: waits for DB → runs migrations → creates admin → execs CMD
ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
