import { useEffect, useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import {
  Activity,
  Users,
  DollarSign,
  ShoppingCart,
} from "lucide-react";

import {
  getMonthlyRevenue,
  getRFMSummary,
  getSegmentRevenue,
  getSegments,
  getSegmentBehavior,
} from "../api";


function Analytics() {

  const [monthly, setMonthly] = useState([]);
  const [rfm, setRfm] = useState(null);
  const [segmentRevenue, setSegmentRevenue] = useState([]);
  const [segments, setSegments] = useState([]);
  const [behavior, setBehavior] = useState([]);

  const [loading, setLoading] = useState(true);


  // ============================================================
  // LOAD ANALYTICS DATA
  // ============================================================

  useEffect(() => {

    const loadAnalytics = async () => {

      try {

        setLoading(true);

        const [
          monthlyResponse,
          rfmResponse,
          revenueResponse,
          segmentsResponse,
          behaviorResponse,
        ] = await Promise.all([

          getMonthlyRevenue(),

          getRFMSummary(),

          getSegmentRevenue(),

          getSegments(),

          getSegmentBehavior(),

        ]);


        setMonthly(
          monthlyResponse.data || []
        );

        setRfm(
          rfmResponse.data || null
        );

        setSegmentRevenue(
          revenueResponse.data || []
        );

        setSegments(
          segmentsResponse.data || []
        );

        setBehavior(
          behaviorResponse.data || []
        );

      } catch (error) {

        console.error(
          "Error loading analytics:",
          error
        );

      } finally {

        setLoading(false);

      }

    };


    loadAnalytics();

  }, []);


  // ============================================================
  // FORMATTERS
  // ============================================================

  const formatNumber = (value) =>

    Number(value || 0).toLocaleString();


  const formatCurrency = (value) =>

    `£${Number(value || 0).toLocaleString(
      undefined,
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;


  // ============================================================
  // SEGMENT COLORS
  // ============================================================

  const segmentColors = [
    "#7c83ff",
    "#22c55e",
    "#c084fc",
    "#fb923c",
    "#38bdf8",
    "#f43f5e",
  ];


  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {

    return (

      <section className="dashboard analytics-page">

        <div className="analytics-loading">

          Loading analytics...

        </div>

      </section>

    );

  }


  return (

    <section className="dashboard analytics-page">


      {/* ========================================================
          HEADER
          ======================================================== */}

      <div className="welcome">

        <div>

          <h2>
            Analytics
          </h2>

          <p>
            Detailed customer behavior and RFM analysis.
          </p>

        </div>

      </div>


      {/* ========================================================
          RFM CARDS
          ======================================================== */}

      {rfm && (

        <div className="analytics-kpi-grid">


          <div className="analytics-kpi-card">

            <div className="analytics-kpi-icon blue">

              <Activity size={20} />

            </div>

            <div>

              <span>
                Average Recency
              </span>

              <strong>
                {formatNumber(
                  rfm.average_recency
                )} days
              </strong>

            </div>

          </div>


          <div className="analytics-kpi-card">

            <div className="analytics-kpi-icon green">

              <Users size={20} />

            </div>

            <div>

              <span>
                Average Frequency
              </span>

              <strong>
                {formatNumber(
                  rfm.average_frequency
                )}
              </strong>

            </div>

          </div>


          <div className="analytics-kpi-card">

            <div className="analytics-kpi-icon purple">

              <DollarSign size={20} />

            </div>

            <div>

              <span>
                Average Monetary
              </span>

              <strong>
                {formatCurrency(
                  rfm.average_monetary
                )}
              </strong>

            </div>

          </div>


          <div className="analytics-kpi-card">

            <div className="analytics-kpi-icon orange">

              <ShoppingCart size={20} />

            </div>

            <div>

              <span>
                Maximum Frequency
              </span>

              <strong>
                {formatNumber(
                  rfm.maximum_frequency
                )}
              </strong>

            </div>

          </div>

        </div>

      )}


      {/* ========================================================
          REVENUE TREND
          ======================================================== */}

      <div className="analytics-chart-card">

        <div className="analytics-card-header">

          <div>

            <h3>
              Revenue Trend
            </h3>

            <p>
              Monthly revenue performance
            </p>

          </div>

        </div>


        <div className="analytics-chart">

          <ResponsiveContainer
            width="100%"
            height={360}
          >

            <LineChart
              data={monthly}
              margin={{
                top: 10,
                right: 20,
                left: 10,
                bottom: 10,
              }}
            >

              <CartesianGrid
                stroke="#252a35"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="Period"
                tick={{
                  fill: "#687183",
                  fontSize: 10,
                }}
                axisLine={{
                  stroke: "#252a35",
                }}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fill: "#687183",
                  fontSize: 10,
                }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  background: "#11151d",
                  border: "1px solid #292f3b",
                  borderRadius: "8px",
                  color: "#e8eaf0",
                  fontSize: "11px",
                }}
                formatter={(value) =>
                  formatCurrency(value)
                }
              />

              <Line
                type="monotone"
                dataKey="Revenue"
                stroke="#7c83ff"
                strokeWidth={3}
                dot={false}
                activeDot={{
                  r: 5,
                }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>


      {/* ========================================================
          SEGMENT CHARTS
          ======================================================== */}

      <div className="analytics-chart-grid">


        {/* SEGMENT REVENUE */}

        <div className="analytics-chart-card">

          <div className="analytics-card-header">

            <div>

              <h3>
                Revenue by Segment
              </h3>

              <p>
                Revenue contribution of each customer segment
              </p>

            </div>

          </div>


          <div className="analytics-chart">

            <ResponsiveContainer
              width="100%"
              height={330}
            >

              <BarChart
                data={segmentRevenue}
                margin={{
                  top: 10,
                  right: 15,
                  left: 0,
                  bottom: 10,
                }}
              >

                <CartesianGrid
                  stroke="#252a35"
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="segment"
                  tick={{
                    fill: "#687183",
                    fontSize: 10,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{
                    fill: "#687183",
                    fontSize: 10,
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "#11151d",
                    border: "1px solid #292f3b",
                    borderRadius: "8px",
                    color: "#e8eaf0",
                    fontSize: "11px",
                  }}
                  formatter={(value) =>
                    formatCurrency(value)
                  }
                />

                <Bar
                  dataKey="revenue"
                  fill="#7c83ff"
                  radius={[
                    5,
                    5,
                    0,
                    0,
                  ]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* CUSTOMER DISTRIBUTION */}

        <div className="analytics-chart-card">

          <div className="analytics-card-header">

            <div>

              <h3>
                Customer Distribution
              </h3>

              <p>
                Customers across RFM segments
              </p>

            </div>

          </div>


          <div className="analytics-pie-wrapper">

            <ResponsiveContainer
              width="100%"
              height={330}
            >

              <PieChart>

                <Pie
                  data={segments}
                  dataKey="customers"
                  nameKey="segment"
                  cx="50%"
                  cy="50%"
                  outerRadius={105}
                  innerRadius={55}
                  paddingAngle={2}
                >

                  {segments.map(
                    (entry, index) => (

                      <Cell
                        key={`cell-${index}`}
                        fill={
                          segmentColors[
                            index %
                            segmentColors.length
                          ]
                        }
                      />

                    )
                  )}

                </Pie>


                <Tooltip
                  contentStyle={{
                    background: "#11151d",
                    border: "1px solid #292f3b",
                    borderRadius: "8px",
                    color: "#e8eaf0",
                    fontSize: "11px",
                  }}
                  formatter={(value) =>
                    formatNumber(value)
                  }
                />


                <Legend
                  wrapperStyle={{
                    fontSize: "10px",
                    color: "#687183",
                  }}
                />

              </PieChart>

            </ResponsiveContainer>

          </div>

        </div>

      </div>


      {/* ========================================================
          SEGMENT BEHAVIOR TABLE
          ======================================================== */}

      <div className="analytics-table-card">

        <div className="analytics-card-header">

          <div>

            <h3>
              Segment Behavior
            </h3>

            <p>
              Detailed behavioral metrics by customer segment
            </p>

          </div>

        </div>


        <div className="analytics-table-wrapper">

          <table className="analytics-table">

            <thead>

              <tr>

                <th>
                  Segment
                </th>

                <th>
                  Customers
                </th>

                <th>
                  Revenue
                </th>

                <th>
                  Quantity
                </th>

                <th>
                  Transactions
                </th>

                <th>
                  Unique Products
                </th>

              </tr>

            </thead>


            <tbody>

              {behavior.map(
                (item, index) => (

                  <tr key={index}>

                    <td>

                      <span className="analytics-segment">

                        <i
                          style={{
                            background:
                              segmentColors[
                                index %
                                segmentColors.length
                              ],
                          }}
                        />

                        {item.segment}

                      </span>

                    </td>

                    <td>
                      {formatNumber(
                        item.customers
                      )}
                    </td>

                    <td className="analytics-revenue">

                      {formatCurrency(
                        item.revenue
                      )}

                    </td>

                    <td>
                      {formatNumber(
                        item.quantity
                      )}
                    </td>

                    <td>
                      {formatNumber(
                        item.transactions
                      )}
                    </td>

                    <td>
                      {formatNumber(
                        item.unique_products
                      )}
                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        </div>

      </div>

    </section>

  );

}


export default Analytics;