from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
import pandas as pd
from pathlib import Path


app = Flask(__name__)
CORS(app)


BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"


MONGO_URI = "mongodb://localhost:27017"

client = MongoClient(MONGO_URI)

db = client["customer_segmentation"]

transactions = db["transactions"]


# ============================================================
# LOAD ANALYSIS DATA
# ============================================================

rfm = pd.read_csv(
    DATA_DIR / "rfm_customers.csv"
)

segments = pd.read_csv(
    DATA_DIR / "customer_segments.csv"
)

monthly = pd.read_csv(
    DATA_DIR / "monthly_behavior.csv"
)

country = pd.read_csv(
    DATA_DIR / "country_behavior.csv"
)

segment_behavior = pd.read_csv(
    DATA_DIR / "segment_behavior.csv"
)


# ============================================================
# HELPER
# ============================================================

def records(dataframe):
    """
    Convert pandas DataFrame to JSON-safe records.
    """

    dataframe = dataframe.copy()

    dataframe = dataframe.where(
        pd.notnull(dataframe),
        None
    )

    return dataframe.to_dict(
        orient="records"
    )


# ============================================================
# HOME
# ============================================================

@app.route("/")
def home():

    return jsonify({
        "status": "success",
        "message": "Customer Segmentation API is running",
        "version": "1.0"
    })


# ============================================================
# HEALTH CHECK
# ============================================================

@app.route("/api/health")
def health():

    try:

        count = transactions.count_documents({})

        return jsonify({
            "status": "healthy",
            "mongodb": "connected",
            "transactions": count
        })

    except Exception as error:

        return jsonify({
            "status": "error",
            "mongodb": "disconnected",
            "message": str(error)
        }), 500


# ============================================================
# DATABASE INFORMATION
# ============================================================

@app.route("/api/database")
def database_info():

    try:

        transaction_count = (
            transactions.count_documents({})
        )

        customers = len(
            transactions.distinct("CustomerID")
        )

        products = len(
            transactions.distinct("StockCode")
        )

        countries = len(
            transactions.distinct("Country")
        )

        return jsonify({

            "database": "customer_segmentation",

            "collection": "transactions",

            "transactions": transaction_count,

            "customers": customers,

            "products": products,

            "countries": countries

        })

    except Exception as error:

        return jsonify({
            "status": "error",
            "message": str(error)
        }), 500


# ============================================================
# DASHBOARD OVERVIEW
# ============================================================

@app.route("/api/overview")
def overview():

    total_customers = len(rfm)

    total_revenue = float(
        rfm["Monetary"].sum()
    )

    total_orders = int(
        rfm["Frequency"].sum()
    )

    average_customer_spending = (
        total_revenue / total_customers
        if total_customers > 0
        else 0
    )

    total_products = len(
        transactions.distinct("StockCode")
    )

    return jsonify({

        "customers": total_customers,

        "revenue": round(
            total_revenue,
            2
        ),

        "orders": total_orders,

        "average_customer_spending": round(
            average_customer_spending,
            2
        ),

        "products": total_products

    })


# ============================================================
# MONTHLY REVENUE
# ============================================================

@app.route("/api/monthly-revenue")
def monthly_revenue():

    data = monthly.copy()

    data["Period"] = (
        data["Year"].astype(str)
        + "-"
        + data["Month"].astype(str).str.zfill(2)
    )

    result = data[
        [
            "Period",
            "Revenue",
            "Quantity"
        ]
    ]

    return jsonify(
        records(result)
    )


# ============================================================
# CUSTOMER SEGMENTS
# ============================================================

@app.route("/api/segments")
def customer_segments():

    result = (
        segments["Segment"]
        .value_counts()
        .reset_index()
    )

    result.columns = [
        "segment",
        "customers"
    ]

    return jsonify(
        records(result)
    )


# ============================================================
# REVENUE BY SEGMENT
# ============================================================

@app.route("/api/segment-revenue")
def segment_revenue():

    result = (
        segments
        .groupby("Segment")["Monetary"]
        .sum()
        .reset_index()
    )

    result.columns = [
        "segment",
        "revenue"
    ]

    result = result.sort_values(
        "revenue",
        ascending=False
    )

    return jsonify(
        records(result)
    )


# ============================================================
# SEGMENT BEHAVIOR
# ============================================================

@app.route("/api/segment-behavior")
def segment_details():

    result = segment_behavior.copy()

    result.columns = [
        "segment",
        "customers",
        "revenue",
        "quantity",
        "transactions",
        "unique_products"
    ]

    return jsonify(
        records(result)
    )


# ============================================================
# COUNTRIES
# ============================================================

@app.route("/api/countries")
def countries():

    limit = request.args.get(
        "limit",
        default=15,
        type=int
    )

    limit = min(
        max(limit, 1),
        50
    )

    result = country[
        [
            "Country",
            "Revenue",
            "Quantity",
            "Customers"
        ]
    ].head(limit)

    result.columns = [
        "country",
        "revenue",
        "quantity",
        "customers"
    ]

    return jsonify(
        records(result)
    )


# ============================================================
# TOP CUSTOMERS
# ============================================================

@app.route("/api/top-customers")
def top_customers():

    limit = request.args.get(
        "limit",
        default=10,
        type=int
    )

    limit = min(
        max(limit, 1),
        100
    )

    result = (
        rfm
        .sort_values(
            "Monetary",
            ascending=False
        )
        .head(limit)
        [
            [
                "CustomerID",
                "Recency",
                "Frequency",
                "Monetary"
            ]
        ]
    )

    result.columns = [
        "customer_id",
        "recency",
        "frequency",
        "monetary"
    ]

    # Add customer segment
    segment_lookup = (
        segments
        .set_index("CustomerID")["Segment"]
        .to_dict()
    )

    result["segment"] = (
        result["customer_id"]
        .map(segment_lookup)
        .fillna("Unknown")
    )

    return jsonify(
        records(result)
    )


