"""
Zero-dependency Python research script for https://memecoinapi.com
Fetch graduating pump.fun coins and print each coin's safety score & verdict.

Usage:
  export MEMECOINAPI_KEY=c2a_...
  python python/graduating_safety.py
"""
import json
import os
import sys
import urllib.request

API = os.environ.get("MEMECOINAPI_URL", "https://api.memecoinapi.com").rstrip("/")


def call(path: str, key: str):
    req = urllib.request.Request(
        f"{API}{path}",
        headers={"Authorization": f"Bearer {key}", "Accept": "application/json", "User-Agent": "memecoinapi-examples"},
    )
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode("utf-8")).get("data")


def main():
    key = os.environ.get("MEMECOINAPI_KEY")
    if not key:
        print("Set MEMECOINAPI_KEY first: https://memecoinapi.com/keys", file=sys.stderr)
        sys.exit(1)
    grad = call("/v1/memecoin/graduating?limit=5", key) or {}
    for coin in grad.get("graduating", []):
        mint = coin.get("mint")
        safety = call(f"/v1/memecoin/token/{mint}/safety", key) or {}
        print(f"{coin.get('symbol', '?'):10} curve={coin.get('progress_pct', '-')}%  score={safety.get('score', '-')}/99  {safety.get('verdict', '-')}")


if __name__ == "__main__":
    main()
