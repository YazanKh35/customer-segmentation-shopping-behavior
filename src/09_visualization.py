import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

# ============================================================
# STEP 09 — DATA VISUALIZATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
OUTPUT_DIR = BASE_DIR / "dashboard" / "charts"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

sns.set_theme(style="whitegrid")

print("=" * 60)
print("DATA VISUALIZATION")
print("=" * 60)


# ============================================================
# 1. LOAD DATA
# ============================================================

monthly = pd.read_csv(DATA_DIR / "monthly_behavior.csv")
country = pd.read_csv(DATA_DIR / "country_behavior.csv")
segments = pd.read_csv(DATA_DIR / "customer_segments.csv")
rfm = pd.read_csv(DATA_DIR / "rfm_customers.csv")

print("\nData loaded successfully.")


# ============================================================
# 2. MONTHLY REVENUE TREND
# ============================================================

print("\nCreating monthly revenue chart...")

monthly["Period"] = pd.to_datetime(
    monthly["Period"].astype(str) + "-01"
)

plt.figure(figsize=(12, 6))

plt.plot(
    monthly["Period"],
    monthly["Revenue"],
    marker="o",
    linewidth=2
)

plt.title("Monthly Revenue Trend")
plt.xlabel("Month")
plt.ylabel("Revenue (£)")
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "monthly_revenue.png",
    dpi=150
)

plt.close()


# ============================================================
# 3. MONTHLY QUANTITY
# ============================================================

print("Creating monthly quantity chart...")

plt.figure(figsize=(12, 6))

plt.bar(
    monthly["Period"].dt.strftime("%Y-%m"),
    monthly["Quantity"]
)

plt.title("Monthly Product Quantity")
plt.xlabel("Month")
plt.ylabel("Quantity")
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "monthly_quantity.png",
    dpi=150
)

plt.close()


# ============================================================
# 4. TOP 10 COUNTRIES BY REVENUE
# ============================================================

print("Creating country revenue chart...")

top_countries = country.head(10).copy()
top_countries = top_countries.sort_values("Revenue")

plt.figure(figsize=(10, 6))

plt.barh(
    top_countries["Country"],
    top_countries["Revenue"]
)

plt.title("Top 10 Countries by Revenue")
plt.xlabel("Revenue (£)")
plt.ylabel("Country")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "top_countries_revenue.png",
    dpi=150
)

plt.close()


# ============================================================
# 5. CUSTOMER SEGMENT DISTRIBUTION
# ============================================================

print("Creating customer segment chart...")

segment_counts = (
    segments["Segment"]
    .value_counts()
)

plt.figure(figsize=(9, 6))

plt.bar(
    segment_counts.index,
    segment_counts.values
)

plt.title("Customer Segment Distribution")
plt.xlabel("Customer Segment")
plt.ylabel("Number of Customers")
plt.xticks(rotation=30)
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "customer_segments.png",
    dpi=150
)

plt.close()


# ============================================================
# 6. REVENUE BY CUSTOMER SEGMENT
# ============================================================

print("Creating segment revenue chart...")

segment_revenue = (
    segments.groupby("Segment")["Monetary"]
    .sum()
    .sort_values(ascending=False)
)

plt.figure(figsize=(10, 6))

plt.bar(
    segment_revenue.index,
    segment_revenue.values
)

plt.title("Revenue by Customer Segment")
plt.xlabel("Customer Segment")
plt.ylabel("Revenue (£)")
plt.xticks(rotation=30)
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "segment_revenue.png",
    dpi=150
)

plt.close()


# ============================================================
# 7. RECENCY DISTRIBUTION
# ============================================================

print("Creating recency distribution...")

plt.figure(figsize=(10, 6))

plt.hist(
    rfm["Recency"],
    bins=30
)

plt.title("Customer Recency Distribution")
plt.xlabel("Recency (Days)")
plt.ylabel("Number of Customers")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "recency_distribution.png",
    dpi=150
)

plt.close()


# ============================================================
# 8. FREQUENCY DISTRIBUTION
# ============================================================

print("Creating frequency distribution...")

plt.figure(figsize=(10, 6))

plt.hist(
    rfm["Frequency"],
    bins=30
)

plt.title("Customer Purchase Frequency")
plt.xlabel("Number of Orders")
plt.ylabel("Number of Customers")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "frequency_distribution.png",
    dpi=150
)

plt.close()


# ============================================================
# 9. MONETARY DISTRIBUTION
# ============================================================

print("Creating monetary distribution...")

plt.figure(figsize=(10, 6))

plt.hist(
    rfm["Monetary"],
    bins=30
)

plt.title("Customer Spending Distribution")
plt.xlabel("Total Spending (£)")
plt.ylabel("Number of Customers")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "monetary_distribution.png",
    dpi=150
)

plt.close()


# ============================================================
# 10. RFM SCORE DISTRIBUTION
# ============================================================

print("Creating RFM score chart...")

# RFM_Score may not exist in rfm_customers.csv,
# so calculate it here if necessary.

if "RFM_Score" not in rfm.columns:

    # Recency:
    # Lower number of days = better score
    rfm["R_Score"] = pd.qcut(
        rfm["Recency"],
        5,
        labels=[5, 4, 3, 2, 1]
    ).astype(int)

    # Frequency:
    # Higher frequency = better score
    rfm["F_Score"] = pd.qcut(
        rfm["Frequency"].rank(method="first"),
        5,
        labels=[1, 2, 3, 4, 5]
    ).astype(int)

    # Monetary:
    # Higher spending = better score
    rfm["M_Score"] = pd.qcut(
        rfm["Monetary"].rank(method="first"),
        5,
        labels=[1, 2, 3, 4, 5]
    ).astype(int)

    # Final RFM Score
    rfm["RFM_Score"] = (
        rfm["R_Score"]
        + rfm["F_Score"]
        + rfm["M_Score"]
    )


plt.figure(figsize=(10, 6))

rfm["RFM_Score"].value_counts().sort_index().plot(
    kind="bar"
)

plt.title("RFM Score Distribution")
plt.xlabel("RFM Score")
plt.ylabel("Number of Customers")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "rfm_score_distribution.png",
    dpi=150
)

plt.close()


# ============================================================
# 11. SUMMARY
# ============================================================

print("\n" + "=" * 60)
print("VISUALIZATION COMPLETED")
print("=" * 60)

print("\nCharts saved in:")
print(OUTPUT_DIR)

print("\nGenerated charts:")

for file in sorted(OUTPUT_DIR.glob("*.png")):
    print(f"  - {file.name}")

print("\n" + "=" * 60)