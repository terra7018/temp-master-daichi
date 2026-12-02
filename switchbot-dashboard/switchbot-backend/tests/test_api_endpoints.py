import json
import time
from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient

import app.main as main_module
from app.main import (
    MeterDevice,
    MeterReading,
    TimeScale,
    app,
    data_store,
    init_database,
    save_reading_to_db,
)


@pytest.fixture
def client(reset_data_store) -> TestClient:
    return TestClient(app)


class TestHealthzEndpoint:
    def test_healthz_returns_ok(self, client):
        response = client.get("/healthz")
        
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


class TestGetMetersEndpoint:
    def test_get_meters_empty(self, client):
        response = client.get("/api/meters")
        
        assert response.status_code == 200
        data = response.json()
        assert data["meters"] == []
        assert data["last_updated"] is None

    def test_get_meters_with_devices(self, client, reset_data_store):
        now = datetime.now(timezone.utc)
        data_store.devices["device-001"] = MeterDevice(
            device_id="device-001",
            device_name="Test Meter",
            device_type="Meter",
            current_temperature=25.5,
            current_humidity=60,
            battery=85,
            last_updated=now,
        )
        
        response = client.get("/api/meters")
        
        assert response.status_code == 200
        data = response.json()
        assert len(data["meters"]) == 1
        assert data["meters"][0]["device_id"] == "device-001"
        assert data["meters"][0]["device_name"] == "Test Meter"
        assert data["meters"][0]["current_temperature"] == 25.5

    def test_get_meters_multiple_devices(self, client, reset_data_store):
        now = datetime.now(timezone.utc)
        data_store.devices["device-001"] = MeterDevice(
            device_id="device-001",
            device_name="Meter 1",
            device_type="Meter",
            last_updated=now,
        )
        data_store.devices["device-002"] = MeterDevice(
            device_id="device-002",
            device_name="Meter 2",
            device_type="MeterPlus",
            last_updated=now - timedelta(hours=1),
        )
        
        response = client.get("/api/meters")
        
        assert response.status_code == 200
        data = response.json()
        assert len(data["meters"]) == 2


