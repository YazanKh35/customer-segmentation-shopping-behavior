import { useEffect, useMemo, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

import {
  Users,
  PoundSterling,
  ShoppingCart,
  TrendingUp,
  Globe2,
} from "lucide-react";

import {
  getOverview,
  getMonthlyRevenue,
  getSegments,
  getSegmentBehavior,
  getCountries,
  getTopCustomers,
} from "../api";


/* ============================================================
   CONSTANTS
   ============================================================ */

const SEGMENT_COLORS = [
  "#6366f1",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#64748b",
];


/* ============================================================
   FORMATTERS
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


/* ============================================================
   DASHBOARD
   ============================================================ */

function Dashboard() {

  const [overview, setOverview] = useState(null);

  const [monthlyRevenue, setMonthlyRevenue] =
    useState([]);

  const [segments, setSegments] =
    useState([]);

  const [segmentBehavior, setSegmentBehavior] =
    useState([]);

  const [countries, setCountries] =
    useState([]);

  const [topCustomers, setTopCustomers] =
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


    async function loadDashboard() {

      try {

        setLoading(true);
        setError("");


        const [
          overviewRes,
          monthlyRes,
          segmentsRes,
          behaviorRes,
          countriesRes,
          customersRes,
        ] = await Promise.all([

          getOverview(),

          getMonthlyRevenue(),

          getSegments(),

          getSegmentBehavior(),

          getCountries(8),

          getTopCustomers(8),

        ]);


        if (!mounted) return;


        setOverview(
          overviewRes.data
        );


        setMonthlyRevenue(
          monthlyRes.data
        );


        setSegments(
          segmentsRes.data
        );


        setSegmentBehavior(
          behaviorRes.data
        );


        setCountries(
          countriesRes.data
        );


        setTopCustomers(
          customersRes.data
        );


      } catch (err) {

        console.error(err);


        if (mounted) {

          setError(
            "Unable to load dashboard data. Make sure the Flask backend and MongoDB are running."
          );

        }

      } finally {

        if (mounted) {

          setLoading(false);

        }

      }

    }


    loadDashboard();


    return () => {

      mounted = false;

    };

  }, []);


  /* ==========================================================
     CALCULATED DATA
     ========================================================== */

  const averageOrderValue = useMemo(() => {

    if (!overview?.orders) {

      return 0;

    }


    return (
      Number(overview.revenue || 0) /
      Number(overview.orders || 1)
    );

  }, [overview]);


  const segmentPerformance = useMemo(() => {

    return [...segmentBehavior]

      .sort(
        (a, b) =>
          Number(b.revenue || 0) -
          Number(a.revenue || 0)
      )

      .slice(0, 6);

  }, [segmentBehavior]);


  const countryData = useMemo(() => {

    return [...countries]

      .sort(
        (a, b) =>
          Number(b.revenue || 0) -
          Number(a.revenue || 0)
      )

      .slice(0, 8);

  }, [countries]);


  /* ==========================================================
     LOADING
     ========================================================== */

  if (loading) {

    return (

      <section className="dashboard">

        <div className="page-loading">

          Loading dashboard...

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

    <section className="dashboard">


      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="welcome">

        <div>

          <h2>
            Customer Overview
          </h2>

          <p>
            Monitor revenue, customers and
            shopping behavior across the business.
          </p>

        </div>


        <div className="dashboard-status">

          <span className="status-dot" />

          Live Analytics

        </div>

      </div>


      {/* =====================================================
          KPI CARDS
          ===================================================== */}

      <div className="kpi-grid">


        {/* TOTAL REVENUE */}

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
              overview?.revenue
            )}

          </h3>


          <span className="kpi-description">

            Total customer spending

          </span>

        </div>


        {/* TOTAL CUSTOMERS */}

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
              overview?.customers
            )}

          </h3>


          <span className="kpi-description">

            Customers analyzed

          </span>

        </div>


        {/* TOTAL ORDERS */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon purple">

              <ShoppingCart size={20} />

            </div>

          </div>


          <p>
            Total Orders
          </p>


          <h3>

            {formatNumber(
              overview?.orders
            )}

          </h3>


          <span className="kpi-description">

            Total purchase frequency

          </span>

        </div>


        {/* AVERAGE ORDER VALUE */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon orange">

              <TrendingUp size={20} />

            </div>

          </div>


          <p>
            Avg. Order Value
          </p>


          <h3>

            {formatCurrency(
              averageOrderValue
            )}

          </h3>


          <span className="kpi-description">

            Revenue per order

          </span>

        </div>


      </div>


      {/* =====================================================
          REVENUE + CUSTOMER SEGMENTS
          ===================================================== */}

      <div className="content-grid">


        {/* ===================================================
            REVENUE OVERVIEW
            =================================================== */}

        <div className="chart-card large">

          <div className="card-header">

            <div>

              <h3>
                Revenue Overview
              </h3>

              <p>
                Monthly revenue performance
              </p>

            </div>


            <span className="chart-label">
              GBP
            </span>

          </div>


          <div className="real-chart">

            <ResponsiveContainer
              width="100%"
              height={290}
            >

              <LineChart
                data={monthlyRevenue}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#252a35"
                  vertical={false}
                />


                <XAxis
                  dataKey="Period"
                  interval={0}
                  stroke="#626b7c"
                  tick={{
                    fontSize: 10,
                  }}
                />


                <YAxis
                  stroke="#626b7c"
                  tick={{
                    fontSize: 10,
                  }}
                  tickFormatter={
                    formatCompactCurrency
                  }
                />


                <Tooltip
                  contentStyle={{
                    background:
                      "#151922",

                    border:
                      "1px solid #303644",

                    borderRadius:
                      "8px",

                    color:
                      "#ffffff",
                  }}

                  labelStyle={{
                    color:
                      "#9aa2b3",
                  }}

                  formatter={(value) => [

                    formatCurrency(value),

                    "Revenue",

                  ]}

                />


                <Line
                  type="monotone"
                  dataKey="Revenue"
                  stroke="#7c83ff"
                  strokeWidth={3}
                  dot={{
                    r: 3,
                    fill: "#7c83ff",
                  }}
                  activeDot={{
                    r: 6,
                  }}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* ===================================================
            CUSTOMER SEGMENTS
            =================================================== */}

        <div className="chart-card">

          <div className="card-header">

            <div>

              <h3>
                Customer Segments
              </h3>

              <p>
                Customer distribution
              </p>

            </div>

          </div>


          <div className="real-chart">

            <ResponsiveContainer
              width="100%"
              height={250}
            >

              <PieChart>

                <Pie
                  data={segments}
                  dataKey="customers"
                  nameKey="segment"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                  innerRadius={52}
                  paddingAngle={3}
                >

                  {segments.map(
                    (_, index) => (

                      <Cell
                        key={index}
                        fill={
                          SEGMENT_COLORS[
                            index %
                            SEGMENT_COLORS.length
                          ]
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


          <div className="legend-list">

            {segments.map(
              (segment, index) => (

                <div
                  className="legend-item"
                  key={
                    segment.segment
                  }
                >

                  <span>

                    <i
                      style={{
                        background:
                          SEGMENT_COLORS[
                            index %
                            SEGMENT_COLORS.length
                          ],
                      }}
                    />

                    {segment.segment}

                  </span>


                  <strong>

                    {formatNumber(
                      segment.customers
                    )}

                  </strong>

                </div>

              )
            )}

          </div>

        </div>

      </div>


      {/* =====================================================
          COUNTRY + SEGMENT PERFORMANCE
          ===================================================== */}

      <div className="content-grid">


        {/* ===================================================
            REVENUE BY COUNTRY
            =================================================== */}

        <div className="chart-card">

          <div className="card-header">

            <div>

              <h3>
                Revenue by Country
              </h3>

              <p>
                Top markets by revenue
              </p>

            </div>


            <Globe2
              size={17}
              color="#687183"
            />

          </div>


          <div className="real-chart">

            <ResponsiveContainer
              width="100%"
              height={300}
            >

              <BarChart
                data={countryData}
                layout="vertical"
                margin={{
                  left: 10,
                  right: 20,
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
                  dataKey="country"
                  stroke="#626b7c"
                  tick={{
                    fontSize: 9,
                  }}
                  width={90}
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
                  fill="#22c55e"
                  radius={[
                    0,
                    5,
                    5,
                    0,
                  ]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* ===================================================
            SEGMENT PERFORMANCE
            =================================================== */}

        <div className="chart-card">

          <div className="card-header">

            <div>

              <h3>
                Segment Performance
              </h3>

              <p>
                Revenue contribution
              </p>

            </div>

          </div>


          <div className="real-chart">

            <ResponsiveContainer
              width="100%"
              height={300}
            >

              <BarChart
                data={
                  segmentPerformance
                }
                layout="vertical"
                margin={{
                  left: 5,
                  right: 15,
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
                  tick={{
                    fontSize: 9,
                  }}
                  width={90}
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
                  fill="#7c83ff"
                  radius={[
                    0,
                    5,
                    5,
                    0,
                  ]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

      </div>


      {/* =====================================================
          TOP CUSTOMERS
          ===================================================== */}

      <div className="table-card">

        <div className="card-header">

          <div>

            <h3>
              Top Customers
            </h3>

            <p>
              Highest spending customers
            </p>

          </div>

        </div>


        <div className="table">


          {/* TABLE HEADER */}

          <div className="table-row table-head">

            <span>
              Customer
            </span>

            <span>
              Segment
            </span>

            <span>
              Frequency
            </span>

            <span>
              Spending
            </span>

          </div>


          {/* TABLE ROWS */}

          {topCustomers.map(
            (customer) => (

              <div
                className="table-row"
                key={
                  customer.customer_id
                }
              >


                {/* CUSTOMER */}

                <div className="customer-cell">

                  <div className="customer-avatar">

                    {String(
                      customer.customer_id
                    ).slice(-2)}

                  </div>


                  <span>

                    Customer{" "}

                    {customer.customer_id}

                  </span>

                </div>


                {/* SEGMENT */}

                {/* SEGMENT */}

<span
  className={`customer-segment ${
    customer.segment
      ?.toLowerCase()
      .replace(/\s+/g, "-")
  }`}
>
  {customer.segment}
</span>


                {/* FREQUENCY */}

                <span>

                  {formatNumber(
                    customer.frequency
                  )}

                </span>


                {/* SPENDING */}

                <strong>

                  {formatCurrency(
                    customer.monetary
                  )}

                </strong>


              </div>

            )
          )}

        </div>

      </div>


    </section>

  );

}


export default Dashboard;