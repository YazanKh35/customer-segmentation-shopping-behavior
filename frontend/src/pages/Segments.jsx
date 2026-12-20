import { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  Users,
  PoundSterling,
  ShoppingCart,
  Package,
  TrendingUp,
} from "lucide-react";

import {
  getSegments,
  getSegmentRevenue,
  getSegmentBehavior,
} from "../api";


/* ============================================================
   CONSTANTS
   ============================================================ */

const SEGMENT_COLORS = {
  "High Value": "#6366f1",
  "Loyal": "#22c55e",
  "At Risk": "#f59e0b",
  "Potential Loyal": "#34d399",
  "Inactive": "#64748b",
  "Regular": "#60a5fa",
};


/* ============================================================
   HELPERS
   ============================================================ */

function formatCurrency(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}


function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(
    Number(value) || 0
  );
}


function formatCompactCurrency(value) {
  const number = Number(value) || 0;

  if (number >= 1000000) {
    return `£${(number / 1000000).toFixed(1)}M`;
  }

  if (number >= 1000) {
    return `£${(number / 1000).toFixed(0)}K`;
  }

  return `£${number.toFixed(0)}`;
}


function getSegmentColor(segment) {
  return (
    SEGMENT_COLORS[segment] ||
    "#7c83ff"
  );
}


function getSegmentClass(segment) {
  return (
    segment
      ?.toLowerCase()
      .replace(/\s+/g, "-") ||
    "unknown"
  );
}


/* ============================================================
   COMPONENT
   ============================================================ */

