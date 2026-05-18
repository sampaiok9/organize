import urllib.request
import urllib.parse
import json
import ssl

# Credentials
EMAIL = "sampak9@gmail.com"
PASSWORD = "teste123"
BASE_URL = "https://zyrooption.com/api/bot"

# Create SSL context
ctx = ssl.create_default_context()

print("=" * 60)
print("TESTE DA API ZYROOPTION")
print("=" * 60)

# 1. LOGIN
print("\n[1] Fazendo login...")
login_data = json.dumps({"email": EMAIL, "password": PASSWORD}).encode("utf-8")
login_req = urllib.request.Request(
    f"{BASE_URL}/auth",
    data=login_data,
    headers={"Content-Type": "application/json"},
    method="POST"
)

try:
    with urllib.request.urlopen(login_req, context=ctx) as response:
        login_result = json.loads(response.read().decode("utf-8"))
        print(f"Status: {response.status}")
        print(f"Response: {json.dumps(login_result, indent=2)}")
        
        access_token = login_result.get("access_token")
        if not access_token:
            print("ERRO: access_token nao encontrado!")
            exit(1)
        
        print(f"\nToken obtido: {access_token[:30]}...")
except urllib.error.HTTPError as e:
    print(f"ERRO HTTP {e.code}: {e.read().decode('utf-8')}")
    exit(1)
except Exception as e:
    print(f"ERRO: {e}")
    exit(1)

# 2. GET ASSETS
print("\n" + "=" * 60)
print("[2] Buscando ativos disponiveis...")
print("=" * 60)

assets_req = urllib.request.Request(
    f"{BASE_URL}/assets",
    headers={"Authorization": f"Bearer {access_token}"},
    method="GET"
)

try:
    with urllib.request.urlopen(assets_req, context=ctx) as response:
        assets_result = json.loads(response.read().decode("utf-8"))
        print(f"Status: {response.status}")
        print(f"\n{json.dumps(assets_result, indent=2)}")
        
        # Summary
        assets = assets_result.get("assets", [])
        if isinstance(assets, list):
            print("\n" + "=" * 60)
            print(f"TOTAL DE ATIVOS: {len(assets)}")
            print("=" * 60)
            print("\nLISTA DE ATIVOS:")
            for asset in assets:
                if isinstance(asset, dict):
                    symbol = asset.get("symbol", "N/A")
                    payout = asset.get("payout", "N/A")
                    is_active = asset.get("is_active", False)
                    status = "ATIVO" if is_active else "INATIVO"
                    print(f"  - {symbol} (payout: {payout}%) [{status}]")
                else:
                    print(f"  - {asset}")
except urllib.error.HTTPError as e:
    print(f"ERRO HTTP {e.code}: {e.read().decode('utf-8')}")
except Exception as e:
    print(f"ERRO: {e}")
