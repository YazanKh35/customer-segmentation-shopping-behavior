from pymongo import MongoClient
import pandas as pd


# ============================================================
# 1. CONNECT TO MONGODB
# ============================================================

client = MongoClient("mongodb://localhost:27017/")

db = client["customer_segmentation"]
collection = db["transactions"]


print("=" * 60)
print("RFM CUSTOMER ANALYSIS")
print("=" * 60)


# ============================================================
# 2. FIND REFERENCE DATE
# ============================================================

latest_date = collection.find_one(
    {},
    sort=[("InvoiceDate", -1)]
)["InvoiceDate"]

reference_date = pd.to_datetime(latest_date)

print(f"\nReference Date: {reference_date}")


# ============================================================
# 3. CALCULATE RFM
# ============================================================

pipeline = [

    # --------------------------------------------------------
    # Group by customer + invoice
    # This makes Frequency count actual orders,
    # not individual product rows.
    # --------------------------------------------------------

    {
        "$group": {
            "_id": {
                "customer": "$CustomerID",
                "invoice": "$InvoiceNo"
            },

            "invoice_date": {
                "$max": "$InvoiceDate"
            },

            "invoice_amount": {
                "$sum": "$TotalAmount"
            }
        }
    },

    # --------------------------------------------------------
    # Group again by customer
    # --------------------------------------------------------

    {
        "$group": {
            "_id": "$_id.customer",

            "last_purchase": {
                "$max": "$invoice_date"
            },

            "frequency": {
                "$sum": 1
            },

            "monetary": {
                "$sum": "$invoice_amount"
            }
        }
    },

    # --------------------------------------------------------
    # Sort by customer
    # --------------------------------------------------------

    {
        "$sort": {
            "_id": 1
        }
    }
]


results = list(collection.aggregate(pipeline))


# ============================================================
# 4. CREATE DATAFRAME
# ============================================================

rfm = pd.DataFrame(results)

rfm.rename(
    columns={
        "_id": "CustomerID"
    },
    inplace=True
)


# ============================================================
# 5. CALCULATE RECENCY
# ============================================================

rfm["last_purchase"] = pd.to_datetime(
    rfm["last_purchase"]
)

rfm["Recency"] = (
    reference_date - rfm["last_purchase"]
).dt.days


# ============================================================
# 6. RENAME METRICS
# ============================================================

rfm.rename(
    columns={
        "frequency": "Frequency",
        "monetary": "Monetary"
    },
    inplace=True
)


# ============================================================
# 7. SELECT FINAL COLUMNS
# ============================================================

rfm = rfm[
    [
        "CustomerID",
        "Recency",
        "Frequency",
        "Monetary"
    ]
]


# ============================================================
# 8. DISPLAY BASIC INFORMATION
# ============================================================

print(f"\nCustomers analyzed: {len(rfm):,}")

print("\nRFM Sample:")
print(rfm.head(10).to_string(index=False))


# ============================================================
# 9. RFM STATISTICS
# ============================================================

print("\n" + "=" * 60)
print("RFM STATISTICS")
print("=" * 60)

print("\nRecency:")
print(rfm["Recency"].describe())

print("\nFrequency:")
print(rfm["Frequency"].describe())

print("\nMonetary:")
print(rfm["Monetary"].describe())


# ============================================================
# 10. TOP CUSTOMERS BY MONETARY VALUE
# ============================================================

print("\n" + "=" * 60)
print("TOP 10 CUSTOMERS BY MONETARY VALUE")
print("=" * 60)

top_customers = rfm.sort_values(
    "Monetary",
    ascending=False
).head(10)

print(
    top_customers.to_string(index=False)
)


# ============================================================
# 11. SAVE RFM DATA
# ============================================================

output_file = "data/rfm_customers.csv"

rfm.to_csv(
    output_file,
    index=False
)

print(f"\nRFM data saved to: {output_file}")


# ============================================================
# 12. CLOSE CONNECTION
# ============================================================

client.close()

print("\n" + "=" * 60)
print("RFM ANALYSIS COMPLETED")
print("=" * 60)