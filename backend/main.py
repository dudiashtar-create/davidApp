from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import yfinance as yf
import pandas as pd
from datetime import date, timedelta
from typing import Literal

app = FastAPI()

import os

_cors_origins = os.environ.get(
    "CORS_ORIGINS",
    "http://localhost:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in _cors_origins],
    allow_methods=["GET"],
    allow_headers=["*"],
)

INDICES = [
    {"name": "S&P 500",     "symbol": "^GSPC",   "currency": "USD"},
    {"name": "NASDAQ",      "symbol": "^IXIC",   "currency": "USD"},
    {"name": "TA-35",       "symbol": "TA35.TA", "currency": "ILS"},
    {"name": "TA-90",       "symbol": "TA90.TA", "currency": "ILS"},
    {"name": "מדד עולמי",   "symbol": "ACWI",    "currency": "USD"},
]

START_OF_YEAR = f"{date.today().year}-01-01"

MAY_1 = "2026-05-01"


def _fetch_change(symbol: str, mode: str) -> dict:
    ticker = yf.Ticker(symbol)

    if mode == "daily":
        # Fetch last 7 calendar days to cover weekends/holidays
        start = (date.today() - timedelta(days=7)).isoformat()
        hist = ticker.history(start=start, auto_adjust=True)
        if len(hist) < 2:
            raise ValueError(f"Not enough data for {symbol}")
        base_close = float(hist["Close"].iloc[-2])
        last_close = float(hist["Close"].iloc[-1])
        base_date = hist.index[-2].date().isoformat()
    else:
        # since_may1: from May 1 to today
        hist = ticker.history(start=MAY_1, auto_adjust=True)
        if hist.empty:
            raise ValueError(f"No data for {symbol} since May 1")
        base_close = float(hist["Close"].iloc[0])
        last_close = float(hist["Close"].iloc[-1])
        base_date = hist.index[0].date().isoformat()

    change_pct = round((last_close - base_close) / base_close * 100, 2)
    last_date = hist.index[-1].date().isoformat()

    return {
        "current": round(last_close, 2),
        "change_pct": change_pct,
        "base_date": base_date,
        "last_date": last_date,
    }


@app.get("/api/indices")
def get_indices(mode: Literal["daily", "since_may1"] = Query("daily")):
    results = []
    for idx in INDICES:
        try:
            data = _fetch_change(idx["symbol"], mode)
            results.append({**idx, **data})
        except Exception as e:
            results.append({**idx, "current": None, "change_pct": None,
                            "base_date": None, "last_date": None, "error": str(e)})
    return results


@app.get("/api/history")
def get_history(mode: Literal["daily", "since_may1"] = Query("daily")):
    """
    Returns normalized daily close prices (base=100 at the start of the period).
    daily   → last 7 calendar days
    since_may1 → from May 1 to today
    """
    symbols = [i["symbol"] for i in INDICES]
    names = {i["symbol"]: i["name"] for i in INDICES}

    if mode == "daily":
        start = (date.today() - timedelta(days=7)).isoformat()
    else:
        start = MAY_1

    raw = yf.download(
        symbols,
        start=start,
        auto_adjust=True,
        progress=False,
    )

    if raw.empty:
        raise HTTPException(status_code=502, detail="No data from Yahoo Finance")

    close = raw["Close"] if isinstance(raw.columns, pd.MultiIndex) else raw

    # Normalize each column to 100 at its first valid value in the period
    normalized = close.div(close.bfill().iloc[0]).mul(100).round(4)

    output = []
    for dt, row in normalized.iterrows():
        entry = {"date": dt.strftime("%Y-%m-%d")}
        for sym in symbols:
            if sym in row and pd.notna(row[sym]):
                entry[names[sym]] = float(row[sym])
        output.append(entry)

    return output
