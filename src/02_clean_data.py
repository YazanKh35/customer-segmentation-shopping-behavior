import pandas as pd
from pathlib import Path



# ============================================================
# 1. PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

INPUT_FILE = BASE_DIR / "data" / "Online Retail.xlsx"
OUTPUT_FILE = BASE_DIR / "data" / "cleaned_retail.csv"


# ============================================================
# 2. LOAD DATA
# ============================================================

print("Loading dataset...")

df = pd.read_excel(INPUT_FILE)

print(f"Original rows: {len(df):,}")


# ============================================================
# 3. REMOVE DUPLICATES
# ============================================================

before = len(df)

df = df.drop_duplicates()

print(f"Removed duplicates: {before - len(df):,}")


# ============================================================
# 4. REMOVE MISSING CUSTOMER IDs
# ============================================================

before = len(df)

df = df.dropna(subset=["CustomerID"])

print(f"Removed missing CustomerID: {before - len(df):,}")


# ============================================================
# 5. REMOVE MISSING DESCRIPTIONS
# ============================================================

before = len(df)

df = df.dropna(subset=["Description"])

print(f"Removed missing Description: {before - len(df):,}")


# ============================================================
# 6. REMOVE INVALID QUANTITIES
# ============================================================

before = len(df)

df = df[df["Quantity"] > 0]

print(f"Removed invalid quantities: {before - len(df):,}")


# ============================================================
# 7. REMOVE INVALID PRICES
# ============================================================

before = len(df)

df = df[df["UnitPrice"] > 0]

print(f"Removed invalid prices: {before - len(df):,}")


# ============================================================
# 8. CONVERT CUSTOMER ID TO INTEGER
# ============================================================

df["CustomerID"] = df["CustomerID"].astype(int)


# ============================================================
# 9. CREATE TOTAL AMOUNT
# ============================================================

df["TotalAmount"] = df["Quantity"] * df["UnitPrice"]


# ============================================================
# 10. SORT BY DATE
# ============================================================

df = df.sort_values("InvoiceDate")


# ============================================================
# 11. SAVE CLEAN DATA
# ============================================================

df.to_csv(OUTPUT_FILE, index=False)

print("\nCleaning completed.")


print(f"Final rows: {len(df):,}")
print(f"Final columns: {len(df.columns)}")
print(f"Unique customers: {df['CustomerID'].nunique():,}")
print(f"Unique products: {df['StockCode'].nunique():,}")

print(f"\nSaved to:")
print(OUTPUT_FILE)
