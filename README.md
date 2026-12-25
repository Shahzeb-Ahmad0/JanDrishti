
# JanDrishti — India Census Analytics Dashboard

![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Java](https://img.shields.io/badge/Java_21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

## Overview

JanDrishti is a full-stack census analytics platform designed to make India's demographic and socioeconomic census data accessible, understandable, and interactive.

The platform enables users to explore national, state, and district-level census statistics through a modern dashboard, compare regional demographics, analyze historical population trends, and track upcoming Census 2027 releases.

JanDrishti aims to bridge the gap between complex government datasets and meaningful public insights.

## Live Demo

- **Frontend:** https://jandrishty.netlify.app/
- **Backend API:** https://jandrishti-h70o.onrender.com/api/v1/census/2011/region
- **Official Data Source:** https://censusindia.gov.in/

> The backend is hosted on Render's free tier. Initial requests may take longer due to cold starts.

## Key Features

### National Census Dashboard
- Total population statistics
- Male and female population distribution
- Rural and urban population distribution
- Population density
- Population growth rate
- Sex ratio

### States and Districts
- State and union territory-level demographic statistics
- District-wise census data
- Searchable regional data
- Detailed regional demographic profiles

### Religion Analytics
- Religion-wise population distribution
- Population counts and percentage breakdowns
- Regional religious demographics, subject to data availability

### Caste Analytics
- Officially available caste-related census statistics
- Scheduled Caste and Scheduled Tribe demographics
- Regional population distribution

### Education and Literacy
- Overall literacy rate
- Male and female literacy rates
- Regional literacy comparisons
- Gender-based literacy gap analysis

### Regional Comparison
- Compare demographic indicators across regions
- Identify differences in population, literacy, density, and growth

### Historical Census
- Explore historical census datasets
- Analyze demographic changes over time
- Compare population trends across census years

### Census 2027 Tracker
- Scheduled monitoring of official census releases
- Census publication status tracking
- Architecture designed to accommodate future census datasets
- Data availability indicators for unpublished statistics

### User Experience
- Responsive dashboard
- Light and dark modes
- Interactive data visualizations
- Search and census year selection
- Loading, error, and data availability states

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React.js, Vite, Tailwind CSS |
| Routing | React Router |
| API Communication | Axios, REST APIs |
| Icons | Lucide React |
| Backend | Java 21, Spring Boot |
| Data Persistence | Spring Data JPA, Hibernate |
| Database | MySQL, TiDB Cloud |
| Task Scheduling | Spring Scheduler |
| Build Tools | Maven, npm |
| Containerization | Docker |
| Frontend Hosting | Netlify |
| Backend Hosting | Render |
| Version Control | Git, GitHub |

## System Architecture

```text
              Client / Browser
                     |
                     v
          React + Tailwind CSS
               (Netlify)
                     |
                 REST APIs
                     |
                     v
            Spring Boot Backend
              (Render / Docker)
                     |
           Spring Data JPA / JDBC
                     |
                     v
              TiDB Cloud Database
```

The application follows a decoupled client-server architecture, separating presentation, business logic, and data persistence.

## Project Structure

```text
JanDrishti/
|
|-- Backend/
|   |-- jandrishti-backend/
|       |-- src/
|       |-- pom.xml
|       |-- Dockerfile
|       |-- local.properties
|
|-- Frontend/
|   |-- JanDrishti/
|       |-- public/
|       |-- src/
|       |-- package.json
|       |-- vite.config.js
|       |-- index.html
|
|-- .gitignore
|-- README.md
```

The `local.properties` file contains private local configuration and must not be committed to GitHub.

## Getting Started

### Prerequisites

- Java JDK 21
- Maven
- Node.js and npm
- MySQL or TiDB Cloud database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/JanDrishti.git
cd JanDrishti
```

### 2. Configure the Backend

```bash
cd Backend/jandrishti-backend
```

Create a `local.properties` file and configure your database credentials.

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/jandrishti_db?createDatabaseIfNotExist=true
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

Ensure Spring Boot is configured to load the local properties file.

Run the backend:

```bash
mvn spring-boot:run
```

The local backend runs at:

```text
http://localhost:8080
```

### 3. Configure the Frontend

Open a separate terminal from the repository root.

```bash
cd Frontend/JanDrishti
npm install
```

Configure the frontend API base URL in your environment file according to the Axios client configuration.

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

### 4. Build for Production

```bash
npm run build
```

## REST API

Example endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/census/2011/region` | National census statistics |
| GET | `/api/v1/census/2011/dashboard` | Census dashboard data |

Example API response:

```json
{
  "year": 2011,
  "name": "All India",
  "population": 1210854977,
  "male": 623270258,
  "female": 587584719,
  "literacy": 72.98,
  "maleLiteracy": 80.88,
  "femaleLiteracy": 64.63
}
```

## Deployment

| Component | Platform |
|-----------|----------|
| Frontend | Netlify |
| Backend | Render |
| Database | TiDB Cloud |
| Backend Container | Docker |

Database credentials are managed through private configuration and deployment secrets rather than being hardcoded in the source code.

## Future Enhancements

- Poverty and socioeconomic indicator analysis
- Data-driven regional development recommendations
- Identification of regions with educational infrastructure needs
- Healthcare infrastructure demand analysis
- Recommendations for establishing schools and hospitals
- Advanced demographic trend analysis
- Integration with additional official government datasets
- Enhanced Census 2027 data ingestion and validation

## Data Sources

JanDrishti uses publicly available official census datasets published by the Census of India.

- Census of India: https://censusindia.gov.in/
- Office of the Registrar General and Census Commissioner, India

Data availability may vary across census years, geographical regions, and demographic categories.

## Disclaimer

JanDrishti is an independent educational and analytical project. It is not affiliated with, endorsed by, or operated by the Government of India.

The platform presents census statistics for educational and informational purposes. Future census statistics will be incorporated subject to official publication, availability, and verification.

## Developer

**Shahzeb Ahmad**

- B.Tech in Computer Science and Engineering
- United University, Prayagraj
- Full-Stack Developer
- Java, Spring Boot, React.js and REST API Development

---

**JanDrishti — Understanding India Through Data.**

If you find this project useful, consider giving the repository a star.
