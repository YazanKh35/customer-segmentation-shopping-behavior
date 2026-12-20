import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Users,
  TrendingUp,
  ShoppingCart,
  Clock3,
  X,
} from "lucide-react";

import {
  getOverview,
  getSegments,
  getTopCustomers,
  getCustomer,
} from "../api";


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


/* ============================================================
   SEGMENT CLASS
   ============================================================ */

function getSegmentClass(segment) {
  return (
    segment
      ?.toLowerCase()
      .replace(/\s+/g, "-") || "unknown"
  );
}


/* ============================================================
   CUSTOMERS PAGE
   ============================================================ */

function Customers() {

  const [overview, setOverview] =
    useState(null);

  const [segments, setSegments] =
    useState([]);

  const [customers, setCustomers] =
    useState([]);

  const [searchValue, setSearchValue] =
    useState("");

  const [selectedCustomer, setSelectedCustomer] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [searchLoading, setSearchLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [searchError, setSearchError] =
    useState("");


  /* ==========================================================
     LOAD PAGE DATA
     ========================================================== */

  useEffect(() => {

    let mounted = true;


    async function loadCustomers() {

      try {

        setLoading(true);
        setError("");


        const [
          overviewRes,
          segmentsRes,
          customersRes,
        ] = await Promise.all([

          getOverview(),

          getSegments(),

          getTopCustomers(10),

        ]);


        if (!mounted) return;


        setOverview(
          overviewRes.data
        );

        setSegments(
          segmentsRes.data
        );

        setCustomers(
          customersRes.data
        );


      } catch (err) {

        console.error(err);


        if (mounted) {

          setError(
            "Unable to load customer data."
          );

        }

      } finally {

        if (mounted) {

          setLoading(false);

        }

      }

    }


    loadCustomers();


    return () => {

      mounted = false;

    };

  }, []);


  /* ==========================================================
     SEARCH CUSTOMER
     ========================================================== */

  const handleSearch = async () => {

    const id =
      searchValue.trim();


    if (!id) {

      setSearchError(
        "Enter a Customer ID."
      );

      return;

    }


    if (!/^\d+$/.test(id)) {

      setSearchError(
        "Customer ID must contain numbers only."
      );

      return;

    }


    try {

      setSearchLoading(true);
      setSearchError("");


      const response =
        await getCustomer(id);


      setSelectedCustomer(
        response.data
      );


    } catch (err) {

      console.error(err);


      setSelectedCustomer(null);


      if (
        err.response?.status === 404
      ) {

        setSearchError(
          `Customer ${id} was not found.`
        );

      } else {

        setSearchError(
          "Unable to search for this customer."
        );

      }

    } finally {

      setSearchLoading(false);

    }

  };


  /* ==========================================================
     ENTER KEY SEARCH
     ========================================================== */

  const handleKeyDown = (event) => {

    if (event.key === "Enter") {

      handleSearch();

    }

  };


  /* ==========================================================
     CLEAR SEARCH
     ========================================================== */

  const clearSearch = () => {

    setSearchValue("");

    setSelectedCustomer(null);

    setSearchError("");

  };


  /* ==========================================================
     SEGMENT TOTAL
     ========================================================== */

  const totalSegments =
    useMemo(() => {

      return segments.reduce(
        (sum, item) =>
          sum +
          Number(
            item.customers || 0
          ),
        0
      );

    }, [segments]);


  /* ==========================================================
     LOADING
     ========================================================== */

  if (loading) {

    return (

      <section className="dashboard">

        <div className="page-loading">

          Loading customer analytics...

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

    <section className="dashboard customers-page">


      {/* =====================================================
          HEADER
          ===================================================== */}

      <div className="welcome">

        <div>

          <h2>
            Customers
          </h2>

          <p>
            Explore customer value,
            purchase frequency and
            RFM-based segments.
          </p>

        </div>


        <div className="dashboard-status">

          <span className="status-dot" />

          Customer Analytics

        </div>

      </div>


      {/* =====================================================
          CUSTOMER STATISTICS
          ===================================================== */}

      <div className="kpi-grid">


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

            Customers in analysis

          </span>

        </div>


        {/* REVENUE */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon green">

              <TrendingUp size={20} />

            </div>

          </div>


          <p>
            Total Customer Value
          </p>


          <h3>

            {formatCurrency(
              overview?.revenue
            )}

          </h3>


          <span className="kpi-description">

            Total monetary value

          </span>

        </div>


        {/* ORDERS */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon purple">

              <ShoppingCart size={20} />

            </div>

          </div>


          <p>
            Total Purchases
          </p>


          <h3>

            {formatNumber(
              overview?.orders
            )}

          </h3>


          <span className="kpi-description">

            Purchase frequency

          </span>

        </div>


        {/* SEGMENTS */}

        <div className="kpi-card">

          <div className="kpi-top">

            <div className="kpi-icon orange">

              <Users size={20} />

            </div>

          </div>


          <p>
            Customer Segments
          </p>


          <h3>

            {formatNumber(
              segments.length
            )}

          </h3>


          <span className="kpi-description">

            {formatNumber(
              totalSegments
            )} customers classified

          </span>

        </div>

      </div>


      {/* =====================================================
          SEARCH
          ===================================================== */}

      <div className="search-card">

        <div className="card-header">

          <div>

            <h3>
              Find a Customer
            </h3>

            <p>
              Search using the Customer ID
            </p>

          </div>

        </div>


        <div className="customer-search-row">

          <div className="search-box">

            <Search size={17} />


            <input
              type="text"
              value={searchValue}
              onChange={(event) =>
                setSearchValue(
                  event.target.value
                )
              }
              onKeyDown={
                handleKeyDown
              }
              placeholder="Enter Customer ID..."
            />


            {searchValue && (

              <button
                className="search-clear"
                onClick={clearSearch}
                type="button"
              >

                <X size={15} />

              </button>

            )}


            <button
              onClick={handleSearch}
              disabled={searchLoading}
              type="button"
            >

              {searchLoading
                ? "Searching..."
                : "Search"}

            </button>

          </div>

        </div>


        {searchError && (

          <div className="customer-search-error">

            {searchError}

          </div>

        )}

      </div>


      {/* =====================================================
          SELECTED CUSTOMER
          ===================================================== */}

      {selectedCustomer && (

        <div className="customer-selected-section">

          <div className="card-header">

            <div>

              <h3>
                Customer Profile
              </h3>

              <p>
                Individual customer analysis
              </p>

            </div>


            <button
              className="close-customer"
              onClick={() =>
                setSelectedCustomer(null)
              }
            >

              <X size={15} />

              Close

            </button>

          </div>


          <div className="customer-detail-grid">


            {/* PROFILE */}

            <div className="customer-profile-card">

              <div className="large-avatar">

                <Users size={21} />

              </div>


              <div>

                <span className="customer-profile-label">
                  CUSTOMER
                </span>

                <h2>

                  {selectedCustomer.customer_id}

                </h2>


                <span
                  className={`customer-segment ${getSegmentClass(
                    selectedCustomer.segment
                  )}`}
                >

                  {selectedCustomer.segment}

                </span>

              </div>

            </div>


            {/* RECENCY */}

            <div className="detail-metric">

              <Clock3
                size={18}
                className="metric-icon blue-icon"
              />

              <span>
                Recency
              </span>

              <strong>

                {formatNumber(
                  selectedCustomer.recency
                )}

              </strong>

              <small>
                days
              </small>

            </div>


            {/* FREQUENCY */}

            <div className="detail-metric">

              <ShoppingCart
                size={18}
                className="metric-icon purple-icon"
              />

              <span>
                Frequency
              </span>

              <strong>

                {formatNumber(
                  selectedCustomer.frequency
                )}

              </strong>

              <small>
                purchases
              </small>

            </div>


            {/* MONETARY */}

            <div className="detail-metric">

              <TrendingUp
                size={18}
                className="metric-icon green-icon"
              />

              <span>
                Monetary
              </span>

              <strong>

                {formatCurrency(
                  selectedCustomer.monetary
                )}

              </strong>

              <small>
                total spending
              </small>

            </div>

          </div>

        </div>

      )}


      {/* =====================================================
          CUSTOMER LIST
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


          {/* HEADER */}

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


          {/* CUSTOMERS */}

          {customers.map(
            (customer) => (

              <div
                className="table-row customer-table-row"
                key={
                  customer.customer_id
                }
                onClick={() => {

                  setSearchValue(
                    String(
                      customer.customer_id
                    )
                  );

                  setSelectedCustomer(
                    customer
                  );

                }}
              >


                {/* CUSTOMER */}

                <div className="customer-cell">

                  <div className="customer-avatar">

                    {String(
                      customer.customer_id
                    ).slice(-2)}

                  </div>


                  <div>

                    <span className="customer-name">

                      Customer{" "}

                      {customer.customer_id}

                    </span>

                    <small>
                      ID:{" "}
                      {customer.customer_id}
                    </small>

                  </div>

                </div>


                {/* SEGMENT */}

                <span
                  className={`customer-segment ${getSegmentClass(
                    customer.segment
                  )}`}
                >

                  {customer.segment}

                </span>


                {/* FREQUENCY */}

                <span>

                  {formatNumber(
                    customer.frequency
                  )}

                </span>


                {/* MONETARY */}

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


      {/* =====================================================
          SEGMENT DISTRIBUTION
          ===================================================== */}

      <div className="chart-card">

        <div className="card-header">

          <div>

            <h3>
              Customer Distribution
            </h3>

            <p>
              Customers grouped by RFM segment
            </p>

          </div>

        </div>


        <div className="customer-segment-grid">

          {segments.map(
            (segment) => {

              const percentage =
                totalSegments > 0
                  ? (
                      Number(
                        segment.customers
                      ) /
                      totalSegments
                    ) * 100
                  : 0;


              return (

                <div
                  className="customer-segment-card"
                  key={
                    segment.segment
                  }
                >

                  <div className="segment-card-top">

                    <span
                      className={`customer-segment ${getSegmentClass(
                        segment.segment
                      )}`}
                    >

                      {segment.segment}

                    </span>


                    <strong>

                      {formatNumber(
                        segment.customers
                      )}

                    </strong>

                  </div>


                  <div className="segment-progress">

                    <div
                      style={{
                        width: `${percentage}%`,
                      }}
                    />

                  </div>


                  <span className="segment-percentage">

                    {percentage.toFixed(1)}%

                    {" "}of customers

                  </span>

                </div>

              );

            }
          )}

        </div>

      </div>


    </section>

  );

}


export default Customers;