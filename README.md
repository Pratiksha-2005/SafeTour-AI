# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",

# 🛡️ SafeTour AI
### Smart Tourist Safety Monitoring & Incident Response System using AI, Geofencing & Blockchain Digital Identity

> **SafeTour AI** is an AI-powered smart tourism safety platform designed to enhance the security and travel experience of domestic and international tourists. The platform combines **Artificial Intelligence**, **Geofencing**, **Blockchain-based Digital Identity**, and **Real-time Emergency Response** to proactively detect risks, recommend safe routes, and provide instant assistance during emergencies.

---

## 📌 Problem Statement

Tourists often face various challenges while traveling, including:

- Unsafe routes and crime-prone areas
- Delayed emergency response
- Lack of verified digital identity
- Language barriers
- Limited awareness of nearby emergency services
- Difficulty reporting incidents in real time

SafeTour AI addresses these challenges through an intelligent, secure, and user-friendly platform.

---

# 🎯 Objectives

- Improve tourist safety using Artificial Intelligence.
- Predict risky areas before incidents occur.
- Provide AI-powered safe route recommendations.
- Detect entry into dangerous zones using Geofencing.
- Enable one-tap SOS with live location sharing.
- Secure tourist identity using Blockchain.
- Assist tourists through a multilingual AI assistant.
- Help government authorities monitor emergencies efficiently.

---

# 🚀 Key Features

## 👤 Tourist Portal

- Secure Authentication
- AI Safety Dashboard
- AI Risk Prediction
- Smart Geofencing
- Safe Route Navigation
- Emergency SOS
- Blockchain Digital Identity
- Incident Reporting
- AI Travel Assistant
- Live Weather Alerts
- Nearby Police
- Nearby Hospitals
- Nearby Embassy
- Emergency Contacts
- Digital Travel Wallet
- Notifications
- Profile Management

---

## 🛡️ Admin Dashboard

- Live Tourist Monitoring
- Live Map Tracking
- SOS Monitoring
- Incident Management
- Police Coordination
- Hospital Coordination
- Embassy Coordination
- Blockchain Verification
- Risk Analytics
- Crime Analytics
- Emergency Dispatch Center
- Reports & Statistics
- User Management

---

# 🤖 AI Features

- AI Risk Prediction
- Crime Analysis
- Weather Analysis
- Crowd Density Analysis
- Safe Route Recommendation
- AI Travel Assistant
- Multilingual Translation
- Emergency Recommendations
- Predictive Risk Score
- Intelligent Safety Alerts

---

# 📍 Smart Geofencing

SafeTour AI continuously monitors tourist location.

### Safe Zone
- Green Alert
- Safe Travel Recommendation

### Warning Zone
- Yellow Alert
- Stay Alert Notification

### Danger Zone
- Red Alert
- Voice Warning
- Push Notification
- Emergency Recommendation
- SOS Suggestion

---

# 🚨 Emergency Response System

One-Tap SOS

Automatically shares

- Live GPS
- Tourist Information
- Digital Identity
- Medical Information
- Emergency Contacts

with

- Police
- Hospital
- Embassy
- Family Members

---

# 🔐 Blockchain Digital Identity

Stores

- Passport
- Visa
- Travel Insurance
- Emergency Contacts
- Blood Group
- Medical Information

Features

- QR Verification
- Polygon Blockchain
- Smart Contract Verification
- Tamper-proof Identity
- Verification History

---

# 🌍 AI Travel Assistant

Supports

- English
- Hindi
- Marathi
- German
- French
- Spanish

Capabilities

- Travel Guidance
- Language Translation
- Emergency Help
- Local Information
- Currency Conversion
- Medical Advice
- Safety Tips
- Nearby Attractions

---

# 🏗️ System Architecture

```text
Tourist Portal
        │
        ▼
Authentication
        │
        ▼
FastAPI Backend
        │
        ▼
AI Risk Engine
        │
        ▼
Geofencing Engine
        │
        ▼
Emergency Response Engine
        │
        ▼
Blockchain Identity
        │
        ▼
PostgreSQL Database
        │
        ▼
Admin Dashboard
```

---

# 💻 Technology Stack

## Frontend

- React.js
- TypeScript
- Vite
- Tailwind CSS
- ShadCN UI
- Framer Motion

---

## Backend

- FastAPI
- Python
- REST API

---

## Database

- PostgreSQL
- Redis

---

## Artificial Intelligence

- Google Gemini API
- Scikit-learn
- TensorFlow
- OpenCV

---

## Blockchain

- Polygon
- Solidity
- IPFS

---

## Authentication

- Firebase Authentication
- JWT

---

## Maps & Location

- Google Maps API
- Google Places API
- Google Geofencing API

---

## Notifications

- Firebase Cloud Messaging
- Twilio

---

## Cloud

- Docker
- AWS
- GitHub Actions

---

# 📂 Project Structure

```
SafeTour-AI/

│

├── frontend/

│ ├── components/

│ ├── pages/

│ ├── layouts/

│ ├── hooks/

│ ├── services/

│ └── assets/

│

├── backend/

│ ├── api/

│ ├── models/

│ ├── routes/

│ ├── services/

│ ├── middleware/

│ └── database/

│

├── blockchain/

│ ├── contracts/

│ ├── scripts/

│ └── artifacts/

│

├── ai/

│ ├── models/

│ ├── prediction/

│ ├── chatbot/

│ └── recommendation/

│

└── docs/
```

---

# 🔄 Application Workflow

1. Tourist logs into the application.
2. Current location is detected.
3. AI analyzes crime, weather, crowd density, and time.
4. Safety score is generated.
5. Safe route is recommended.
6. Geofencing monitors movement.
7. Warning is generated if a dangerous area is detected.
8. Tourist can trigger SOS.
9. Live location is shared with authorities.
10. Admin Dashboard receives emergency.
11. Emergency team is dispatched.
12. Incident status is updated until resolution.

---

# 📊 Dashboard Analytics

- Total Tourists
- Online Users
- Active SOS
- Incidents Reported
- Resolved Cases
- Risk Distribution
- Average Response Time
- Safe Route Success Rate
- Country-wise Tourists

---

# 🔒 Security Features

- JWT Authentication
- Firebase Authentication
- HTTPS
- AES Encryption
- Blockchain Identity
- Secure API Gateway
- Role-Based Access Control
- Data Encryption

---

# 🌟 Future Enhancements

- Offline Emergency Mode
- Smartwatch Integration
- AI Scam Detection
- Drone Emergency Assistance
- AR Navigation
- Voice-Activated SOS
- Smart Tourism Analytics
- IoT Wearable Integration
- Satellite Connectivity
- Predictive Disaster Alerts

---

# 🎯 Target Users

- Domestic Tourists
- International Tourists
- Solo Travelers
- Women Travelers
- Senior Citizens
- Tourism Departments
- Police
- Hospitals
- Disaster Management Authorities
- Smart City Administrations

---

# 📈 Expected Outcomes

- Improved tourist safety
- Faster emergency response
- Reduced travel risks
- Secure identity verification
- Better coordination between authorities
- Enhanced travel experience
- Increased trust in smart tourism

---

# 👨‍💻 Team

**Team Name:** SafeTour Innovators

Project:
**SafeTour AI – Smart Tourist Safety Monitoring & Incident Response System using AI, Geofencing & Blockchain Digital Identity**

---

# 📄 License

This project is developed for educational purposes and hackathon participation.

© 2026 SafeTour AI. All Rights Reserved.
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