class TestGetMeterHistoryEndpoint:
    def test_get_meter_history_not_found(self, client):
        response = client.get("/api/meters/nonexistent-device/history")
        
        assert response.status_code == 404
        assert "not found" in response.json()["detail"].lower()

    async def test_get_meter_history_hour_scale(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            now = datetime.now(timezone.utc)
            data_store.devices["device-001"] = MeterDevice(
                device_id="device-001",
                device_name="Test Meter",
                device_type="Meter",
            )
            
            for i in range(5):
                reading = MeterReading(
                    timestamp=now - timedelta(minutes=i * 10),
                    temperature=25.0 + i,
                    humidity=60,
                )
                await save_reading_to_db("device-001", reading)
            
            response = client.get("/api/meters/device-001/history?time_scale=hour")
            
            assert response.status_code == 200
            data = response.json()
            assert data["device_id"] == "device-001"
            assert data["time_scale"] == "hour"
            assert len(data["history"]) == 5
        finally:
            main_module.DB_PATH = original_db_path

    async def test_get_meter_history_day_scale(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            now = datetime.now(timezone.utc)
            data_store.devices["device-001"] = MeterDevice(
                device_id="device-001",
                device_name="Test Meter",
                device_type="Meter",
            )
            
            for i in range(10):
                reading = MeterReading(
                    timestamp=now - timedelta(hours=i * 2),
                    temperature=25.0 + i,
                    humidity=60,
                )
                await save_reading_to_db("device-001", reading)
            
            response = client.get("/api/meters/device-001/history?time_scale=day")
            
            assert response.status_code == 200
            data = response.json()
            assert data["time_scale"] == "day"
        finally:
            main_module.DB_PATH = original_db_path

    async def test_get_meter_history_week_scale(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            now = datetime.now(timezone.utc)
            data_store.devices["device-001"] = MeterDevice(
                device_id="device-001",
                device_name="Test Meter",
                device_type="Meter",
            )
            
            for i in range(7):
                reading = MeterReading(
                    timestamp=now - timedelta(days=i),
                    temperature=25.0 + i,
                    humidity=60,
                )
                await save_reading_to_db("device-001", reading)
            
            response = client.get("/api/meters/device-001/history?time_scale=week")
            
            assert response.status_code == 200
            data = response.json()
            assert data["time_scale"] == "week"
            assert len(data["history"]) == 7
        finally:
            main_module.DB_PATH = original_db_path

    async def test_get_meter_history_month_scale(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            now = datetime.now(timezone.utc)
            data_store.devices["device-001"] = MeterDevice(
                device_id="device-001",
                device_name="Test Meter",
                device_type="Meter",
            )
            
            for i in range(30):
                reading = MeterReading(
                    timestamp=now - timedelta(days=i),
                    temperature=25.0,
                    humidity=60,
                )
                await save_reading_to_db("device-001", reading)
            
            response = client.get("/api/meters/device-001/history?time_scale=month")
            
            assert response.status_code == 200
            data = response.json()
            assert data["time_scale"] == "month"
        finally:
            main_module.DB_PATH = original_db_path

    async def test_get_meter_history_year_scale(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            now = datetime.now(timezone.utc)
            data_store.devices["device-001"] = MeterDevice(
                device_id="device-001",
                device_name="Test Meter",
                device_type="Meter",
            )
            
            for i in range(12):
                reading = MeterReading(
                    timestamp=now - timedelta(days=i * 30),
                    temperature=25.0,
                    humidity=60,
                )
                await save_reading_to_db("device-001", reading)
            
            response = client.get("/api/meters/device-001/history?time_scale=year")
            
            assert response.status_code == 200
            data = response.json()
            assert data["time_scale"] == "year"
        finally:
            main_module.DB_PATH = original_db_path

    async def test_get_meter_history_returns_device_info(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            data_store.devices["device-001"] = MeterDevice(
                device_id="device-001",
                device_name="Test Meter",
                device_type="Meter",
                current_temperature=25.5,
            )
            
            response = client.get("/api/meters/device-001/history?time_scale=hour")
            
            assert response.status_code == 200
            data = response.json()
            assert data["device"] is not None
            assert data["device"]["device_id"] == "device-001"
            assert data["device"]["device_name"] == "Test Meter"
        finally:
            main_module.DB_PATH = original_db_path


class TestRefreshMetersEndpoint:
    def test_refresh_meters_no_credentials(self, client):
        with patch.object(main_module, "SWITCHBOT_TOKEN", ""), \
             patch.object(main_module, "SWITCHBOT_SECRET", ""):
            response = client.post("/api/meters/refresh")
            
            assert response.status_code == 500
            assert "credentials not configured" in response.json()["detail"].lower()

    def test_refresh_meters_success(self, client, reset_data_store):
        with patch.object(main_module, "SWITCHBOT_TOKEN", "test-token"), \
             patch.object(main_module, "SWITCHBOT_SECRET", "test-secret"), \
             patch("app.main.collect_data", new_callable=AsyncMock) as mock_collect:
            
            data_store.devices["device-001"] = MeterDevice(
                device_id="device-001",
                device_name="Test Meter",
                device_type="Meter",
            )
            
            response = client.post("/api/meters/refresh")
            
            assert response.status_code == 200
            data = response.json()
            assert data["status"] == "ok"
            assert data["meters_count"] == 1
            mock_collect.assert_called_once()


class TestGetStatusEndpoint:
    def test_get_status_configured(self, client, reset_data_store):
        with patch.object(main_module, "SWITCHBOT_TOKEN", "test-token"), \
             patch.object(main_module, "SWITCHBOT_SECRET", "test-secret"):
            
            data_store.devices["device-001"] = MeterDevice(
                device_id="device-001",
                device_name="Test Meter",
                device_type="Meter",
            )
            
            response = client.get("/api/status")
            
            assert response.status_code == 200
            data = response.json()
            assert data["configured"] is True
            assert data["meters_count"] == 1
            assert data["collection_interval"] == 3600

    def test_get_status_not_configured(self, client, reset_data_store):
        with patch.object(main_module, "SWITCHBOT_TOKEN", ""), \
             patch.object(main_module, "SWITCHBOT_SECRET", ""):
            response = client.get("/api/status")
            
            assert response.status_code == 200
            data = response.json()
            assert data["configured"] is False

    def test_get_status_rate_limited(self, client, reset_data_store):
        data_store.backoff_until = time.time() + 60
        
        with patch.object(main_module, "SWITCHBOT_TOKEN", "test-token"), \
             patch.object(main_module, "SWITCHBOT_SECRET", "test-secret"):
            response = client.get("/api/status")
            
            assert response.status_code == 200
            data = response.json()
            assert data["is_rate_limited"] is True
            assert data["backoff_remaining"] > 0

    def test_get_status_not_rate_limited(self, client, reset_data_store):
        data_store.backoff_until = 0
        
        with patch.object(main_module, "SWITCHBOT_TOKEN", "test-token"), \
             patch.object(main_module, "SWITCHBOT_SECRET", "test-secret"):
            response = client.get("/api/status")
            
            assert response.status_code == 200
            data = response.json()
            assert data["is_rate_limited"] is False
            assert data["backoff_remaining"] == 0


TEST_ADMIN_TOKEN = "test-admin-token"
ADMIN_HEADERS = {"Authorization": f"Bearer {TEST_ADMIN_TOKEN}"}


@pytest.fixture
def admin_token(monkeypatch):
    monkeypatch.setenv("ADMIN_API_TOKEN", TEST_ADMIN_TOKEN)
    return TEST_ADMIN_TOKEN


class TestImportDataEndpoint:
    @pytest.fixture(autouse=True)
    def _enable_admin_token(self, admin_token):
        pass

    async def test_import_data_creates_devices(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            import_data = {
                "devices": [
                    {
                        "device_id": "device-001",
                        "device_name": "Imported Meter",
                        "device_type": "Meter",
                        "current_temperature": 25.5,
                        "current_humidity": 60,
                        "battery": 85,
                        "last_updated": "2024-01-01T12:00:00Z",
                        "readings": [],
                    }
                ]
            }
            
            response = client.post("/api/import", json=import_data, headers=ADMIN_HEADERS)
            
            assert response.status_code == 200
            data = response.json()
            assert data["status"] == "ok"
            assert data["imported_devices"] == 1
            assert data["imported_readings"] == 0
            
            assert "device-001" in data_store.devices
            assert data_store.devices["device-001"].device_name == "Imported Meter"
        finally:
            main_module.DB_PATH = original_db_path

    async def test_import_data_creates_readings(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            import_data = {
                "devices": [
                    {
                        "device_id": "device-001",
                        "device_name": "Imported Meter",
                        "device_type": "Meter",
                        "readings": [
                            {
                                "timestamp": "2024-01-01T11:00:00Z",
                                "temperature": 24.5,
                                "humidity": 58,
                                "battery": 86,
                            },
                            {
                                "timestamp": "2024-01-01T12:00:00Z",
                                "temperature": 25.5,
                                "humidity": 60,
                                "battery": 85,
                            },
                        ],
                    }
                ]
            }
            
            response = client.post("/api/import", json=import_data, headers=ADMIN_HEADERS)
            
            assert response.status_code == 200
            data = response.json()
            assert data["imported_devices"] == 1
            assert data["imported_readings"] == 2
        finally:
            main_module.DB_PATH = original_db_path

    async def test_import_data_multiple_devices(self, client, reset_data_store, temp_db_path):
        original_db_path = main_module.DB_PATH
        main_module.DB_PATH = temp_db_path
        
        try:
            await init_database()
            
            import_data = {
                "devices": [
                    {
                        "device_id": "device-001",
                        "device_name": "Meter 1",
                        "device_type": "Meter",
                        "readings": [],
                    },
                    {
                        "device_id": "device-002",
                        "device_name": "Meter 2",
                        "device_type": "MeterPlus",
                        "readings": [],
                    },
                ]
            }
            
            response = client.post("/api/import", json=import_data, headers=ADMIN_HEADERS)
            
            assert response.status_code == 200
            data = response.json()
            assert data["imported_devices"] == 2
            
            assert "device-001" in data_store.devices
            assert "device-002" in data_store.devices
        finally:
            main_module.DB_PATH = original_db_path

    def test_import_data_empty_devices(self, client, reset_data_store):
        import_data = {"devices": []}
        
        response = client.post("/api/import", json=import_data, headers=ADMIN_HEADERS)
        
        assert response.status_code == 200
        data = response.json()
        assert data["imported_devices"] == 0
        assert data["imported_readings"] == 0


def _valid_import_payload(device_id: str = "device-001") -> dict:
    return {
        "devices": [
            {
                "device_id": device_id,
                "device_name": "Imported Meter",
                "device_type": "Meter",
                "readings": [
                    {
                        "timestamp": "2024-01-01T12:00:00Z",
                        "temperature": 25.5,
                        "humidity": 60,
                        "battery": 85,
                    }
                ],
            }
        ]
    }


class TestImportDataAuth:
    def test_import_disabled_when_token_not_configured(self, client, reset_data_store, monkeypatch):
        monkeypatch.delenv("ADMIN_API_TOKEN", raising=False)

        response = client.post("/api/import", json=_valid_import_payload(), headers=ADMIN_HEADERS)

        assert response.status_code == 404
        assert "device-001" not in data_store.devices

    def test_import_disabled_does_not_send_error_alert(self, client, reset_data_store, monkeypatch):
        monkeypatch.delenv("ADMIN_API_TOKEN", raising=False)

        with patch.object(main_module, "post_error_alert", AsyncMock()) as alert:
            response = client.post("/api/import", json=_valid_import_payload())

        assert response.status_code == 404
        alert.assert_not_called()

    def test_import_disabled_when_token_is_blank(self, client, reset_data_store, monkeypatch):
        monkeypatch.setenv("ADMIN_API_TOKEN", "   ")

        response = client.post(
            "/api/import", json=_valid_import_payload(), headers={"Authorization": "Bearer    "}
        )

        assert response.status_code == 404
        assert "device-001" not in data_store.devices

    def test_import_rejects_missing_authorization(self, client, reset_data_store, admin_token):
        response = client.post("/api/import", json=_valid_import_payload())

        assert response.status_code == 401
        assert response.headers.get("www-authenticate") == "Bearer"
        assert "device-001" not in data_store.devices

    def test_import_rejects_non_bearer_scheme(self, client, reset_data_store, admin_token):
        response = client.post(
            "/api/import",
            json=_valid_import_payload(),
            headers={"Authorization": f"Basic {TEST_ADMIN_TOKEN}"},
        )

        assert response.status_code == 401
        assert "device-001" not in data_store.devices

    def test_import_rejects_wrong_token(self, client, reset_data_store, admin_token):
        response = client.post(
            "/api/import",
            json=_valid_import_payload(),
            headers={"Authorization": "Bearer wrong-token"},
        )

        assert response.status_code == 403
        assert "device-001" not in data_store.devices

    def test_import_auth_checked_before_body_validation(self, client, reset_data_store, admin_token):
        response = client.post("/api/import", json={"devices": "invalid"})

        assert response.status_code == 401

    def test_import_succeeds_with_valid_token(self, client, reset_data_store, admin_token):
        response = client.post("/api/import", json=_valid_import_payload(), headers=ADMIN_HEADERS)

        assert response.status_code == 200
        data = response.json()
        assert data["imported_devices"] == 1
        assert data["imported_readings"] == 1
        assert "device-001" in data_store.devices


class TestImportDataLimits:
    @pytest.fixture(autouse=True)
    def _enable_admin_token(self, admin_token):
        pass

    def test_import_rejects_too_many_devices(self, client, reset_data_store):
        payload = {
            "devices": [
                {"device_id": f"device-{i}", "device_name": "M", "device_type": "Meter"}
                for i in range(main_module.IMPORT_MAX_DEVICES + 1)
            ]
        }

        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)

        assert response.status_code == 422
        assert data_store.devices == {}

    def test_import_rejects_too_many_readings(self, client, reset_data_store):
        payload = _valid_import_payload()
        reading = payload["devices"][0]["readings"][0]
        payload["devices"][0]["readings"] = [reading] * (main_module.IMPORT_MAX_READINGS_PER_DEVICE + 1)

        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)

        assert response.status_code == 422
        assert data_store.devices == {}

    @pytest.mark.parametrize("encoding", ["utf-16", "utf-16-le", "utf-16-be", "utf-32", "utf-32-le", "utf-32-be"])
    def test_import_accepts_utf16_and_utf32(self, client, reset_data_store, encoding):
        payload = _valid_import_payload()
        payload["devices"][0]["device_name"] = "温度計"
        body = json.dumps(payload, ensure_ascii=False).encode(encoding)

        response = client.post(
            "/api/import", content=body, headers={**ADMIN_HEADERS, "Content-Type": "application/json"}
        )

        assert response.status_code == 200
        assert data_store.devices["device-001"].device_name == "温度計"

    @pytest.mark.parametrize("encoding", ["utf-8-sig", "utf-16", "utf-32"])
    def test_import_rejects_double_bom(self, client, reset_data_store, encoding):
        body = ("\ufeff" + json.dumps(_valid_import_payload())).encode(encoding)

        response = client.post(
            "/api/import", content=body, headers={**ADMIN_HEADERS, "Content-Type": "application/json"}
        )

        assert response.status_code == 422
        assert data_store.devices == {}

    def test_import_rejects_invalid_utf16(self, client, reset_data_store):
        body = b'{\x00"\x00' + b"\x00\xd8"

        response = client.post(
            "/api/import", content=body, headers={**ADMIN_HEADERS, "Content-Type": "application/json"}
        )

        assert response.status_code == 422
        assert response.json()["detail"][0]["type"] == "json_invalid"

    def test_import_ignores_unknown_fields_and_rejects_nan(self, client, reset_data_store):
        payload = _valid_import_payload()
        payload["padding"] = [{"a": 1}] * 1000
        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)
        assert response.status_code == 200

        body = json.dumps(_valid_import_payload()).replace("25.5", "NaN").encode()
        response = client.post(
            "/api/import", content=body, headers={**ADMIN_HEADERS, "Content-Type": "application/json"}
        )
        assert response.status_code == 422

    def test_import_stops_validation_at_first_invalid_item(self, client, reset_data_store):
        bad = {"timestamp": "x", "temperature": 999, "humidity": 999, "battery": 999}
        payload = {
            "devices": [
                {"device_id": f"device-{i}", "device_name": "M", "device_type": "Meter", "readings": [bad] * 100}
                for i in range(10)
            ]
        }

        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)

        assert response.status_code == 422
        errors = response.json()["detail"]
        assert len(errors) == 3
        assert all(err["loc"][:5] == ["body", "devices", 0, "readings", 0] for err in errors)
        assert data_store.devices == {}

    @pytest.mark.parametrize(
        "field,value",
        [
            ("temperature", -999),
            ("temperature", 1000),
            ("humidity", -1),
            ("humidity", 101),
            ("battery", -1),
            ("battery", 101),
        ],
    )
    def test_import_rejects_out_of_range_reading(self, client, reset_data_store, field, value):
        payload = _valid_import_payload()
        payload["devices"][0]["readings"][0][field] = value

        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)

        assert response.status_code == 422
        assert data_store.devices == {}

    @pytest.mark.parametrize(
        "field,value",
        [
            ("current_temperature", -999),
            ("current_humidity", 150),
            ("battery", 200),
        ],
    )
    def test_import_rejects_out_of_range_device_values(self, client, reset_data_store, field, value):
        payload = _valid_import_payload()
        payload["devices"][0][field] = value

        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)

        assert response.status_code == 422
        assert data_store.devices == {}

    def test_import_rejects_empty_device_id(self, client, reset_data_store):
        payload = _valid_import_payload(device_id="")

        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)

        assert response.status_code == 422

    def test_import_accepts_boundary_values(self, client, reset_data_store):
        payload = _valid_import_payload()
        payload["devices"][0]["readings"] = [
            {"timestamp": "2024-01-01T11:00:00Z", "temperature": main_module.IMPORT_MIN_TEMPERATURE, "humidity": 0, "battery": 0},
            {"timestamp": "2024-01-01T12:00:00Z", "temperature": main_module.IMPORT_MAX_TEMPERATURE, "humidity": 100, "battery": 100},
        ]

        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)

        assert response.status_code == 200
        assert response.json()["imported_readings"] == 2

    def test_import_rejects_invalid_json(self, client, reset_data_store):
        response = client.post(
            "/api/import",
            content=b"{not json",
            headers={**ADMIN_HEADERS, "Content-Type": "application/json"},
        )

        assert response.status_code == 422

    def test_import_rejects_invalid_utf8(self, client, reset_data_store):
        response = client.post(
            "/api/import",
            content=b'{"devices": [{"device_id": "\xff\xfe"}]}',
            headers={**ADMIN_HEADERS, "Content-Type": "application/json"},
        )

        assert response.status_code == 422
        assert data_store.devices == {}

    @pytest.mark.parametrize("field", ["device_id", "device_name"])
    def test_import_rejects_lone_surrogate(self, client, reset_data_store, field):
        payload = _valid_import_payload()
        payload["devices"][0][field] = "PLACEHOLDER"
        body = json.dumps(payload).replace("PLACEHOLDER", "\\ud800x").encode("ascii")

        response = client.post(
            "/api/import",
            content=body,
            headers={**ADMIN_HEADERS, "Content-Type": "application/json"},
        )

        assert response.status_code == 422
        assert response.json()["detail"][0]["type"] == "json_invalid"
        assert data_store.devices == {}

    def test_import_accepts_utf8_bom(self, client, reset_data_store):
        body = b"\xef\xbb\xbf" + json.dumps(_valid_import_payload()).encode("utf-8")

        response = client.post(
            "/api/import",
            content=body,
            headers={**ADMIN_HEADERS, "Content-Type": "application/json"},
        )

        assert response.status_code == 200
        assert response.json()["imported_devices"] == 1

    def test_import_validation_error_loc_has_body_prefix(self, client, reset_data_store):
        payload = _valid_import_payload()
        payload["devices"][0]["readings"][0]["temperature"] = -999

        response = client.post("/api/import", json=payload, headers=ADMIN_HEADERS)

        assert response.status_code == 422
        assert response.json()["detail"][0]["loc"] == ["body", "devices", 0, "readings", 0, "temperature"]

    def test_import_rejects_body_over_size_limit(self, client, reset_data_store, monkeypatch):
        monkeypatch.setattr(main_module, "IMPORT_MAX_BODY_BYTES", 64)

        response = client.post("/api/import", json=_valid_import_payload(), headers=ADMIN_HEADERS)

        assert response.status_code == 413
        assert data_store.devices == {}

    def test_import_rejects_streamed_body_over_size_limit(self, client, reset_data_store, monkeypatch):
        monkeypatch.setattr(main_module, "IMPORT_MAX_BODY_BYTES", 64)

        def chunks():
            yield b'{"devices": ['
            yield b" " * 128
            yield b"]}"

        response = client.post(
            "/api/import",
            content=chunks(),
            headers={**ADMIN_HEADERS, "Content-Type": "application/json"},
        )

        assert response.status_code == 413
        assert data_store.devices == {}


