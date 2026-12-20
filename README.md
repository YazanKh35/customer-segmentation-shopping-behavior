# Customer Segmentation & Shopping Behavior Analysis

An end-to-end data analytics project that analyzes customer purchasing behavior, identifies customer segments using RFM analysis, and presents business insights through an interactive web dashboard.

## Project Overview

Customer Segmentation & Shopping Behavior is a data analytics platform built to understand customer purchasing patterns and help businesses make data-driven decisions.

The project uses the Online Retail dataset to analyze transactions, calculate customer metrics, classify customers into meaningful segments, and visualize shopping behavior across different markets.

The platform provides insights into:
- Customer purchasing frequency and spending behavior.
- Customer lifetime value and revenue contribution.
- RFM-based customer segmentation.
- Monthly revenue trends.
- Geographical customer distribution.
- Product performance and purchasing patterns.

## Dashboard Preview

### Main Dashboard
![Main Dashboard](screenshots/Dashboard.png)

### Customer Segmentation
![Customer Segments](screenshots/Segments.png)

### Customer Analysis
![Customers](screenshots/Customers.png)

### Customer Distribution
![Customer Distribution](screenshots/Customer_Distribution.png)

### Analytics
![Analytics](screenshots/Analytics.png)

### Geographical Analysis
![Countries](screenshots/Countries.png)

### Products
![Products](screenshots/Products.png)

### MongoDB
![MongoDB](screenshots/mongodb.png)

## Technologies Used

| Category | Technologies |
|---|---|
| Programming Language | Python, JavaScript |
| Data Processing | Pandas, NumPy |
| Data Visualization | Matplotlib, Recharts |
| Backend | Flask, Flask-CORS |
| Database | MongoDB |
| Database Integration | PyMongo |
| Frontend | React.js, Vite |
| UI & Styling | CSS, Lucide React |
| API Communication | Axios |
| Version Control | Git, GitHub |

## System Architecture

The project follows a data processing pipeline connected to a full-stack analytics dashboard.

```text
          Online Retail Dataset
                   |
                   v
          Data Exploration
                   |
                   v
          Data Cleaning
                   |
                   v
         Data Validation
                   |
                   v
          MongoDB Database
                   |
                   v
          Data Analysis
                   |
          +--------+--------+
          |                 |
          v                 v
      RFM Analysis     Behavior Analysis
          |                 |
          v                 v
    Segmentation      Business Insights
          |                 |
          +--------+--------+
                   |
                   v
              Flask API
                   |
                   v
             React Frontend
                   |
                   v
          Interactive Dashboard
```

## Data Processing Pipeline

The data processing workflow is divided into nine Python scripts:

| Script | Description |
|---|---|
| `01_explore_data.py` | Explores the dataset and examines its structure and quality. |
| `02_clean_data.py` | Cleans the dataset and handles invalid records. |
| `03_validate_data.py` | Validates the cleaned dataset. |
| `04_load_mongodb.py` | Loads the processed transactions into MongoDB. |
| `05_basic_analysis.py` | Performs basic statistical and business analysis. |
| `06_rfm_analysis.py` | Calculates Recency, Frequency, and Monetary values. |
| `07_customer_segmentation.py` | Classifies customers into behavioral segments. |
| `08_behavior_analysis.py` | Analyzes customer behavior across different dimensions. |
| `09_visualization.py` | Generates charts and visual representations of the analysis. |

## RFM Customer Segmentation

The project uses RFM analysis to evaluate customer behavior based on three dimensions:

- **Recency:** How recently a customer made a purchase.
- **Frequency:** How frequently a customer makes purchases.
- **Monetary:** How much money a customer spends.

Based on these metrics, customers are classified into six segments:

1. High Value
2. Loyal
3. At Risk
4. Potential Loyal
5. Inactive
6. Regular

This segmentation helps identify valuable customers and customers who may require retention strategies.

## Dashboard Features

The interactive dashboard contains six main sections:

### 1. Dashboard Overview
Business KPIs, total revenue, customer count, total orders, average order value, and revenue trends.

### 2. Customers
Customer information, spending metrics, customer search, and top customers.

### 3. Segments
Customer distribution, revenue contribution, and behavioral comparison between segments.

### 4. Analytics
Detailed RFM metrics and customer purchasing behavior.

### 5. Countries
Geographical customer distribution and revenue by country.

### 6. Products
Product performance, revenue contribution, and quantity sold.

## Project Structure

```text
Customer_Segmentation_Shopping_Behavior/
│
├── backend/
│   └── app.py
│
├── dashboard/
│   └── charts/
│
├── data/
│   ├── Online Retail.xlsx
│   ├── cleaned_retail.csv
│   ├── customer_segments.csv
│   ├── rfm_customers.csv
│   ├── country_behavior.csv
│   ├── monthly_behavior.csv
│   └── segment_behavior.csv
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── src/
│   ├── 01_explore_data.py
│   ├── 02_clean_data.py
│   ├── 03_validate_data.py
│   ├── 04_load_mongodb.py
│   ├── 05_basic_analysis.py
│   ├── 06_rfm_analysis.py
│   ├── 07_customer_segmentation.py
│   ├── 08_behavior_analysis.py
│   └── 09_visualization.py
│
├── requirements.txt
└── .gitignore
```

## Installation & Setup

### Prerequisites

Make sure the following tools are installed:

- Python 3.x
- Node.js and npm
- MongoDB Community Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YazanKh35/customer-segmentation-shopping-behavior.git

cd customer-segmentation-shopping-behavior
```

### 2. Set Up Python Environment

```bash
python -m venv venv
```

Activate the environment on Windows:

```powershell
venv\Scripts\activate
```

Install Python dependencies:

```bash
pip install -r requirements.txt
```

### 3. Start MongoDB

Make sure MongoDB is running locally on:

```text
mongodb://localhost:27017
```

The application uses the database:

```text
customer_segmentation
```

### 4. Run the Backend

From the project root:

```bash
python backend/app.py
```

The Flask API runs at:

```text
http://127.0.0.1:5000
```

### 5. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## Backend API Endpoints

The Flask backend provides the following API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/database` | Database connection status |
| GET | `/api/overview` | Overall business metrics |
| GET | `/api/monthly-revenue` | Monthly revenue analysis |
| GET | `/api/segments` | Customer segmentation data |
| GET | `/api/segment-revenue` | Revenue by customer segment |
| GET | `/api/segment-behavior` | Segment behavior metrics |
| GET | `/api/countries` | Geographical analysis |
| GET | `/api/top-customers` | Highest-spending customers |

## Dataset

The project uses the Online Retail dataset, containing historical transactions from a UK-based online retail business.

Dataset source:

[UCI Machine Learning Repository – Online Retail](https://archive.ics.uci.edu/dataset/352/online+retail)

The dataset includes transaction information such as invoice numbers, product codes, quantities, invoice dates, unit prices, customer IDs, and countries.

## Project Results

The analysis produces several business insights, including:

- Identification of six distinct customer segments.
- Measurement of customer spending and purchasing frequency.
- Identification of high-value customers.
- Comparison of revenue across customer segments.
- Analysis of monthly revenue trends.
- Geographical analysis of customer activity.
- Identification of top-performing products.

## Contributors

**Yazan Khaled**

**Muhammad Al Shaban**

## License

This project was developed as part of an academic initiative for academic and educational purposes.
The source code and associated materials are intended for learning, experimentation, and academic reference. Any use, modification, or redistribution of this project should appropriately acknowledge the original contributors.
