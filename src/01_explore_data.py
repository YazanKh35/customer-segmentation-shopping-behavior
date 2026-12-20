import pandas as pd

# Load dataset
file_path = "data/Online Retail.xlsx"

df = pd.read_excel(file_path)

# Basic information
print("Dataset Shape:")
print(df.shape)

print("\nFirst 5 Rows:")
print(df.head())

print("\nColumns:")
print(df.columns.tolist())

print("\nDataset Information:")
print(df.info())

print("\nMissing Values:")
print(df.isnull().sum())

# ============================================================
# DATA QUALITY CHECKS
# ============================================================

print("\nDuplicate Rows:")
print(df.duplicated().sum())

print("\nNegative Quantities:")
print((df["Quantity"] < 0).sum())

print("\nZero Quantities:")
print((df["Quantity"] == 0).sum())

print("\nZero or Negative Prices:")
print((df["UnitPrice"] <= 0).sum())

print("\nCancelled Invoices:")
print(df["InvoiceNo"].astype(str).str.startswith("C").sum())

print("\nUnique Customers:")
print(df["CustomerID"].nunique())

print("\nUnique Products:")
print(df["StockCode"].nunique())

print("\nCountries:")
print(df["Country"].nunique())