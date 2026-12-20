import { useEffect, useMemo, useState } from "react";

import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";

import { getCountries } from "../api";

const WORLD_MAP =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/* ============================================================
   COUNTRY COORDINATES
   ============================================================ */

const COUNTRY_COORDINATES = {
  "United Kingdom": [-3.4, 55.3],
  Netherlands: [5.3, 52.1],
  EIRE: [-8.0, 53.3],
  Germany: [10.4, 51.1],
  France: [2.2, 46.2],
  Australia: [134.0, -25.0],
  Spain: [-3.7, 40.4],
  Switzerland: [8.2, 46.8],
  Belgium: [4.5, 50.8],
  Sweden: [18.6, 60.1],
  Portugal: [-8.2, 39.5],
  Italy: [12.6, 41.9],
  Japan: [138.3, 36.2],
  Norway: [8.5, 60.5],
  Denmark: [9.5, 56.0],
  Cyprus: [33.4, 35.1],
  Austria: [14.5, 47.5],
  Finland: [26.0, 64.0],
  Greece: [22.0, 39.1],
  Iceland: [-18.0, 65.0],
  Singapore: [103.8, 1.35],
  "Hong Kong": [114.2, 22.3],
  Canada: [-106.3, 56.1],
  USA: [-100.0, 38.9],
  Brazil: [-51.9, -14.2],
  Israel: [34.8, 31.0],
  Bahrain: [50.5, 26.0],
  Malta: [14.4, 35.9],
  Poland: [19.1, 51.9],
  Russia: [105.3, 61.5],
  "Saudi Arabia": [45.1, 23.9],
  "South Africa": [22.9, -30.6],
  India: [78.9, 20.6],
};

/* ============================================================
   FLAG CODES
   ============================================================ */

const COUNTRY_FLAGS = {
  "United Kingdom": "gb",
  Netherlands: "nl",
  EIRE: "ie",
  Germany: "de",
  France: "fr",
  Australia: "au",
  Spain: "es",
  Switzerland: "ch",
  Belgium: "be",
  Sweden: "se",
  Portugal: "pt",
  Italy: "it",
  Japan: "jp",
  Norway: "no",
  Denmark: "dk",
  Cyprus: "cy",
  Austria: "at",
  Finland: "fi",
  Greece: "gr",
  Iceland: "is",
  Singapore: "sg",
  "Hong Kong": "hk",
  Canada: "ca",
  USA: "us",
  Brazil: "br",
  Israel: "il",
  Bahrain: "bh",
  Malta: "mt",
  Poland: "pl",
  Russia: "ru",
  "Saudi Arabia": "sa",
  "South Africa": "za",
  India: "in",
};

/* ============================================================
   HELPERS
   ============================================================ */

function formatCurrency(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(
    value || 0
  );
}

/* ============================================================
   COUNTRIES PAGE
   ============================================================ */