class TestImportDataBodyNotReadBeforeAuth:
    @staticmethod
    def _spy_client(received: list) -> TestClient:
        async def spy_app(scope, receive, send):
            async def spy_receive():
                message = await receive()
                if message["type"] == "http.request":
                    received.append(message)
                return message

            await main_module.app(scope, spy_receive, send)

        return TestClient(spy_app)

    def test_unauthenticated_request_never_receives_body(self, reset_data_store, admin_token):
        received: list = []

        response = self._spy_client(received).post("/api/import", json=_valid_import_payload())

        assert response.status_code == 401
        assert received == []

    def test_authenticated_request_receives_body(self, reset_data_store, admin_token):
        received: list = []

        response = self._spy_client(received).post(
            "/api/import", json=_valid_import_payload(), headers=ADMIN_HEADERS
        )

        assert response.status_code == 200
        assert received != []

    def test_unauthenticated_request_does_not_read_body(self, client, reset_data_store, admin_token):
        with patch.object(main_module, "_read_body_with_limit", AsyncMock()) as read_body:
            response = client.post("/api/import", json=_valid_import_payload())

        assert response.status_code == 401
        read_body.assert_not_called()

    def test_disabled_endpoint_does_not_read_body(self, client, reset_data_store, monkeypatch):
        monkeypatch.delenv("ADMIN_API_TOKEN", raising=False)
        with patch.object(main_module, "_read_body_with_limit", AsyncMock()) as read_body:
            response = client.post("/api/import", json=_valid_import_payload(), headers=ADMIN_HEADERS)

        assert response.status_code == 404
        read_body.assert_not_called()


class TestImportDataOpenAPI:
    def test_import_request_body_documented(self, client):
        schema = client.get("/openapi.json").json()
        request_body = schema["paths"]["/api/import"]["post"]["requestBody"]

        assert request_body["required"] is True
        body_schema = request_body["content"]["application/json"]["schema"]
        assert body_schema["required"] == ["devices"]
        assert "$ref" not in str(body_schema)
        reading = body_schema["properties"]["devices"]["items"]["properties"]["readings"]["items"]
        assert reading["properties"]["temperature"]["minimum"] == main_module.IMPORT_MIN_TEMPERATURE
        assert reading["properties"]["timestamp"]["examples"] == ["2024-01-01T12:00:00Z"]
