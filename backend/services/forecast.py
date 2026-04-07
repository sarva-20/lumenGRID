async def get_solar_forecast(lat=11.0168, lon=76.9558) -> dict:
    return {
        "source": "NASA POWER (cached)",
        "avg_irradiance_kwh_m2": 5.2,
        "estimated_solar_kw": 7.8,
        "date": "20260406",
    }

async def get_wind_forecast(lat=11.0168, lon=76.9558) -> dict:
    return {
        "source": "Open-Meteo (cached)",
        "avg_wind_speed_ms": 4.1,
        "estimated_wind_kw": 3.2,
    }