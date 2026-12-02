import asyncio
import os
import sqlite3
import time

import pytest
from fastapi.testclient import TestClient

import app.main as main_module
from app.main import app

TOKEN = "test-backup-token-0123456789"


@pytest.fixture
def backup_env(reset_data_store, tmp_path, monkeypatch):
    backup_dir = tmp_path / "missing" / "backups"
    monkeypatch.setattr(main_module, "BACKUP_DIR", str(backup_dir))
    monkeypatch.setenv("BACKUP_API_TOKEN", TOKEN)
    return backup_dir


@pytest.fixture
def client(backup_env) -> TestClient:
    return TestClient(app)


def _auth(token: str = TOKEN) -> dict:
    return {"Authorization": f"Bearer {token}"}


class TestBackupAuthentication:
    def test_missing_header_returns_401(self, client):
        response = client.get("/api/backup")

        assert response.status_code == 401
        assert response.headers["WWW-Authenticate"] == "Bearer"
        assert response.headers["content-type"].startswith("application/json")

    def test_non_bearer_scheme_returns_401(self, client):
        response = client.get("/api/backup", headers={"Authorization": f"Basic {TOKEN}"})

        assert response.status_code == 401

    def test_empty_bearer_returns_401(self, client):
        response = client.get("/api/backup", headers={"Authorization": "Bearer "})

        assert response.status_code == 401

    def test_wrong_token_returns_403(self, client):
        response = client.get("/api/backup", headers=_auth("wrong-token"))

        assert response.status_code == 403
        assert response.json()["detail"] == "Invalid backup token"

    def test_token_prefix_is_rejected(self, client):
        response = client.get("/api/backup", headers=_auth(TOKEN[:-1]))

        assert response.status_code == 403

    def test_unconfigured_token_disables_endpoint(self, client, monkeypatch):
        monkeypatch.delenv("BACKUP_API_TOKEN", raising=False)

        no_auth = client.get("/api/backup")
        with_auth = client.get("/api/backup", headers=_auth())

        assert no_auth.status_code == 503
        assert with_auth.status_code == 503
        assert with_auth.json()["detail"] == "Backup endpoint is disabled"

    def test_empty_token_disables_endpoint(self, client, monkeypatch):
        monkeypatch.setenv("BACKUP_API_TOKEN", "")

        response = client.get("/api/backup", headers={"Authorization": "Bearer "})

        assert response.status_code == 503

    def test_auth_checked_before_db_existence(self, client, monkeypatch):
        monkeypatch.setattr(main_module, "DB_PATH", "/nonexistent/path/missing.db")

        response = client.get("/api/backup")

        assert response.status_code == 401

    def test_token_not_logged(self, client, caplog):
        with caplog.at_level("DEBUG"):
            client.get("/api/backup", headers=_auth("wrong-token"))
            client.get("/api/backup", headers=_auth())

        assert TOKEN not in caplog.text
        assert "wrong-token" not in caplog.text


class TestBackupSnapshot:
    def test_valid_token_returns_sqlite_snapshot(self, client, backup_env):
        response = client.get("/api/backup", headers=_auth())

        assert response.status_code == 200
        assert response.headers["content-type"] == "application/x-sqlite3"
        assert response.content.startswith(b"SQLite format 3\x00")
        assert "switchbot_backup_" in response.headers["content-disposition"]

    def test_creates_missing_backup_dir(self, client, backup_env):
        assert not backup_env.exists()

        response = client.get("/api/backup", headers=_auth())

        assert response.status_code == 200
        assert backup_env.is_dir()

    def test_snapshot_removed_after_response(self, client, backup_env):
        response = client.get("/api/backup", headers=_auth())

        assert response.status_code == 200
        assert list(backup_env.iterdir()) == []

    def test_snapshot_contains_tables(self, client, tmp_path):
        response = client.get("/api/backup", headers=_auth())
        out = tmp_path / "downloaded.db"
        out.write_bytes(response.content)

        with sqlite3.connect(out) as conn:
            tables = {row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}

        assert {"devices", "readings", "latency_logs"} <= tables

    def test_filenames_are_unique(self, client):
        first = client.get("/api/backup", headers=_auth())
        second = client.get("/api/backup", headers=_auth())

        assert first.headers["content-disposition"] != second.headers["content-disposition"]

    def test_stale_snapshots_are_cleaned_up(self, client, backup_env):
        backup_env.mkdir(parents=True)
        prefix = main_module.SNAPSHOT_PREFIX
        stale = backup_env / f"{prefix}deadbeef.db"
        fresh = backup_env / f"{prefix}cafebabe.db"
        downloaded = backup_env / "switchbot_backup_20000101_000000_deadbeef.db"
        old = time.time() - main_module.BACKUP_STALE_SECONDS - 60
        for path in (stale, fresh, downloaded):
            path.write_bytes(b"x")
        os.utime(stale, (old, old))
        os.utime(downloaded, (old, old))

        response = client.get("/api/backup", headers=_auth())

        assert response.status_code == 200
        assert not stale.exists()
        assert fresh.exists()
        assert downloaded.exists()

    async def test_concurrent_snapshots_are_serialized(self, backup_env, monkeypatch):
        active = 0
        max_active = 0
        original_connect = main_module.aiosqlite.connect

        class TrackingBackup:
            def __init__(self, conn):
                self._conn = conn

            async def __aenter__(self):
                self._inner = await self._conn.__aenter__()
                return self

            async def __aexit__(self, *exc):
                return await self._conn.__aexit__(*exc)

            async def backup(self, dst):
                nonlocal active, max_active
                active += 1
                max_active = max(max_active, active)
                await asyncio.sleep(0.05)
                await self._inner.backup(dst._inner)
                active -= 1

        monkeypatch.setattr(
            main_module.aiosqlite, "connect", lambda path: TrackingBackup(original_connect(path))
        )

        class FakeRequest:
            headers = _auth()

        responses = await asyncio.gather(
            *(main_module.backup_database(FakeRequest()) for _ in range(3))
        )

        assert max_active == 1
        paths = {r.path for r in responses}
        assert len(paths) == 3
        for path in paths:
            os.remove(path)
