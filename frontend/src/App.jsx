import { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Users,
  PieChart,
  BarChart3,
  Globe2,
  Package,
} from "lucide-react";

import {
  getOverview,
  getMonthlyRevenue,
  getSegments,
  getSegmentRevenue,
  getCountries,
  getTopCustomers,
} from "./api";

import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Segments from "./pages/Segments";
import Analytics from "./pages/Analytics";
import Countries from "./pages/Countries";
import Products from "./pages/Products";

import "./App.css";


function App() {

  const [activePage, setActivePage] =
    useState("Dashboard");

  const [overview, setOverview] =
    useState(null);

  const [monthlyRevenue, setMonthlyRevenue] =
    useState([]);

  const [segments, setSegments] =
    useState([]);

  const [segmentRevenue, setSegmentRevenue] =
    useState([]);

  const [countries, setCountries] =
    useState([]);

  const [topCustomers, setTopCustomers] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState(null);


  // =====================================================
  // LOAD DASHBOARD DATA
  // =====================================================

  useEffect(() => {

    async function loadDashboard() {

      try {

        setLoading(true);

        const [
          overviewResponse,
          monthlyResponse,
          segmentsResponse,
          revenueResponse,
          countriesResponse,
          customersResponse,
        ] = await Promise.all([

          getOverview(),

          getMonthlyRevenue(),

          getSegments(),

          getSegmentRevenue(),

          getCountries(10),

          getTopCustomers(10),

        ]);


        setOverview(
          overviewResponse.data
        );

        setMonthlyRevenue(
          monthlyResponse.data
        );

        setSegments(
          segmentsResponse.data
        );

        setSegmentRevenue(
          revenueResponse.data
        );

        setCountries(
          countriesResponse.data
        );

        setTopCustomers(
          customersResponse.data
        );

        setError(null);

      } catch (err) {

        console.error(err);

        setError(
          "Unable to connect to backend."
        );

      } finally {

        setLoading(false);

      }

    }


    loadDashboard();

  }, []);


  // =====================================================
  // SIDEBAR MENU
  // =====================================================

  const menuItems = [

    {
      name: "Dashboard",
      icon: LayoutDashboard,
    },

    {
      name: "Customers",
      icon: Users,
    },

    {
      name: "Segments",
      icon: PieChart,
    },

    {
      name: "Analytics",
      icon: BarChart3,
    },

    {
      name: "Countries",
      icon: Globe2,
    },

    {
      name: "Products",
      icon: Package,
    },

  ];


  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (loading) {

    return (

      <div className="loading-screen">

        <div className="loading-spinner"></div>

        <h2>
          Loading CustomerIQ
        </h2>

        <p>
          Connecting to analytics backend...
        </p>

      </div>

    );

  }


  // =====================================================
  // ERROR SCREEN
  // =====================================================

  if (error) {

    return (

      <div className="error-screen">

        <h2>
          Backend Connection Error
        </h2>

        <p>
          {error}
        </p>

        <strong>
          http://127.0.0.1:5000
        </strong>

      </div>

    );

  }


  // =====================================================
  // MAIN APPLICATION
  // =====================================================

  return (

    <div className="app">


      {/* =================================================
          SIDEBAR
          ================================================= */}

      <aside className="sidebar">


        {/* BRAND */}

        <div className="brand">

          <div className="brand-icon">

            <BarChart3 size={22} />

          </div>


          <div>

            <h2>
              CustomerIQ
            </h2>

            <span>
              Analytics Platform
            </span>

          </div>

        </div>


        {/* MENU */}

        <div className="sidebar-section">

          <p className="section-label">
            MAIN MENU
          </p>


          <nav>

            {menuItems.map((item) => {

              const Icon = item.icon;

              return (

                <button
                  key={item.name}
                  className={
                    activePage === item.name
                      ? "nav-item active"
                      : "nav-item"
                  }
                  onClick={() =>
                    setActivePage(item.name)
                  }
                >

                  <Icon size={19} />

                  <span>
                    {item.name}
                  </span>

                </button>

              );

            })}

          </nav>

        </div>


        {/* DATABASE STATUS */}

        <div className="sidebar-bottom">

          <div className="data-status">

            <div className="status-dot"></div>

            <div>

              <strong>
                Data Connected
              </strong>

              <span>
                MongoDB • Online
              </span>

            </div>

          </div>

        </div>

      </aside>


      {/* =================================================
          MAIN CONTENT
          ================================================= */}

      <main className="main-content">


        {/* =================================================
            TOPBAR
            ================================================= */}

        <header className="topbar">

          <div>

            <h1>
              Customer Segmentation & Shopping Behavior
            </h1>

            <p>
              Based on Online Retail Dataset&nbsp; • &nbsp;
              Yazan 23BIT270&nbsp; - &nbsp;
              Muhammad 23BIT268
            </p>

          </div>

        </header>


        {/* =================================================
            DASHBOARD
            ================================================= */}

        {activePage === "Dashboard" && (

          <Dashboard
            overview={overview}
            monthlyRevenue={monthlyRevenue}
            segments={segments}
            segmentRevenue={segmentRevenue}
            countries={countries}
            topCustomers={topCustomers}
          />

        )}


        {/* =================================================
            CUSTOMERS
            ================================================= */}

        {activePage === "Customers" && (
          <Customers />
        )}


        {/* =================================================
            SEGMENTS
            ================================================= */}

        {activePage === "Segments" && (
          <Segments />
        )}


        {/* =================================================
            ANALYTICS
            ================================================= */}

        {activePage === "Analytics" && (
          <Analytics />
        )}


        {/* =================================================
            COUNTRIES
            ================================================= */}

        {activePage === "Countries" && (
          <Countries />
        )}


        {/* =================================================
            PRODUCTS
            ================================================= */}

        {activePage === "Products" && (
          <Products />
        )}

      </main>

    </div>

  );

}


export default App;