function Segments() {

  const [segments, setSegments] =
    useState([]);

  const [segmentRevenue, setSegmentRevenue] =
    useState([]);

  const [segmentBehavior, setSegmentBehavior] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  /* ==========================================================
     LOAD DATA
     ========================================================== */

  useEffect(() => {

    let mounted = true;


    async function loadSegments() {

      try {

        setLoading(true);
        setError("");


        const [
          segmentsRes,
          revenueRes,
          behaviorRes,
        ] = await Promise.all([

          getSegments(),

          getSegmentRevenue(),

          getSegmentBehavior(),

        ]);


        if (!mounted) return;


        setSegments(
          segmentsRes.data
        );

        setSegmentRevenue(
          revenueRes.data
        );

        setSegmentBehavior(
          behaviorRes.data
        );


      } catch (err) {

        console.error(err);


        if (mounted) {

          setError(
            "Unable to load segment analytics."
          );

        }

      } finally {

        if (mounted) {

          setLoading(false);

        }

      }

    }


    loadSegments();


    return () => {

      mounted = false;

    };

  }, []);


  /* ==========================================================
     SUMMARY
     ========================================================== */

  const summary = useMemo(() => {

    const customers =
      segmentBehavior.reduce(
        (sum, item) =>
          sum +
          Number(
            item.customers || 0
          ),
        0
      );


    const revenue =
      segmentBehavior.reduce(
        (sum, item) =>
          sum +
          Number(
            item.revenue || 0
          ),
        0
      );


    const transactions =
      segmentBehavior.reduce(
        (sum, item) =>
          sum +
          Number(
            item.transactions || 0
          ),
        0
      );


    const products =
      segmentBehavior.reduce(
        (sum, item) =>
          sum +
          Number(
            item.unique_products || 0
          ),
        0
      );


    return {
      customers,
      revenue,
      transactions,
      products,
    };

  }, [segmentBehavior]);


  /* ==========================================================
     MERGED SEGMENT DATA
     ========================================================== */

  const mergedSegments = useMemo(() => {

    return segmentBehavior.map(
      (item) => {

        const revenueData =
          segmentRevenue.find(
            (row) =>
              row.segment ===
              item.segment
          );


        return {

          ...item,

          revenue:
            Number(
              revenueData?.revenue ??
              item.revenue ??
              0
            ),

        };

      }
    );

  }, [
    segmentBehavior,
    segmentRevenue,
  ]);


  /* ==========================================================
     SORTED DATA
     ========================================================== */

  const sortedSegments = useMemo(() => {

    return [...mergedSegments].sort(
      (a, b) =>
        Number(b.revenue || 0) -
        Number(a.revenue || 0)
    );

  }, [mergedSegments]);


  /* ==========================================================
     TOP SEGMENT
     ========================================================== */

  const topSegment =
    sortedSegments[0];


  /* ==========================================================
     REVENUE CHART
     ========================================================== */

  const revenueChartData =
    useMemo(() => {

      return sortedSegments.map(
        (item) => ({

          segment: item.segment,

          revenue:
            Number(
              item.revenue || 0
            ),

        })
      );

    }, [sortedSegments]);


  /* ==========================================================
     CUSTOMER CHART
     ========================================================== */

  const customerChartData =
    useMemo(() => {

      return segments.map(
        (item) => ({

          segment:
            item.segment,

          customers:
            Number(
              item.customers || 0
            ),

        })
      );

    }, [segments]);


  /* ==========================================================
     LOADING
     ========================================================== */

  if (loading) {

    return (

      <section className="dashboard">

        <div className="page-loading">

          Loading segment analytics...

        </div>

      </section>

    );

  }


  /* ==========================================================
     ERROR
     ========================================================== */

  if (error) {

    return (

      <section className="dashboard">

        <div className="page-loading error-text">

          {error}

        </div>

      </section>

    );

  }


  /* ==========================================================
     PAGE
     ========================================================== */

  return (

    <section className="dashboard segments-page">


      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="welcome">

        <div>

          <h2>
            Customer Segments
          </h2>

          <p>
            Analyze customer groups by
            value, frequency and behavior.
          </p>

        </div>


        <div className="dashboard-status">

          <span className="status-dot" />

          Segment Analytics

        </div>

      </div>


      {/* =====================================================
          KPI CARDS
          ===================================================== */}

      <div className="kpi-grid">


        {/* CUSTOMERS */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon blue">

              <Users size={20} />

            </div>

          </div>


          <p>
            Total Customers
          </p>


          <h3>
            {formatNumber(
              summary.customers
            )}
          </h3>


          <span className="kpi-description">
            Across all segments
          </span>

        </div>


        {/* REVENUE */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon green">

              <PoundSterling size={20} />

            </div>

          </div>


          <p>
            Total Revenue
          </p>


          <h3>
            {formatCurrency(
              summary.revenue
            )}
          </h3>


          <span className="kpi-description">
            Combined segment value
          </span>

        </div>


        {/* TRANSACTIONS */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon purple">

              <ShoppingCart size={20} />

            </div>

          </div>


          <p>
            Transactions
          </p>


          <h3>
            {formatNumber(
              summary.transactions
            )}
          </h3>


          <span className="kpi-description">
            Total transactions
          </span>

        </div>


        {/* SEGMENTS */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon orange">

              <TrendingUp size={20} />

            </div>

          </div>


          <p>
            Active Segments
          </p>


          <h3>
            {formatNumber(
              segments.length
            )}
          </h3>


          <span className="kpi-description">

            {topSegment
              ? `${topSegment.segment} has highest revenue`
              : "Customer classification"}

          </span>

        </div>

      </div>


      {/* =====================================================
          SEGMENT CARDS
          ===================================================== */}

      <div className="segment-grid">

        {sortedSegments.map(
          (segment) => {

            const customerShare =
              summary.customers > 0
                ? (
                    Number(
                      segment.customers
                    ) /
                    summary.customers
                  ) *
                  100
                : 0;


            const revenueShare =
              summary.revenue > 0
                ? (
                    Number(
                      segment.revenue
                    ) /
                    summary.revenue
                  ) *
                  100
                : 0;


            return (

              <div
                className="segment-card-new"
                key={segment.segment}
              >


                {/* HEADER */}

                <div className="segment-card-header">

                  <span
                    className={`customer-segment ${getSegmentClass(
                      segment.segment
                    )}`}
                  >

                    {segment.segment}

                  </span>


                  <div
                    className="segment-color-dot"
                    style={{
                      background:
                        getSegmentColor(
                          segment.segment
                        ),
                    }}
                  />

                </div>


                {/* REVENUE */}

                <strong className="segment-main-value">

                  {formatCurrency(
                    segment.revenue
                  )}

                </strong>


                <span className="segment-main-label">

                  Revenue

                </span>


                {/* METRICS */}

                <div className="segment-metrics">

                  <div>

                    <span>
                      Customers
                    </span>

                    <strong>
                      {formatNumber(
                        segment.customers
                      )}
                    </strong>

                  </div>


                  <div>

                    <span>
                      Transactions
                    </span>

                    <strong>
                      {formatNumber(
                        segment.transactions
                      )}
                    </strong>

                  </div>


                  <div>

                    <span>
                      Products
                    </span>

                    <strong>
                      {formatNumber(
                        segment.unique_products
                      )}
                    </strong>

                  </div>

                </div>


                {/* CUSTOMER SHARE */}

                <div className="segment-share">

                  <div className="share-header">

                    <span>
                      Customer share
                    </span>

                    <strong>
                      {customerShare.toFixed(1)}%
                    </strong>

                  </div>


                  <div className="share-bar">

                    <div
                      style={{
                        width:
                          `${customerShare}%`,
                        background:
                          getSegmentColor(
                            segment.segment
                          ),
                      }}
                    />

                  </div>

                </div>


                {/* REVENUE SHARE */}

                <div className="segment-share">

                  <div className="share-header">

                    <span>
                      Revenue share
                    </span>

                    <strong>
                      {revenueShare.toFixed(1)}%
                    </strong>

                  </div>


                  <div className="share-bar">

                    <div
                      style={{
                        width:
                          `${revenueShare}%`,
                        background:
                          getSegmentColor(
                            segment.segment
                          ),
                      }}
                    />

                  </div>

                </div>

              </div>

            );

          }
        )}

      </div>


      {/* =====================================================
          CHARTS
          ===================================================== */}

      <div className="content-grid">


        {/* ===================================================
            REVENUE BY SEGMENT
            =================================================== */}

        <div className="chart-card large">

          <div className="card-header">

            <div>

              <h3>
                Revenue by Segment
              </h3>

              <p>
                Total monetary value generated
                by each customer group
              </p>

            </div>


            <span className="chart-label">
              GBP
            </span>

          </div>


          <div className="real-chart">

            <ResponsiveContainer
              width="100%"
              height={340}
            >

              <BarChart
                data={
                  revenueChartData
                }
                layout="vertical"
                margin={{
                  left: 10,
                  right: 25,
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#252a35"
                  horizontal={false}
                />


                <XAxis
                  type="number"
                  stroke="#626b7c"
                  tick={{
                    fontSize: 9,
                  }}
                  tickFormatter={
                    formatCompactCurrency
                  }
                />


                <YAxis
                  type="category"
                  dataKey="segment"
                  stroke="#626b7c"
                  width={95}
                  tick={{
                    fontSize: 9,
                  }}
                />


                <Tooltip
                  contentStyle={{
                    background:
                      "#151922",

                    border:
                      "1px solid #303644",

                    borderRadius:
                      "8px",
                  }}

                  formatter={(value) => [

                    formatCurrency(value),

                    "Revenue",

                  ]}

                />


                <Bar
                  dataKey="revenue"
                  radius={[
                    0,
                    5,
                    5,
                    0,
                  ]}
                >

                  {revenueChartData.map(
                    (item) => (

                      <Cell
                        key={
                          item.segment
                        }
                        fill={
                          getSegmentColor(
                            item.segment
                          )
                        }
                      />

                    )
                  )}

                </Bar>

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* ===================================================
            CUSTOMER DISTRIBUTION
            =================================================== */}

        <div className="chart-card">

          <div className="card-header">

            <div>

              <h3>
                Customer Distribution
              </h3>

              <p>
                Share of customers by segment
              </p>

            </div>

          </div>


          <div className="real-chart">

            <ResponsiveContainer
              width="100%"
              height={260}
            >

              <PieChart>

                <Pie
                  data={
                    customerChartData
                  }
                  dataKey="customers"
                  nameKey="segment"
                  cx="50%"
                  cy="50%"
                  outerRadius={88}
                  innerRadius={57}
                  paddingAngle={3}
                >

                  {customerChartData.map(
                    (item) => (

                      <Cell
                        key={
                          item.segment
                        }
                        fill={
                          getSegmentColor(
                            item.segment
                          )
                        }
                      />

                    )
                  )}

                </Pie>


                <Tooltip
                  contentStyle={{
                    background:
                      "#151922",

                    border:
                      "1px solid #303644",

                    borderRadius:
                      "8px",
                  }}
                />

              </PieChart>

            </ResponsiveContainer>

          </div>


          <div className="segment-legend">

            {customerChartData.map(
              (item) => (

                <div
                  className="segment-legend-row"
                  key={
                    item.segment
                  }
                >

                  <span>

                    <i
                      style={{
                        background:
                          getSegmentColor(
                            item.segment
                          ),
                      }}
                    />

                    {item.segment}

                  </span>


                  <strong>

                    {formatNumber(
                      item.customers
                    )}

                  </strong>

                </div>

              )
            )}

          </div>

        </div>

      </div>


      {/* =====================================================
          BEHAVIOR TABLE
          ===================================================== */}

      <div className="table-card">

        <div className="card-header">

          <div>

            <h3>
              Segment Behavior
            </h3>

            <p>
              Detailed comparison of customer
              activity across segments
            </p>

          </div>

        </div>


        <div className="table segment-table">


          {/* HEADER */}

          <div className="segment-table-row segment-table-head">

            <span>
              Segment
            </span>

            <span>
              Customers
            </span>

            <span>
              Revenue
            </span>

            <span>
              Transactions
            </span>

            <span>
              Quantity
            </span>

            <span>
              Products
            </span>

          </div>


          {/* ROWS */}

          {sortedSegments.map(
            (segment) => (

              <div
                className="segment-table-row"
                key={
                  segment.segment
                }
              >


                {/* SEGMENT */}

                <span
                  className={`customer-segment ${getSegmentClass(
                    segment.segment
                  )}`}
                >

                  {segment.segment}

                </span>


                {/* CUSTOMERS */}

                <strong>

                  {formatNumber(
                    segment.customers
                  )}

                </strong>


                {/* REVENUE */}

                <strong>

                  {formatCurrency(
                    segment.revenue
                  )}

                </strong>


                {/* TRANSACTIONS */}

                <span>

                  {formatNumber(
                    segment.transactions
                  )}

                </span>


                {/* QUANTITY */}

                <span>

                  {formatNumber(
                    segment.quantity
                  )}

                </span>


                {/* PRODUCTS */}

                <span>

                  {formatNumber(
                    segment.unique_products
                  )}

                </span>

              </div>

            )
          )}

        </div>

      </div>


    </section>

  );
}


export default Segments;