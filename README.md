
# IntelliStock – AI-Powered Inventory & Demand Forecasting

A full-stack inventory management and demand forecasting application built using React, Java Spring Boot, MySQL, and Python FastAPI.

## Features

- Product CRUD operations and search
- Stock-in and stock-out transactions
- Sales recording with automatic stock reduction
- Dashboard with inventory KPIs
- Low-stock alerts
- Python-based demand forecasting
- REST API integration
- Input validation and starter tests

## Technology Stack

- **Frontend:** React, Vite
- **Backend:** Java 17, Spring Boot 3, Spring Data JPA
- **Database:** MySQL 8
- **AI Service:** Python, FastAPI, scikit-learn
- **Tools:** VS Code, Docker

## Project Architecture

- `frontend/` – React application
- `backend/` – Java Spring Boot REST API
- `ai-service/` – Python FastAPI forecasting service
- `docker-compose.yml` – MySQL database configuration

## Requirements (Windows)

1. JDK 17
2. Node.js 20 or later
3. Python 3.10 or later
4. Apache Maven 3.9+
5. MySQL 8 or Docker Desktop
6. VS Code (recommended)

## Environment Configuration

The project uses environment variables to protect database credentials.

Create a `.env` file in the project root:

```env
DB_ROOT_PASSWORD=your_private_root_password
DB_USERNAME=intellistock_user
DB_PASSWORD=your_private_password
```

Use your own private passwords. Never upload the `.env` file to GitHub.

The Java backend also requires `DB_USERNAME` and `DB_PASSWORD` to be set in the terminal environment before starting the application.

## How to Run the Project

### A. Start MySQL

From the project root:

```powershell
docker compose up -d mysql
```

Make sure Docker Desktop is running.

If you use an existing MySQL installation instead, create a database named `intellistock` and configure the database connection accordingly.

### B. Start Python AI Service

Open a terminal:

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

If PowerShell blocks activation:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

AI health check: http://localhost:8001/health

API documentation: http://localhost:8001/docs

### C. Start Java Backend

Open a second terminal.

Set the database environment variables using the same values as your root `.env` file:

```powershell
$env:DB_USERNAME="intellistock_user"
$env:DB_PASSWORD="your_private_password"
```

Then run:

```powershell
cd backend
mvn spring-boot:run
```

Backend API: http://localhost:8080

Backend health check: http://localhost:8080/api/health

### D. Start React Frontend

Open a third terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

http://localhost:5173

## First Use

1. Open the frontend application.
2. Add products from the Products section.
3. Record sales from the Sales section.
4. Stock is automatically reduced when a sale is recorded.
5. Open Forecast and select a product.
6. Generate a demand prediction.
7. View inventory statistics and low-stock alerts on the Dashboard.

## Main API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health |
| GET | `/api/products` | List and search products |
| POST | `/api/products` | Create product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |
| POST | `/api/products/{id}/stock` | Adjust stock |
| GET | `/api/sales` | List sales |
| POST | `/api/sales` | Record sale |
| GET | `/api/dashboard` | Dashboard summary |
| GET | `/api/forecast/{productId}?days=7` | Demand forecast |

## Demand Forecasting

The Java backend communicates with the Python AI service to generate demand predictions.

The current implementation uses a 7-day moving-average baseline to estimate future product demand.

This is an explainable starter forecasting model and is not a guarantee of actual future demand.

## Tests

### Python Tests

```powershell
cd ai-service
pip install -r requirements.txt
pytest
```

### Java Tests

```powershell
cd backend
mvn test
```

## Future Improvements

- User authentication and role-based access
- Advanced demand forecasting models
- Model evaluation using real sales data
- Production deployment and monitoring

## Important Notes

- Never commit database passwords or API secrets to GitHub.
- Keep `.env` files private.
- Change demo credentials before public deployment.
- Add authentication and authorization before production use.
- Forecast predictions should be evaluated using real sales data before making accuracy claims.

---

**IntelliStock – Smart Inventory Management with AI-Powered Demand Forecasting.**
