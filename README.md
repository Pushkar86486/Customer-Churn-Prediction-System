# Customer Churn Prediction System

An end-to-end machine learning project designed to predict customer churn in the telecommunications industry. The system analyzes customer information and service usage patterns to identify customers who are likely to discontinue a service.

**Project Type:** College Minor Project  
**Domain:** Machine Learning | Data Science | Full-Stack Development  
**Status:** Machine Learning Model Available | Full-Stack Development in Progress

---

## Project Overview

Customer churn is a major challenge for telecommunications companies. Losing existing customers can affect revenue, increase customer acquisition costs, and reduce long-term business growth.

The **Customer Churn Prediction System** uses machine learning to analyze customer data and predict whether a customer is likely to leave a telecom service.

The project aims to transform the existing machine learning model into a complete web application where users can enter customer details, receive churn predictions, and explore customer churn patterns through an interactive dashboard.

## Objectives

- Analyze customer information and identify churn patterns.
- Predict whether a customer is likely to leave a telecom service.
- Understand the factors influencing customer churn.
- Provide an interactive interface for making predictions.
- Maintain prediction history and visualize analytical insights.
- Help businesses identify customers who may require retention strategies.

## Key Features

### Current Machine Learning Implementation

- Exploratory Data Analysis (EDA).
- Customer churn pattern analysis.
- Machine learning-based churn prediction.
- Model saved as a reusable `.pkl` file.
- Data preprocessing and feature transformation.

### Planned Full-Stack Features

- Modern and responsive web interface.
- Customer information input form.
- Real-time prediction through a backend API.
- Churn probability and prediction results.
- Customer prediction history.
- Interactive analytics dashboard.
- Publicly accessible deployment.

## Exploratory Data Analysis

The analysis of the telecommunications customer dataset revealed several important churn patterns:

| Factor | Observation |
|---|---|
| Contract Type | Month-to-month customers show higher churn. |
| Payment Method | Customers using manual payment methods show higher churn. |
| Internet Service | Fiber optic customers show relatively higher churn. |
| Customer Tenure | Customers with shorter tenure are more likely to leave. |
| Support Services | Customers without support and security services show higher churn. |
| Monthly Charges | Customers who churn generally have higher monthly charges. |

These observations can help businesses identify customers who may be at greater risk of leaving.

## Machine Learning Model

The project uses a trained machine learning model to classify customers into two categories:

- **Churn:** The customer is predicted to leave the service.
- **No Churn:** The customer is predicted to continue using the service.

The trained model is stored in a serialized `.pkl` file so it can be loaded and used for predictions without training the model every time.

The existing model and preprocessing artifacts will be retained during the full-stack development process.

## Technology Stack

### Existing Implementation

- Python
- Pandas
- NumPy
- Scikit-learn
- Matplotlib
- Seaborn
- Streamlit
- Joblib

### Planned Full-Stack Architecture

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Frontend Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Python FastAPI |
| Machine Learning | Scikit-learn |
| Model Storage | Pickle / Joblib |
| Database | Supabase PostgreSQL |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git and GitHub |

*The planned technologies will be integrated as development progresses.*

## System Architecture

The intended full-stack application will follow this architecture:

```text
                  USER
                    |
                    v
             REACT FRONTEND
                    |
                    v
               FASTAPI
                BACKEND
                    |
            +-------+-------+
            |               |
            v               v
         ML MODEL        SUPABASE
        (.pkl files)     DATABASE
            |               |
            v               v
        PREDICTION      PREDICTION
          RESULT         HISTORY
            |
            v
       FRONTEND DISPLAY
```

## Project Structure

The intended full-stack project structure:

```text
Customer-Churn-Prediction-System/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── assets/
│   │   └── App.jsx
│   └── package.json
│
├── backend/
│   ├── models/
│   │   ├── customer_churn_model.pkl
│   │   ├── scaler.pkl
│   │   └── model_columns.pkl
│   │
│   ├── routes/
│   ├── services/
│   ├── main.py
│   └── requirements.txt
│
├── notebooks/
│   └── Telecom_Customer_Churn_Prediction.ipynb
│
├── reports/
│   └── Customer_Churn_EDA_Report.pdf
│
├── app.py
├── README.md
└── .gitignore
```

*This is the proposed structure. The actual repository structure may differ while development is in progress.*

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Pushkar86486/Customer-Churn-Prediction-System.git
```

### 2. Navigate to the Project Directory

```bash
cd Customer-Churn-Prediction-System
```

### 3. Create a Python Virtual Environment

```bash
python -m venv venv
```

Activate the environment on Windows:

```bash
venv\Scripts\activate
```

### 4. Install Dependencies

If the existing `requirements.txt` is available:

```bash
pip install -r requirements.txt
```

### 5. Run the Existing Streamlit Application

```bash
streamlit run app.py
```

The application will be available at the local Streamlit address displayed in your terminal.

*The React frontend and FastAPI backend setup instructions will be added after their implementation.*

## Deployment

The planned deployment architecture is:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | Supabase |
| Source Code | GitHub |

The objective is to make the application accessible through a public URL without requiring users to run it on localhost.

**Live Application:** Coming Soon

**Backend API:** Coming Soon

## Future Enhancements

- Complete React-based frontend.
- FastAPI-based prediction service.
- Secure database integration.
- User authentication and authorization.
- Prediction history and customer management.
- Advanced churn analytics and visualizations.
- Model performance monitoring.
- Cloud deployment and production optimization.

## Business Applications

The system can help telecommunications businesses:

- Identify customers who may discontinue their subscriptions.
- Understand factors contributing to customer churn.
- Develop targeted customer retention strategies.
- Improve customer engagement.
- Make data-driven business decisions.

## Repository

**GitHub:** [Customer Churn Prediction System](https://github.com/Pushkar86486/Customer-Churn-Prediction-System)

## Author

**Pushkar Agrawal**

GitHub: [@Pushkar86486](https://github.com/Pushkar86486)

---

*Customer Churn Prediction System — Turning customer data into actionable business insights.*