function Countries() {
  const [countries, setCountries] = useState([]);

  const [selectedCountry, setSelectedCountry] =
    useState(null);

  const [hoveredCountry, setHoveredCountry] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  /* ==========================================================
     MAP STATE
     ========================================================== */

  const [zoom, setZoom] = useState(1.45);

  const [center, setCenter] =
    useState([0, 20]);

  /* ==========================================================
     LOAD COUNTRIES
     ========================================================== */

  useEffect(() => {
    getCountries(50)
      .then((response) => {
        setCountries(response.data);

        if (response.data.length > 0) {
          setSelectedCountry(
            response.data[0]
          );
        }
      })
      .catch((error) => {
        console.error(
          "Countries API error:",
          error
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  /* ==========================================================
     MAP CONTROLS
     ========================================================== */

  const zoomIn = () => {
    setZoom((current) =>
      Math.min(current * 1.3, 8)
    );
  };

  const zoomOut = () => {
    setZoom((current) =>
      Math.max(current / 1.3, 0.7)
    );
  };

  const resetMap = () => {
    setZoom(1.45);
    setCenter([0, 20]);
  };

  /* ==========================================================
     MAP MOVE
     ========================================================== */

  const handleMapMove = ({
    coordinates,
    zoom: currentZoom,
  }) => {
    setCenter(coordinates);
    setZoom(currentZoom);
  };

  /* ==========================================================
     DATA
     ========================================================== */

  const totalRevenue = useMemo(() => {
    return countries.reduce(
      (sum, country) =>
        sum + (country.revenue || 0),
      0
    );
  }, [countries]);

  const markers = countries.filter(
    (country) =>
      COUNTRY_COORDINATES[
        country.country
      ]
  );

  /* ==========================================================
     LOADING
     ========================================================== */

  if (loading) {
    return (
      <section className="dashboard">

        <div className="page-loading">
          Loading geographic analytics...
        </div>

      </section>
    );
  }

  /* ==========================================================
     PAGE
     ========================================================== */

  return (
    <section className="dashboard countries-page">

      {/* ======================================================
          HEADER
          ====================================================== */}

      <div className="welcome">

        <div>

          <h2>
            Customer Geography
          </h2>

          <p>
            Explore where your customers are located
            and how much revenue each market generates.
          </p>

        </div>

        <div className="dashboard-status">
          Global Coverage
        </div>

      </div>

      {/* ======================================================
          GEO STATS
          ====================================================== */}

      <div className="geo-stats">

        <div className="geo-stat-card">

          <span>
            Countries
          </span>

          <strong>
            {countries.length}
          </strong>

          <small>
            Active markets
          </small>

        </div>

        <div className="geo-stat-card">

          <span>
            Total Revenue
          </span>

          <strong>
            {formatCurrency(
              totalRevenue
            )}
          </strong>

          <small>
            Across displayed markets
          </small>

        </div>

        <div className="geo-stat-card">

          <span>
            Top Market
          </span>

          <strong>
            {countries[0]?.country || "—"}
          </strong>

          <small>
            {formatCurrency(
              countries[0]?.revenue
            )}
          </small>

        </div>

      </div>

      {/* ======================================================
          MAP + DETAILS
          ====================================================== */}

      <div className="geo-layout">

        {/* ====================================================
            WORLD MAP
            ==================================================== */}

        <div className="map-card">

          <div className="card-header">

            <div>

              <h3>
                Global Customer Map
              </h3>

              <p>
                Drag to move • Scroll to zoom
              </p>

            </div>

            <div className="map-legend">

              <span>

                <i></i>

                Customer market

              </span>

            </div>

          </div>

          {/* =================================================
              MAP
              ================================================= */}

          <div className="world-map">

            {/* =================================================
                CONTROLS
                ================================================= */}

            <div
              className="map-controls"

              onMouseDown={(event) => {
                event.stopPropagation();
              }}

              onWheel={(event) => {
                event.stopPropagation();
              }}
            >

              <button
                type="button"
                onClick={zoomIn}
                title="Zoom in"
              >
                +
              </button>

              <button
                type="button"
                onClick={zoomOut}
                title="Zoom out"
              >
                −
              </button>

              <button
                type="button"
                onClick={resetMap}
                title="Reset map"
              >
                ⟳
              </button>

            </div>

            {/* =================================================
                COMPOSABLE MAP
                ================================================= */}

            <ComposableMap
              projection="geoMercator"

              projectionConfig={{
                scale: 145,
              }}

              width={900}

              height={500}

              style={{
                width: "100%",
                height: "auto",
                display: "block",
              }}
            >

              <ZoomableGroup
                center={center}
                zoom={zoom}
                minZoom={0.7}
                maxZoom={8}
                onMoveEnd={
                  handleMapMove
                }
              >

                {/* =============================================
                    WORLD COUNTRIES
                    ============================================= */}

                <Geographies
                  geography={WORLD_MAP}
                >
                  {({
                    geographies,
                  }) =>
                    geographies.map(
                      (geo) => (
                        <Geography
                          key={
                            geo.rsmKey
                          }

                          geography={
                            geo
                          }

                          fill="#171c26"

                          stroke="#303746"

                          strokeWidth={0.45}

                          style={{
                            default: {
                              outline:
                                "none",
                            },

                            hover: {
                              fill:
                                "#202738",

                              outline:
                                "none",
                            },

                            pressed: {
                              fill:
                                "#202738",

                              outline:
                                "none",
                            },
                          }}
                        />
                      )
                    )
                  }
                </Geographies>

                {/* =============================================
                    COUNTRY MARKERS
                    ============================================= */}

                {markers.map(
                  (country) => {

                    const coordinates =
                      COUNTRY_COORDINATES[
                        country.country
                      ];

                    const isSelected =
                      selectedCountry?.country ===
                      country.country;

                    const isHovered =
                      hoveredCountry?.country ===
                      country.country;

                    /*
                     * All markers are the same size.
                     * Revenue has NO effect on size.
                     */

                    const markerSize =
                      isSelected
                        ? 8
                        : isHovered
                        ? 6.5
                        : 5;

                    const flagCode =
                      COUNTRY_FLAGS[
                        country.country
                      ];

                    return (
                      <Marker
                        key={
                          country.country
                        }

                        coordinates={
                          coordinates
                        }

                        onClick={() => {
                          setSelectedCountry(
                            country
                          );
                        }}

                        onMouseEnter={() => {
                          setHoveredCountry(
                            country
                          );
                        }}

                        onMouseLeave={() => {
                          setHoveredCountry(
                            null
                          );
                        }}
                      >

                        {/* =================================
                            SOFT OUTER GLOW
                            ================================= */}

                        <circle
                          r={
                            isSelected
                              ? 21
                              : isHovered
                              ? 14
                              : 10
                          }

                          fill={
                            isSelected
                              ? "#ff304f"
                              : "#6366f1"
                          }

                          opacity={
                            isSelected
                              ? 0.22
                              : isHovered
                              ? 0.15
                              : 0.08
                          }

                          pointerEvents="none"

                          className={
                            isSelected
                              ? "map-marker-glow selected"
                              : "map-marker-glow"
                          }
                        />

                        {/* =================================
                            OUTER RING
                            ================================= */}

                        <circle
                          r={
                            isSelected
                              ? 13
                              : isHovered
                              ? 10
                              : 8
                          }

                          fill="none"

                          stroke={
                            isSelected
                              ? "#ff526d"
                              : "#8187ff"
                          }

                          strokeWidth={
                            isSelected
                              ? 2
                              : 1
                          }

                          opacity={
                            isSelected
                              ? 0.85
                              : isHovered
                              ? 0.65
                              : 0.35
                          }

                          pointerEvents="none"
                        />

                        {/* =================================
                            MAIN POINT
                            ================================= */}

                        <circle
                          r={
                            markerSize
                          }

                          fill={
                            isSelected
                              ? "#ff304f"
                              : "#6366f1"
                          }

                          stroke={
                            isSelected
                              ? "#ffffff"
                              : "#a5a8ff"
                          }

                          strokeWidth={
                            isSelected
                              ? 2
                              : 1.5
                          }

                          opacity={0.98}

                          style={{
                            cursor:
                              "pointer",
                          }}
                        />

                        {/* =================================
                            WHITE CENTER
                            ================================= */}

                        <circle
                          r={
                            isSelected
                              ? 3
                              : 2
                          }

                          fill="#ffffff"

                          pointerEvents="none"
                        />

                        {/* =================================
                            SELECTED COUNTRY FLAG
                            ================================= */}

                        {isSelected &&
                          flagCode && (
                            <image
                              href={`https://flagcdn.com/w40/${flagCode}.png`}

                              x="-12"

                              y="-49"

                              width="24"

                              height="16"

                              preserveAspectRatio="xMidYMid slice"

                              style={{
                                pointerEvents:
                                  "none",

                                userSelect:
                                  "none",

                                filter:
                                  "drop-shadow(0 2px 5px rgba(0,0,0,0.75))",
                              }}
                            />
                          )}

                        {/* =================================
                            SELECTED COUNTRY LABEL
                            ================================= */}

                        {isSelected && (
                          <g
    style={{
      pointerEvents: "none",
    }}
  >
    {/* Connector from marker to label */}

    <line
      x1="0"
      y1="-10"
      x2="0"
      y2="-25"
      stroke="#ff526d"
      strokeWidth="1.5"
      opacity="0.9"
    />

    {/* Flag */}

    {flagCode && (
      <image
        href={`https://flagcdn.com/w40/${flagCode}.png`}
        x="-12"
        y="-47"
        width="24"
        height="16"
        preserveAspectRatio="xMidYMid slice"
        style={{
          filter:
            "drop-shadow(0 2px 4px rgba(0,0,0,0.7))",
        }}
      />
    )}

    {/* Label to the RIGHT of the flag */}

    <rect
      x="18"
      y="-52"
      width="105"
      height="26"
      rx="6"
      fill="#05080d"
      opacity="0.96"
      stroke="#ff526d"
      strokeWidth="1.3"
    />

    <text
      x="70"
      y="-35"
      textAnchor="middle"
      dominantBaseline="middle"
      fill="#f4f5f8"
      fontSize="10"
      fontWeight="600"
      style={{
        fontFamily:
          "Arial, sans-serif",
      }}
    >
      {country.country}
    </text>
  </g>
                        )}

                      </Marker>
                    );
                  }
                )}

              </ZoomableGroup>

            </ComposableMap>

          </div>

        </div>

        {/* ====================================================
            COUNTRY DETAILS
            ==================================================== */}

        <div className="country-detail-card">

          <div className="country-detail-header">

            <span>
              SELECTED MARKET
            </span>

            <div className="country-globe">
              🌍
            </div>

          </div>

          {selectedCountry ? (
            <>

              <h2>
                {selectedCountry.country}
              </h2>

              <p className="country-subtitle">
                Customer activity and revenue
              </p>

              {/* Revenue */}

              <div className="country-main-value">

                <span>
                  Revenue
                </span>

                <strong>
                  {formatCurrency(
                    selectedCountry.revenue
                  )}
                </strong>

              </div>

              {/* Metrics */}

              <div className="country-metrics">

                <div>

                  <span>
                    Customers
                  </span>

                  <strong>
                    {formatNumber(
                      selectedCountry.customers
                    )}
                  </strong>

                </div>

                <div>

                  <span>
                    Quantity
                  </span>

                  <strong>
                    {formatNumber(
                      selectedCountry.quantity
                    )}
                  </strong>

                </div>

                <div>

                  <span>
                    Transactions
                  </span>

                  <strong>
                    {formatNumber(
                      selectedCountry.transactions
                    )}
                  </strong>

                </div>

              </div>

              {/* Revenue Share */}

              <div className="country-share">

                <div className="share-header">

                  <span>
                    Revenue Share
                  </span>

                  <strong>
                    {totalRevenue > 0
                      ? (
                          (selectedCountry.revenue /
                            totalRevenue) *
                          100
                        ).toFixed(1)
                      : 0}
                    %
                  </strong>

                </div>

                <div className="share-bar">

                  <div
                    style={{
                      width: `${
                        totalRevenue > 0
                          ? (
                              selectedCountry.revenue /
                              totalRevenue
                            ) *
                            100
                          : 0
                      }%`,
                    }}
                  />

                </div>

              </div>

              {/* Hint */}

              <div className="country-hint">

                <span className="hint-dot"></span>

                Click another marker to inspect
                its market.

              </div>

            </>
          ) : (

            <div className="no-country">
              Select a country on the map.
            </div>

          )}

        </div>

      </div>

      {/* ======================================================
          MARKET OVERVIEW
          ====================================================== */}

      <div className="table-card">

        <div className="card-header">

          <div>

            <h3>
              Market Overview
            </h3>

            <p>
              Countries ranked by revenue
            </p>

          </div>

        </div>

        <div className="table">

          {/* Table Header */}

          <div className="table-row table-head">

            <span>
              Country
            </span>

            <span>
              Customers
            </span>

            <span>
              Transactions
            </span>

            <span>
              Revenue
            </span>

          </div>

          {/* Table Rows */}

          {countries
            .slice(0, 10)
            .map(
              (country) => (

                <div
                  className="table-row country-row"

                  key={
                    country.country
                  }

                  onClick={() =>
                    setSelectedCountry(
                      country
                    )
                  }
                >

                  <div className="country-name">

                    <div className="country-dot"></div>

                    <span>
                      {country.country}
                    </span>

                  </div>

                  <span>
                    {formatNumber(
                      country.customers
                    )}
                  </span>

                  <span>
                    {formatNumber(
                      country.transactions
                    )}
                  </span>

                  <strong>
                    {formatCurrency(
                      country.revenue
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

export default Countries;