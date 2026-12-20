from pymongo import MongoClient


# ============================================================
# 1. CONNECT TO MONGODB
# ============================================================

client = MongoClient("mongodb://localhost:27017/")

db = client["customer_segmentation"]
collection = db["transactions"]


print("=" * 60)
print("CUSTOMER SHOPPING BEHAVIOR ANALYSIS")
print("=" * 60)


# ============================================================
# 2. TOTAL TRANSACTIONS
# ============================================================

total_transactions = collection.count_documents({})

print(f"\nTotal Transactions: {total_transactions:,}")


# ============================================================
# 3. TOTAL CUSTOMERS
# ============================================================

total_customers = len(
    collection.distinct("CustomerID")
)

print(f"Total Customers: {total_customers:,}")


# ============================================================
# 4. TOTAL PRODUCTS
# ============================================================

total_products = len(
    collection.distinct("StockCode")
)

print(f"Total Products: {total_products:,}")


# ============================================================
# 5. TOTAL REVENUE
# ============================================================

revenue_result = list(
    collection.aggregate([
        {
            "$group": {
                "_id": None,
                "total_revenue": {
                    "$sum": "$TotalAmount"
                }
            }
        }
    ])
)

total_revenue = revenue_result[0]["total_revenue"]

print(f"Total Revenue: £{total_revenue:,.2f}")


# ============================================================
# 6. AVERAGE TRANSACTION VALUE
# ============================================================

average_result = list(
    collection.aggregate([
        {
            "$group": {
                "_id": None,
                "average_transaction": {
                    "$avg": "$TotalAmount"
                }
            }
        }
    ])
)

average_transaction = average_result[0]["average_transaction"]

print(
    f"Average Transaction Value: "
    f"£{average_transaction:,.2f}"
)


# ============================================================
# 7. TOP 10 COUNTRIES BY REVENUE
# ============================================================

print("\n" + "=" * 60)
print("TOP 10 COUNTRIES BY REVENUE")
print("=" * 60)

country_results = collection.aggregate([
    {
        "$group": {
            "_id": "$Country",
            "revenue": {
                "$sum": "$TotalAmount"
            }
        }
    },
    {
        "$sort": {
            "revenue": -1
        }
    },
    {
        "$limit": 10
    }
])

for i, country in enumerate(country_results, start=1):

    print(
        f"{i:2}. "
        f"{country['_id']:<25} "
        f"£{country['revenue']:,.2f}"
    )


# ============================================================
# 8. TOP 10 PRODUCTS BY REVENUE
# ============================================================

print("\n" + "=" * 60)
print("TOP 10 PRODUCTS BY REVENUE")
print("=" * 60)

product_results = collection.aggregate([
    {
        "$group": {
            "_id": "$StockCode",
            "description": {
                "$first": "$Description"
            },
            "revenue": {
                "$sum": "$TotalAmount"
            }
        }
    },
    {
        "$sort": {
            "revenue": -1
        }
    },
    {
        "$limit": 10
    }
])

for i, product in enumerate(product_results, start=1):

    description = product["description"]

    if len(description) > 40:
        description = description[:40] + "..."

    print(
        f"{i:2}. "
        f"{description:<43} "
        f"£{product['revenue']:,.2f}"
    )


# ============================================================
# 9. TOP 10 CUSTOMERS BY SPENDING
# ============================================================

print("\n" + "=" * 60)
print("TOP 10 CUSTOMERS BY SPENDING")
print("=" * 60)

customer_results = collection.aggregate([
    {
        "$group": {
            "_id": "$CustomerID",
            "total_spending": {
                "$sum": "$TotalAmount"
            },
            "transactions": {
                "$sum": 1
            }
        }
    },
    {
        "$sort": {
            "total_spending": -1
        }
    },
    {
        "$limit": 10
    }
])

for i, customer in enumerate(customer_results, start=1):

    print(
        f"{i:2}. "
        f"Customer {int(customer['_id'])} | "
        f"Spending: £{customer['total_spending']:,.2f} | "
        f"Transactions: {customer['transactions']:,}"
    )


# ============================================================
# 10. CLOSE CONNECTION
# ============================================================

client.close()

print("\n" + "=" * 60)
print("ANALYSIS COMPLETED")
print("=" * 60)