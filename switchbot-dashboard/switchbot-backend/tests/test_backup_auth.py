import asyncio
import os
import sqlite3

import aiosqlite
import pytest
from fastapi.testclient import TestClient

import app.main as main_module
from app.main import app

ADMIN_TOKEN = "test-admin-token"


@pytest.fixture
def backup_client(reset_data_store, tmp_path, monkeypatch):
    backup_dir = tmp_path / "backups"
    monkeypatch.setattr(main_module, "BACKUP_DIR", str(backup_dir))
    monkeypatch.setenv("ADMIN_API_TOKEN", ADMIN_TOKEN)
    return TestClient(app), backup_dir


class TestBackupAuth:
    def test_returns_503_when_admin_token_not_configured(self, backup_client, monkeypatch):
        client, _ = backup_client
        monkeypatch.delenv("ADMIN_API_TOKEN", raising=False)

        response = client.get("/api/backup", headers={"Authorization": f"Bearer {ADMIN_TOKEN}"})

        assert response.status_code == 503
        assert response.json()["detail"] == "Admin API is disabled"

    def test_returns_401_without_authorization_header(self, backup_client):
        client, backup_dir = backup_client

        response = client.get("/api/backup")

        assert response.status_code == 401
        assert response.json()["detail"] == "Unauthorized"
        assert not backup_dir.exists()

    @pytest.mark.parametrize(
        "header",
        ["Bearer wrong-token", f"Basic {ADMIN_TOKEN}", ADMIN_TOKEN, "Bearer ", f"Bearer{ADMIN_TOKEN}"],
    )
    def test_returns_401_with_invalid_authorization(self, backup_client, header):
        client, _ = backup_client

        response = client.get("/api/backup", headers={"Authorization": header})

        assert response.status_code == 401

    def test_returns_200_and_valid_sqlite_with_correct_token(self, backup_client, tmp_path):
        client, backup_dir = backup_client

        response = client.get("/api/backup", headers={"Authorization": f"Bearer {ADMIN_TOKEN}"})

        assert response.status_code == 200
        assert response.headers["content-type"] == "application/x-sqlite3"
        assert 'filename="switchbot_backup_' in response.headers["content-disposition"]
        downloaded = tmp_path / "downloaded.db"
        downloaded.write_bytes(response.content)
        with sqlite3.connect(downloaded) as conn:
            tables = {row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        assert {"devices", "readings"} <= tables
        assert list(backup_dir.iterdir()) == []

    def test_bearer_scheme_is_case_insensitive(self, backup_client):
        client, _ = backup_client

        response = client.get("/api/backup", headers={"Authorization": f"bearer {ADMIN_TOKEN}"})

        assert response.status_code == 200


class TestBackupConcurrency:
    @pytest.fixture(autouse=True)
    def fresh_backup_lock(self, monkeypatch):
        # asyncio.Lock は最初に待機したイベントループに紐づくため、テストごとに作り直す
        monkeypatch.setattr(main_module, "_backup_lock", asyncio.Lock())

    async def test_concurrent_backups_use_unique_snapshot_paths(self, reset_data_store, tmp_path, monkeypatch):
        backup_dir = tmp_path / "backups"
        monkeypatch.setattr(main_module, "BACKUP_DIR", str(backup_dir))

        responses = await asyncio.gather(*(main_module.backup_database() for _ in range(5)))

        paths = [r.path for r in responses]
        assert len(set(paths)) == 5
        assert all(os.path.dirname(p) == str(backup_dir) for p in paths)
        assert all(os.path.exists(p) for p in paths)
        assert all(r.filename.startswith("switchbot_backup_") for r in responses)

    async def test_concurrent_backups_are_serialized(self, reset_data_store, tmp_path, monkeypatch):
        monkeypatch.setattr(main_module, "BACKUP_DIR", str(tmp_path / "backups"))
        original_backup = aiosqlite.Connection.backup
        active = 0
        max_active = 0

        async def tracking_backup(self, target, *args, **kwargs):
            nonlocal active, max_active
            active += 1
            max_active = max(max_active, active)
            try:
                await asyncio.sleep(0.01)
                return await original_backup(self, target, *args, **kwargs)
            finally:
                active -= 1

        monkeypatch.setattr(aiosqlite.Connection, "backup", tracking_backup)

        await asyncio.gather(*(main_module.backup_database() for _ in range(5)))

        assert max_active == 1
