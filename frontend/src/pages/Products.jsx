import { useEffect, useState } from "react";

import {
  Package,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Search,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getProducts } from "../api";


// ============================================================
// CUSTOM PRODUCT CHART TOOLTIP
// ============================================================

function ProductTooltip({ active, payload, label, type }) {

  if (!active || !payload || !payload.length) {
    return null;
  }

  const value = payload[0].value;

  return (
    <div className="product-chart-tooltip">

      <div className="product-tooltip-title">
        {label}
      </div>

      {type === "revenue" ? (

        <div className="product-tooltip-value revenue">
          Revenue : £
          {Number(value).toLocaleString(
            undefined,
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          )}
        </div>

      ) : (

        <div className="product-tooltip-value quantity">
          Quantity :{" "}
          {Number(value).toLocaleString()}
        </div>

      )}

    </div>
  );
}


// ============================================================
// PRODUCTS PAGE
// ============================================================

function Products() {

  const [products, setProducts] =
    useState([]);

  const [summary, setSummary] =
    useState({
      products: 0,
      quantity: 0,
      revenue: 0,
      transactions: 0,
    });

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);


  // ==========================================================
  // LOAD PRODUCTS
  // ==========================================================

  useEffect(() => {

    loadProducts();

  }, []);


  const loadProducts = async () => {

    try {

      setLoading(true);

      const response =
        await getProducts(20);

      setProducts(
        response.data.products || []
      );

      setSummary(
        response.data.summary || {
          products: 0,
          quantity: 0,
          revenue: 0,
          transactions: 0,
        }
      );

    } catch (error) {

      console.error(
        "Error loading products:",
        error
      );

    } finally {

      setLoading(false);

    }

  };


  // ==========================================================
  // SEARCH
  // ==========================================================

  const filteredProducts =
    products.filter((product) =>
      String(product.product || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );


  // ==========================================================
  // REVENUE CHART DATA
  // ==========================================================

  const revenueChartData =
    products
      .slice(0, 8)
      .map((item) => ({
        product: item.product,
        revenue: Number(
          item.revenue || 0
        ),
      }));


  // ==========================================================
  // QUANTITY CHART DATA
  // ==========================================================

  const quantityChartData =
    products
      .slice(0, 8)
      .map((item) => ({
        product: item.product,
        quantity: Number(
          item.quantity || 0
        ),
      }));


  // ==========================================================
  // FORMATTERS
  // ==========================================================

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


  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="products-page">


      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="page-header">

        <div>

          <h1>
            Products
          </h1>

          <p>
            Product performance and shopping behavior analysis
          </p>

        </div>

      </div>


      {/* =====================================================
          KPI CARDS
          ===================================================== */}

      <div className="products-kpi-grid">


        {/* TOTAL PRODUCTS */}

        <div className="product-kpi-card">

          <div className="product-kpi-icon purple">

            <Package size={22} />

          </div>

          <div>

            <span>
              Total Products
            </span>

            <h2>
              {formatNumber(
                summary.products
              )}
            </h2>

          </div>

        </div>


        {/* REVENUE */}

        <div className="product-kpi-card">

          <div className="product-kpi-icon green">

            <DollarSign size={22} />

          </div>

          <div>

            <span>
              Product Revenue
            </span>

            <h2>
              {formatCurrency(
                summary.revenue
              )}
            </h2>

          </div>

        </div>


        {/* QUANTITY */}

        <div className="product-kpi-card">

          <div className="product-kpi-icon blue">

            <ShoppingCart size={22} />

          </div>

          <div>

            <span>
              Quantity Sold
            </span>

            <h2>
              {formatNumber(
                summary.quantity
              )}
            </h2>

          </div>

        </div>


        {/* TRANSACTIONS */}

        <div className="product-kpi-card">

          <div className="product-kpi-icon orange">

            <TrendingUp size={22} />

          </div>

          <div>

            <span>
              Total Transactions
            </span>

            <h2>
              {formatNumber(
                summary.transactions
              )}
            </h2>

          </div>

        </div>

      </div>


      {/* =====================================================
          CHARTS
          ===================================================== */}

      <div className="products-chart-grid">


        {/* ===================================================
            REVENUE CHART
            =================================================== */}

        <div className="product-chart-card">

          <div className="product-card-header">

            <div>

              <h3>
                Top Products by Revenue
              </h3>

              <p>
                Highest revenue generating products
              </p>

            </div>

          </div>


          <div className="product-chart">

            <ResponsiveContainer
              width="100%"
              height={320}
            >

              <BarChart
                data={revenueChartData}
                layout="vertical"
                margin={{
                  top: 5,
                  right: 20,
                  left: 20,
                  bottom: 5,
                }}
              >

                <CartesianGrid
                  stroke="#334155"
                  strokeDasharray="3 3"
                  horizontal={false}
                  vertical={true}
                />


                <XAxis
                  type="number"
                  tick={{
                    fill: "#94a3b8",
                    fontSize: 11,
                  }}
                  axisLine={{
                    stroke: "#334155",
                  }}
                  tickLine={false}
                />


                <YAxis
                  dataKey="product"
                  type="category"
                  width={75}
                  tick={{
                    fill: "#cbd5e1",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                />


                <Tooltip
                  content={
                    <ProductTooltip
                      type="revenue"
                    />
                  }
                  cursor={{
                    fill: "rgba(139, 92, 246, 0.06)",
                  }}
                />


                <Bar
                  dataKey="revenue"
                  radius={[
                    0,
                    5,
                    5,
                    0,
                  ]}
                  fill="#8b5cf6"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>


        {/* ===================================================
            QUANTITY CHART
            =================================================== */}

        <div className="product-chart-card">

          <div className="product-card-header">

            <div>

              <h3>
                Top Products by Quantity
              </h3>

              <p>
                Most frequently purchased products
              </p>

            </div>

          </div>


          <div className="product-chart">

            <ResponsiveContainer
              width="100%"
              height={320}
            >

              <BarChart
                data={quantityChartData}
                layout="vertical"
                margin={{
                  top: 5,
                  right: 20,
                  left: 20,
                  bottom: 5,
                }}
              >

                <CartesianGrid
                  stroke="#334155"
                  strokeDasharray="3 3"
                  horizontal={false}
                  vertical={true}
                />


                <XAxis
                  type="number"
                  tick={{
                    fill: "#94a3b8",
                    fontSize: 11,
                  }}
                  axisLine={{
                    stroke: "#334155",
                  }}
                  tickLine={false}
                />


                <YAxis
                  dataKey="product"
                  type="category"
                  width={75}
                  tick={{
                    fill: "#cbd5e1",
                    fontSize: 11,
                  }}
                  axisLine={false}
                  tickLine={false}
                />


                <Tooltip
                  content={
                    <ProductTooltip
                      type="quantity"
                    />
                  }
                  cursor={{
                    fill: "rgba(34, 197, 94, 0.06)",
                  }}
                />


                <Bar
                  dataKey="quantity"
                  radius={[
                    0,
                    5,
                    5,
                    0,
                  ]}
                  fill="#22c55e"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        </div>

      </div>


      {/* =====================================================
          PRODUCT TABLE
          ===================================================== */}

      <div className="products-table-card">


        {/* TABLE HEADER */}

        <div className="products-table-header">

          <div>

            <h3>
              Product Performance
            </h3>

            <p>
              Detailed performance of top products
            </p>

          </div>


          {/* SEARCH */}

          <div className="product-search">

            <Search size={17} />

            <input
              type="text"
              placeholder="Search Stock Code..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
            />

          </div>

        </div>


        {/* LOADING */}

        {loading ? (

          <div className="products-loading">

            Loading products...

          </div>

        ) : filteredProducts.length === 0 ? (

          <div className="products-empty">

            No products found.

          </div>

        ) : (

          <div className="products-table-wrapper">

            <table className="products-table">


              <thead>

                <tr>

                  <th>
                    #
                  </th>

                  <th>
                    Stock Code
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

                </tr>

              </thead>


              <tbody>

                {filteredProducts.map(
                  (product, index) => (

                    <tr
                      key={
                        product.product
                      }
                    >

                      <td className="product-rank">

                        {index + 1}

                      </td>


                      <td>

                        <div className="stock-code">

                          <Package size={16} />

                          <span>
                            {product.product}
                          </span>

                        </div>

                      </td>


                      <td className="revenue-cell">

                        {formatCurrency(
                          product.revenue
                        )}

                      </td>


                      <td>

                        {formatNumber(
                          product.quantity
                        )}

                      </td>


                      <td>

                        {formatNumber(
                          product.transactions
                        )}

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );

}


export default Products;