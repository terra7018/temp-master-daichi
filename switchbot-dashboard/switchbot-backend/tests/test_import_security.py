import aiosqlite
import pytest
from fastapi.testclient import TestClient

import app.main as main_module
from app.main import app, data_store

ADMIN_TOKEN = "test-admin-token"
AUTH_HEADERS = {"Authorization": f"Bearer {ADMIN_TOKEN}"}


@pytest.fixture
def client(reset_data_store) -> TestClient:
    return TestClient(app)


@pytest.fixture
def admin_token(monkeypatch):
    monkeypatch.setenv("ADMIN_API_TOKEN", ADMIN_TOKEN)


def _device(**overrides) -> dict:
    device = {
        "device_id": "device-001",
        "device_name": "Imported Meter",
        "device_type": "Meter",
        "last_updated": "2024-01-01T12:00:00Z",
        "readings": [
            {"timestamp": "2024-01-01T11:00:00Z", "temperature": 24.5, "humidity": 58, "battery": 86},
        ],
    }
    device.update(overrides)
    return device


async def _count(table: str) -> int:
    async with aiosqlite.connect(main_module.DB_PATH) as db:
        async with db.execute(f"SELECT COUNT(*) FROM {table}") as cursor:
            row = await cursor.fetchone()
    return row[0]


class TestImportAuth:
    def test_returns_503_when_token_not_configured(self, client, monkeypatch):
        monkeypatch.delenv("ADMIN_API_TOKEN", raising=False)
        response = client.post("/api/import", json={"devices": [_device()]}, headers=AUTH_HEADERS)
        assert response.status_code == 503
        assert "device-001" not in data_store.devices

    def test_returns_401_without_token(self, client, admin_token):
        response = client.post("/api/import", json={"devices": [_device()]})
        assert response.status_code == 401
        assert "device-001" not in data_store.devices

    def test_returns_401_with_wrong_token(self, client, admin_token):
        response = client.post(
            "/api/import",
            json={"devices": [_device()]},
            headers={"Authorization": "Bearer wrong-token"},
        )
        assert response.status_code == 401

    def test_returns_401_with_non_bearer_scheme(self, client, admin_token):
        response = client.post(
            "/api/import",
            json={"devices": [_device()]},
            headers={"Authorization": f"Basic {ADMIN_TOKEN}"},
        )
        assert response.status_code == 401

    async def test_returns_200_with_valid_token_and_persists(self, client, admin_token):
        response = client.post("/api/import", json={"devices": [_device()]}, headers=AUTH_HEADERS)
        assert response.status_code == 200
        assert response.json() == {"status": "ok", "imported_devices": 1, "imported_readings": 1}
        assert await _count("devices") == 1
        assert await _count("readings") == 1

    async def test_timestamps_are_stored_in_existing_iso_format(self, client, admin_token):
        response = client.post("/api/import", json={"devices": [_device()]}, headers=AUTH_HEADERS)
        assert response.status_code == 200
        async with aiosqlite.connect(main_module.DB_PATH) as db:
            async with db.execute("SELECT last_updated FROM devices") as cursor:
                (last_updated,) = await cursor.fetchone()
            async with db.execute("SELECT timestamp FROM readings") as cursor:
                (timestamp,) = await cursor.fetchone()
        assert last_updated == "2024-01-01T12:00:00+00:00"
        assert timestamp == "2024-01-01T11:00:00+00:00"


class TestImportValidation:
    @pytest.mark.parametrize(
        "device_id",
        ["", "../etc/passwd", "device 001", "<script>", "a" * 65],
    )
    def test_rejects_invalid_device_id(self, client, admin_token, device_id):
        response = client.post(
            "/api/import", json={"devices": [_device(device_id=device_id)]}, headers=AUTH_HEADERS
        )
        assert response.status_code == 422

    def test_rejects_too_long_device_name(self, client, admin_token):
        response = client.post(
            "/api/import", json={"devices": [_device(device_name="x" * 129)]}, headers=AUTH_HEADERS
        )
        assert response.status_code == 422

    def test_rejects_too_many_devices(self, client, admin_token):
        devices = [_device(device_id=f"device-{i}", readings=[]) for i in range(101)]
        response = client.post("/api/import", json={"devices": devices}, headers=AUTH_HEADERS)
        assert response.status_code == 422

    def test_accepts_device_limit(self, client, admin_token):
        devices = [_device(device_id=f"device-{i}", readings=[]) for i in range(100)]
        response = client.post("/api/import", json={"devices": devices}, headers=AUTH_HEADERS)
        assert response.status_code == 200
        assert response.json()["imported_devices"] == 100

    def test_rejects_too_many_readings(self, client, admin_token):
        reading = {"timestamp": "2024-01-01T11:00:00Z", "temperature": 24.5, "humidity": 58}
        response = client.post(
            "/api/import",
            json={"devices": [_device(readings=[reading] * 100001)]},
            headers=AUTH_HEADERS,
        )
        assert response.status_code == 422

    def test_rejects_too_many_readings_in_total(self, client, admin_token):
        reading = {"timestamp": "2024-01-01T11:00:00Z", "temperature": 24.5, "humidity": 58}
        devices = [_device(device_id=f"device-{i}", readings=[reading] * 50001) for i in range(2)]
        response = client.post("/api/import", json={"devices": devices}, headers=AUTH_HEADERS)
        assert response.status_code == 422

    @pytest.mark.parametrize("field", ["last_updated", "reading_timestamp"])
    async def test_rejects_invalid_timestamp(self, client, admin_token, field):
        if field == "last_updated":
            device = _device(last_updated="not-a-date")
        else:
            device = _device(readings=[{"timestamp": "not-a-date", "temperature": 1.0, "humidity": 1}])
        response = client.post("/api/import", json={"devices": [device]}, headers=AUTH_HEADERS)
        assert response.status_code == 422
        assert await _count("devices") == 0
        assert await _count("readings") == 0

    async def test_rolls_back_devices_when_readings_insert_fails(self, client, admin_token):
        async with aiosqlite.connect(main_module.DB_PATH) as db:
            await db.execute("DROP TABLE readings")
            await db.commit()
        response = client.post("/api/import", json={"devices": [_device()]}, headers=AUTH_HEADERS)
        assert response.status_code == 500
        assert await _count("devices") == 0
        assert "device-001" not in data_store.devices
