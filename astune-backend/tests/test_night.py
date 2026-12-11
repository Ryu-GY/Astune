import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.main import app

client = TestClient(app)


def night(**body):
    return client.post("/api/v1/stars/night", json={"latitude": 37.5665, "longitude": 126.978, "timezone": "Asia/Seoul", **body})


@pytest.fixture(autouse=True)
def need_data():
    if not get_settings().astro_ephemeris_abspath.exists():
        pytest.skip("Run python -m app.astro.prepare_data for the real-data integration test")


def test_winter_star_is_visible_on_a_winter_night_in_seoul():
    response = night(hip_id=32349, date="2026-01-15")  # Sirius
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["status"] == "visible"
    assert data["display_name"] == "Sirius"
    # Sirius culminates near local midnight in mid-January, about 37 degrees up from Seoul.
    assert data["highest"]["time"].startswith("2026-01-16T00") or data["highest"]["time"].startswith("2026-01-15T23")
    assert 34 < data["highest"]["altitude_deg"] < 40
    assert data["best"] and data["good_window"]
    assert data["rise"] < data["highest"]["time"] < data["set"]
    assert len(data["series"]["star_altitudes"]) == 145


def test_circumpolar_never_up_and_daytime_cases():
    polaris = night(hip_id=11767, date="2026-06-21").json()["data"]
    assert polaris["status"] == "always_up" and polaris["rise"] is None
    acrux = night(hip_id=60718, date="2026-06-21").json()["data"]  # far southern, never rises at 37.6N
    assert acrux["status"] == "never_up" and acrux["best"] is None
    sirius_summer = night(hip_id=32349, date="2026-07-01").json()["data"]  # up only in daylight
    assert sirius_summer["status"] == "daytime_only"
    arctic = client.post("/api/v1/stars/night", json={"hip_id": 91262, "latitude": 78.2, "longitude": 15.6,
                                                     "timezone": "Arctic/Longyearbyen", "date": "2026-06-21"}).json()["data"]
    assert arctic["status"] == "no_darkness"


def test_bad_input():
    assert night(hip_id=1, date="2026-01-15").status_code == 404
    assert night(hip_id=32349, timezone="Mars/Olympus").status_code == 422
    assert night(hip_id=32349, date="2099-01-01").status_code == 422
    assert night(hip_id=32349, latitude=91).status_code == 400


def test_dst_days_have_23_and_25_hours_of_samples():
    spring = client.post("/api/v1/stars/night", json={"hip_id": 32349, "latitude": 40.71, "longitude": -74.0,
                                                      "timezone": "America/New_York", "date": "2026-03-07"}).json()["data"]
    autumn = client.post("/api/v1/stars/night", json={"hip_id": 32349, "latitude": 40.71, "longitude": -74.0,
                                                      "timezone": "America/New_York", "date": "2026-10-31"}).json()["data"]
    assert len(spring["series"]["star_altitudes"]) == 23 * 6 + 1
    assert len(autumn["series"]["star_altitudes"]) == 25 * 6 + 1


def test_midnight_sun_is_reported_before_circumpolar():
    data = client.post("/api/v1/stars/night", json={"hip_id": 91262, "latitude": 69.65, "longitude": 18.96,
                                                    "timezone": "Europe/Oslo", "date": "2026-06-21"}).json()["data"]
    assert data["status"] == "no_darkness" and data["best"] is None
