import pandas as pd
from pymongo import MongoClient
from pathlib import Path


# ============================================================
# 1. PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "cleaned_retail.csv"


# ============================================================
# 2. CONNECT TO MONGODB
# ============================================================

print("Connecting to MongoDB...")

client = MongoClient("mongodb://localhost:27017/")

# Database
db = client["customer_segmentation"]

# Collection
collection = db["transactions"]

print("Connected successfully!")


# ============================================================
# 3. LOAD CLEAN DATA
# ============================================================

print("\nLoading cleaned dataset...")

df = pd.read_csv(DATA_FILE)

print(f"Rows loaded: {len(df):,}")


# ============================================================
# 4. CONVERT DATA TYPES
# ============================================================

df["CustomerID"] = df["CustomerID"].astype(int)
df["InvoiceDate"] = pd.to_datetime(df["InvoiceDate"])


# ============================================================
# 5. CONVERT DATAFRAME TO RECORDS
# ============================================================

records = df.to_dict("records")


# ============================================================
# 6. INSERT INTO MONGODB
# ============================================================

print("\nInserting data into MongoDB...")

collection.insert_many(records, ordered=False)

print(f"Inserted {len(records):,} documents.")


# ============================================================
# 7. VERIFY
# ============================================================

count = collection.count_documents({})

print(f"\nDocuments in MongoDB: {count:,}")

print("\nDatabase:")
print(db.name)

print("\nCollection:")
print(collection.name)


# ============================================================
# 8. CLOSE CONNECTION
# ============================================================

client.close()

print("\nDone!")