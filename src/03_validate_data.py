import pandas as pd
from pathlib import Path


# ============================================================
# PATH
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent
FILE = BASE_DIR / "data" / "cleaned_retail.csv"


# ============================================================
# LOAD CLEAN DATA
# ============================================================

df = pd.read_csv(FILE)

print("=" * 60)
print("CLEAN DATA VALIDATION")
print("=" * 60)


# ============================================================
# BASIC INFORMATION
# ============================================================

print(f"\nRows: {len(df):,}")
print(f"Columns: {len(df.columns)}")

print("\nColumns:")
print(df.columns.tolist())


# ============================================================
# MISSING VALUES
# ============================================================

print("\nMissing Values:")
print(df.isnull().sum())


# ============================================================
# DUPLICATES
# ============================================================

print("\nDuplicate Rows:")
print(df.duplicated().sum())


# ============================================================
# INVALID QUANTITIES
# ============================================================

print("\nInvalid Quantities (<= 0):")
print((df["Quantity"] <= 0).sum())


# ============================================================
# INVALID PRICES
# ============================================================

print("\nInvalid Prices (<= 0):")
print((df["UnitPrice"] <= 0).sum())


# ============================================================
# TOTAL AMOUNT CHECK
# ============================================================

print("\nTotalAmount Validation:")

calculated_total = df["Quantity"] * df["UnitPrice"]

incorrect_total = (
    (df["TotalAmount"] - calculated_total).abs() > 0.000001
).sum()

print(f"Incorrect TotalAmount values: {incorrect_total}")


# ============================================================
# CUSTOMERS / PRODUCTS
# ============================================================

print("\nUnique Customers:")
print(df["CustomerID"].nunique())

print("\nUnique Products:")
print(df["StockCode"].nunique())


# ============================================================
# DATE RANGE
# ============================================================

df["InvoiceDate"] = pd.to_datetime(df["InvoiceDate"])

print("\nDate Range:")
print("From:", df["InvoiceDate"].min())
print("To:  ", df["InvoiceDate"].max())


# ============================================================
# FINAL STATUS
# ============================================================

print("\n" + "=" * 60)
print("VALIDATION COMPLETED")
print("=" * 60)