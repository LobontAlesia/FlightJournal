# Flight Journal 🌍  

## Overview

**Flight Journal** is a lightweight web application that allows users to record, store, and visually explore their flight history on an interactive world map.

The application acts as a digital travel journal: each flight is saved securely in the public cloud and instantly visualized as a route between cities.

---

## What the Application Does

With **Flight Journal**, users can:

- Add flights by entering departure and destination cities
- Store flight data securely in a public cloud backend
- View all saved flights in a structured list
- Visualize flight routes on a global map
- Delete flights instantly


---

## Cloud Components

- AWS API Gateway — public REST API
- AWS Lambda — serverless backend logic
- AWS DynamoDB — managed NoSQL cloud database

All backend components are hosted in a public cloud and operate using a serverless model.

---

## Frontend Technologies

- React
- TypeScript
- Vite
- D3.js (geographical route visualization)

---

## Quick evaluation (how to run)

### Prerequisites
- Node.js 16+ and npm (Windows)

### Run locally (frontend only)

Open PowerShell or CMD and run:

    npm install
    npm run dev

Open the application in a browser:

    http://localhost:5173

---

## Known Limitations

- No user authentication
- No offline support
- Intended for educational and demonstration purposes

---


## Possible Future Improvements

- User accounts and authentication
- Flight statistics (distance, number of flights, countries visited)
- Filtering and search functionality
- Data export/import


