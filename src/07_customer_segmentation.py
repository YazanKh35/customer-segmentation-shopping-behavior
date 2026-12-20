import pandas as pd
from pathlib import Path


# ============================================================
# 1. PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

INPUT_FILE = BASE_DIR / "data" / "rfm_customers.csv"
OUTPUT_FILE = BASE_DIR / "data" / "customer_segments.csv"


# ============================================================
# 2. LOAD RFM DATA
# ============================================================

print("=" * 60)
print("CUSTOMER SEGMENTATION")
print("=" * 60)

rfm = pd.read_csv(INPUT_FILE)

print(f"\nCustomers loaded: {len(rfm):,}")


# ============================================================
# 3. CREATE RFM SCORES
# ============================================================

# Recency:
# Lower value = better customer activity
rfm["R_Score"] = pd.qcut(
    rfm["Recency"],
    q=5,
    labels=[5, 4, 3, 2, 1],
    duplicates="drop"
).astype(int)


# Frequency:
# Higher value = better
rfm["F_Score"] = pd.qcut(
    rfm["Frequency"].rank(method="first"),
    q=5,
    labels=[1, 2, 3, 4, 5]
).astype(int)


# Monetary:
# Higher value = better
rfm["M_Score"] = pd.qcut(
    rfm["Monetary"].rank(method="first"),
    q=5,
    labels=[1, 2, 3, 4, 5]
).astype(int)


# ============================================================
# 4. CALCULATE RFM SCORE
# ============================================================

rfm["RFM_Score"] = (
    rfm["R_Score"]
    + rfm["F_Score"]
    + rfm["M_Score"]
)


# ============================================================
# 5. CUSTOMER SEGMENTATION
# ============================================================

def assign_segment(row):

    r = row["R_Score"]
    f = row["F_Score"]
    m = row["M_Score"]

    # High-value customers
    if r >= 4 and f >= 4 and m >= 4:
        return "High Value"

    # Loyal customers
    elif f >= 4 and m >= 3:
        return "Loyal"

    # Recently active customers with potential
    elif r >= 4 and f >= 2:
        return "Potential Loyal"

    # Customers with moderate activity
    elif r >= 3 and f >= 2 and m >= 2:
        return "Regular"

    # Customers who were valuable but are becoming inactive
    elif r <= 2 and (f >= 3 or m >= 3):
        return "At Risk"

    # Low activity / inactive
    else:
        return "Inactive"


rfm["Segment"] = rfm.apply(
    assign_segment,
    axis=1
)


# ============================================================
# 6. DISPLAY SEGMENT DISTRIBUTION
# ============================================================

print("\n" + "=" * 60)
print("CUSTOMER SEGMENTS")
print("=" * 60)

segment_counts = (
    rfm["Segment"]
    .value_counts()
)

for segment, count in segment_counts.items():

    percentage = (
        count / len(rfm) * 100
    )

    print(
        f"{segment:<20} "
        f"{count:>6,} customers "
        f"({percentage:.2f}%)"
    )


# ============================================================
# 7. SEGMENT BUSINESS SUMMARY
# ============================================================

print("\n" + "=" * 60)
print("SEGMENT BUSINESS SUMMARY")
print("=" * 60)

segment_summary = (
    rfm
    .groupby("Segment")
    .agg(
        Customers=("CustomerID", "count"),
        Average_Recency=("Recency", "mean"),
        Average_Frequency=("Frequency", "mean"),
        Total_Revenue=("Monetary", "sum"),
        Average_Spending=("Monetary", "mean")
    )
    .sort_values(
        "Total_Revenue",
        ascending=False
    )
)

print(
    segment_summary.to_string(
        float_format=lambda x: f"{x:,.2f}"
    )
)


# ============================================================
# 8. TOP HIGH-VALUE CUSTOMERS
# ============================================================

print("\n" + "=" * 60)
print("TOP 10 HIGH-VALUE CUSTOMERS")
print("=" * 60)

top_customers = (
    rfm[
        rfm["Segment"] == "High Value"
    ]
    .sort_values(
        "Monetary",
        ascending=False
    )
    .head(10)
)

print(
    top_customers[
        [
            "CustomerID",
            "Recency",
            "Frequency",
            "Monetary",
            "RFM_Score",
            "Segment"
        ]
    ].to_string(index=False)
)


# ============================================================
# 9. SAVE RESULTS
# ============================================================

rfm.to_csv(
    OUTPUT_FILE,
    index=False
)

print(f"\nSaved segmentation data to:")
print(OUTPUT_FILE)


# ============================================================
# 10. COMPLETED
# ============================================================

print("\n" + "=" * 60)
print("CUSTOMER SEGMENTATION COMPLETED")
print("=" * 60)