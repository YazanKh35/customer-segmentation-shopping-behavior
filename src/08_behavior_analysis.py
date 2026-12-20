from pymongo import MongoClient
import pandas as pd
from pathlib import Path


# ============================================================
# 1. PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

SEGMENTS_FILE = BASE_DIR / "data" / "customer_segments.csv"

MONTHLY_OUTPUT = BASE_DIR / "data" / "monthly_behavior.csv"
COUNTRY_OUTPUT = BASE_DIR / "data" / "country_behavior.csv"
SEGMENT_OUTPUT = BASE_DIR / "data" / "segment_behavior.csv"


# ============================================================
# 2. CONNECT TO MONGODB
# ============================================================

client = MongoClient("mongodb://localhost:27017/")

db = client["customer_segmentation"]
collection = db["transactions"]

print("=" * 60)
print("SHOPPING BEHAVIOR ANALYSIS")
print("=" * 60)


# ============================================================
# 3. MONTHLY SHOPPING BEHAVIOR
# ============================================================

print("\nAnalyzing monthly shopping behavior...")

monthly_pipeline = [

    {
        "$group": {
            "_id": {
                "year": {
                    "$year": "$InvoiceDate"
                },
                "month": {
                    "$month": "$InvoiceDate"
                }
            },

            "revenue": {
                "$sum": "$TotalAmount"
            },

            "transactions": {
                "$sum": 1
            },

            "quantity": {
                "$sum": "$Quantity"
            }
        }
    },

    {
        "$sort": {
            "_id.year": 1,
            "_id.month": 1
        }
    }
]

monthly_results = list(
    collection.aggregate(monthly_pipeline)
)


monthly_data = []

for item in monthly_results:

    year = item["_id"]["year"]
    month = item["_id"]["month"]

    monthly_data.append({
        "Year": year,
        "Month": month,
        "Revenue": item["revenue"],
        "Transactions": item["transactions"],
        "Quantity": item["quantity"]
    })


monthly_df = pd.DataFrame(monthly_data)

monthly_df["Period"] = (
    monthly_df["Year"].astype(str)
    + "-"
    + monthly_df["Month"].astype(str).str.zfill(2)
)


print("\nMonthly Behavior:")
print(monthly_df.to_string(index=False))


monthly_df.to_csv(
    MONTHLY_OUTPUT,
    index=False
)


# ============================================================
# 4. COUNTRY BEHAVIOR
# ============================================================

print("\n" + "=" * 60)
print("COUNTRY SHOPPING BEHAVIOR")
print("=" * 60)

country_pipeline = [

    {
        "$group": {
            "_id": "$Country",

            "Customers": {
                "$addToSet": "$CustomerID"
            },

            "Revenue": {
                "$sum": "$TotalAmount"
            },

            "Quantity": {
                "$sum": "$Quantity"
            },

            "Transactions": {
                "$sum": 1
            }
        }
    },

    {
        "$project": {
            "_id": 0,
            "Country": "$_id",

            "Customers": {
                "$size": "$Customers"
            },

            "Revenue": 1,
            "Quantity": 1,
            "Transactions": 1
        }
    },

    {
        "$sort": {
            "Revenue": -1
        }
    }
]

country_results = list(
    collection.aggregate(country_pipeline)
)

country_df = pd.DataFrame(country_results)

print(
    country_df.head(15).to_string(index=False)
)

country_df.to_csv(
    COUNTRY_OUTPUT,
    index=False
)


# ============================================================
# 5. CUSTOMER PRODUCT DIVERSITY
# ============================================================

print("\n" + "=" * 60)
print("CUSTOMER PRODUCT DIVERSITY")
print("=" * 60)

product_diversity_pipeline = [

    {
        "$group": {
            "_id": "$CustomerID",

            "UniqueProducts": {
                "$addToSet": "$StockCode"
            },

            "TotalQuantity": {
                "$sum": "$Quantity"
            }
        }
    },

    {
        "$project": {
            "_id": 0,
            "CustomerID": "$_id",

            "UniqueProducts": {
                "$size": "$UniqueProducts"
            },

            "TotalQuantity": 1
        }
    },

    {
        "$sort": {
            "UniqueProducts": -1
        }
    },

    {
        "$limit": 10
    }
]

product_diversity_results = list(
    collection.aggregate(
        product_diversity_pipeline
    )
)

product_diversity_df = pd.DataFrame(
    product_diversity_results
)

print(
    product_diversity_df.to_string(index=False)
)


# ============================================================
# 6. SEGMENT BEHAVIOR
# ============================================================

print("\n" + "=" * 60)
print("SHOPPING BEHAVIOR BY CUSTOMER SEGMENT")
print("=" * 60)

segments_df = pd.read_csv(
    SEGMENTS_FILE
)

# Convert CustomerID to integer
segments_df["CustomerID"] = (
    segments_df["CustomerID"]
    .astype(int)
)


segment_customer_ids = {}

for segment in segments_df["Segment"].unique():

    ids = segments_df[
        segments_df["Segment"] == segment
    ]["CustomerID"].tolist()

    segment_customer_ids[segment] = ids


segment_results = []

for segment, customer_ids in segment_customer_ids.items():

    result = list(
        collection.aggregate([
            {
                "$match": {
                    "CustomerID": {
                        "$in": customer_ids
                    }
                }
            },

            {
                "$group": {
                    "_id": None,

                    "Revenue": {
                        "$sum": "$TotalAmount"
                    },

                    "Quantity": {
                        "$sum": "$Quantity"
                    },

                    "Transactions": {
                        "$sum": 1
                    },

                    "Products": {
                        "$addToSet": "$StockCode"
                    }
                }
            },

            {
                "$project": {
                    "_id": 0,
                    "Revenue": 1,
                    "Quantity": 1,
                    "Transactions": 1,

                    "UniqueProducts": {
                        "$size": "$Products"
                    }
                }
            }
        ])
    )

    if result:

        data = result[0]

        segment_results.append({
            "Segment": segment,
            "Customers": len(customer_ids),
            "Revenue": data["Revenue"],
            "Quantity": data["Quantity"],
            "Transactions": data["Transactions"],
            "UniqueProducts": data["UniqueProducts"]
        })


segment_df = pd.DataFrame(
    segment_results
)

segment_df = segment_df.sort_values(
    "Revenue",
    ascending=False
)


print(
    segment_df.to_string(index=False)
)

segment_df.to_csv(
    SEGMENT_OUTPUT,
    index=False
)


# ============================================================
# 7. FINAL OUTPUT
# ============================================================

print("\n" + "=" * 60)
print("FILES CREATED")
print("=" * 60)

print(f"\n{MONTHLY_OUTPUT}")
print(f"{COUNTRY_OUTPUT}")
print(f"{SEGMENT_OUTPUT}")


# ============================================================
# 8. CLOSE CONNECTION
# ============================================================

client.close()

print("\n" + "=" * 60)
print("SHOPPING BEHAVIOR ANALYSIS COMPLETED")
print("=" * 60)