# ============================================================
# CUSTOMER SEARCH
# ============================================================

@app.route("/api/customer/<int:customer_id>")
def customer(customer_id):

    customer_data = rfm[
        rfm["CustomerID"] == customer_id
    ]

    if customer_data.empty:

        return jsonify({
            "status": "not_found",
            "message": "Customer not found"
        }), 404

    row = customer_data.iloc[0]

    customer_segment = segments[
        segments["CustomerID"] == customer_id
    ]

    segment_name = "Unknown"

    if not customer_segment.empty:

        segment_name = (
            customer_segment["Segment"].iloc[0]
        )

    return jsonify({

        "customer_id": customer_id,

        "recency": int(
            row["Recency"]
        ),

        "frequency": int(
            row["Frequency"]
        ),

        "monetary": round(
            float(row["Monetary"]),
            2
        ),

        "segment": segment_name

    })


# ============================================================
# RFM SUMMARY
# ============================================================

@app.route("/api/rfm-summary")
def rfm_summary():

    return jsonify({

        "average_recency": round(
            float(rfm["Recency"].mean()),
            2
        ),

        "average_frequency": round(
            float(rfm["Frequency"].mean()),
            2
        ),

        "average_monetary": round(
            float(rfm["Monetary"].mean()),
            2
        ),

        "maximum_recency": int(
            rfm["Recency"].max()
        ),

        "maximum_frequency": int(
            rfm["Frequency"].max()
        ),

        "maximum_monetary": round(
            float(rfm["Monetary"].max()),
            2
        )

    })

# ============================================================
# PRODUCTS
# ============================================================

@app.route("/api/products", methods=["GET"])
def get_products():
    try:
        limit = int(request.args.get("limit", 20))

        pipeline = [
            {
                "$match": {
                    "StockCode": {
                        "$exists": True,
                        "$nin": [None, ""]
                    }
                }
            },
            {
                "$group": {
                    "_id": "$StockCode",

                    "quantity": {
                        "$sum": {
                            "$ifNull": ["$Quantity", 0]
                        }
                    },

                    "revenue": {
                        "$sum": {
                            "$multiply": [
                                {
                                    "$ifNull": [
                                        "$Quantity",
                                        0
                                    ]
                                },
                                {
                                    "$ifNull": [
                                        "$UnitPrice",
                                        0
                                    ]
                                }
                            ]
                        }
                    },

                    "transactions": {
                        "$sum": 1
                    }
                }
            },
            {
                "$sort": {
                    "revenue": -1
                }
            },
            {
                "$limit": limit
            },
            {
                "$project": {
                    "_id": 0,
                    "product": "$_id",
                    "quantity": 1,
                    "revenue": 1,
                    "transactions": 1
                }
            }
        ]

        products = list(
            transactions.aggregate(pipeline)
        )

        # Overall product statistics
        total_pipeline = [
            {
                "$match": {
                    "StockCode": {
                        "$exists": True,
                        "$nin": [None, ""]
                    }
                }
            },
            {
                "$group": {
                    "_id": None,

                    "products": {
                        "$addToSet": "$StockCode"
                    },

                    "quantity": {
                        "$sum": {
                            "$ifNull": [
                                "$Quantity",
                                0
                            ]
                        }
                    },

                    "revenue": {
                        "$sum": {
                            "$multiply": [
                                {
                                    "$ifNull": [
                                        "$Quantity",
                                        0
                                    ]
                                },
                                {
                                    "$ifNull": [
                                        "$UnitPrice",
                                        0
                                    ]
                                }
                            ]
                        }
                    },

                    "transactions": {
                        "$sum": 1
                    }
                }
            },
            {
                "$project": {
                    "_id": 0,
                    "products": {
                        "$size": "$products"
                    },
                    "quantity": 1,
                    "revenue": 1,
                    "transactions": 1
                }
            }
        ]

        total_result = list(
            transactions.aggregate(
                total_pipeline
            )
        )

        summary = (
            total_result[0]
            if total_result
            else {
                "products": 0,
                "quantity": 0,
                "revenue": 0,
                "transactions": 0
            }
        )

        return jsonify({
            "summary": summary,
            "products": products
        })

    except Exception as e:

        print(
            f"Products error: {e}"
        )

        return jsonify({
            "error": str(e)
        }), 500
    
# ============================================================
# RUN SERVER
# ============================================================

if __name__ == "__main__":

    print("=" * 60)
    print("CUSTOMER SEGMENTATION BACKEND API")
    print("=" * 60)

    print()
    print("MongoDB:")
    print("  mongodb://localhost:27017")

    print()
    print("Database:")
    print("  customer_segmentation")

    print()
    print("Collection:")
    print("  transactions")

    print()
    print("API:")
    print("  http://127.0.0.1:5000")

    print()
    print("Available endpoints:")
    print("  GET /")
    print("  GET /api/health")
    print("  GET /api/database")
    print("  GET /api/overview")
    print("  GET /api/monthly-revenue")
    print("  GET /api/segments")
    print("  GET /api/segment-revenue")
    print("  GET /api/segment-behavior")
    print("  GET /api/countries")
    print("  GET /api/top-customers")
    print("  GET /api/customer/<id>")
    print("  GET /api/rfm-summary")

    print()
    print("Starting server...")
    print("=" * 60)

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )