# Unque – Meta Lead Ads Integration with React Native

A real-time lead management proof of concept that connects **Meta Lead Ads** to a **React Native application** using a Node.js backend, Meta Graph API, webhooks, and Socket.IO.

When a user submits a test lead through a Meta Lead Ads form, the backend receives the webhook notification, retrieves the lead information from Meta, and sends it to the connected React Native application in real time.

---

## 1. Project Overview

The goal of this project is to demonstrate how leads generated through Meta Lead Ads can appear automatically in an already-open mobile application without requiring the user to refresh the screen.

The application consists of:

- **Frontend:** React Native with Expo and TypeScript
- **Backend:** Node.js and Express
- **Real-time communication:** Socket.IO
- **Lead data source:** Meta Graph API
- **Event delivery:** Meta Webhooks
- **Public webhook endpoint during development:** ngrok

This is a proof of concept built using Meta's Lead Ads Testing Tool. It does not require running an actual advertisement.

## 2. How the System Works

The complete flow is:

1. A test lead is submitted through a Meta Lead Ads form.
2. Meta sends a `leadgen` webhook notification to the configured backend callback URL.
3. The request reaches the backend through the public ngrok URL.
4. Express receives the webhook at `/webhook`.
5. The backend extracts the `leadgen_id` from the webhook payload.
6. The backend calls the Meta Graph API to retrieve the lead details.
7. Once the lead details are retrieved successfully, the backend broadcasts the lead through Socket.IO.
8. The React Native application receives the `newLead` event.
9. The application updates its state and displays the new lead in the Leads screen without a manual refresh.

### Architecture

```text
       Meta Lead Ads Form
                |
                | Test lead submitted
                v
         Meta Webhooks
                |
                | leadgen notification
                v
          Public ngrok URL
                |
                v
       Node.js + Express API
                |
                | Extract leadgen_id
                v
          Meta Graph API
                |
                | Retrieve lead details
                v
          Backend Service
                |
                | Socket.IO: newLead
                v
         React Native App
                |
                v
          Leads Dashboard
```

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Mobile frontend | React Native |
| Development framework | Expo |
| Programming language | TypeScript / JavaScript |
| Backend runtime | Node.js |
| Backend framework | Express |
| Real-time communication | Socket.IO |
| Meta integration | Meta Graph API |
| Event notifications | Meta Webhooks |
| Webhook tunnelling | ngrok |

## 4. Project Structure

```text
unque-lead-integration/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js
│   │   ├── controllers/
│   │   │   └── webhook.controller.js
│   │   ├── routes/
│   │   │   └── webhook.routes.js
│   │   ├── services/
│   │   │   └── metaLead.service.js
│   │   ├── socket/
│   │   │   └── socket.js
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── services/
│   │   └── types/
│   ├── app.json
│   └── package.json
│
├── .gitignore
├── README.md
└── index.html
```

## 5. Backend Responsibilities

The backend handles three major responsibilities.

### A. Webhook verification

Meta verifies the callback URL using a GET request.

The backend checks the verification token and returns the challenge when the token matches.

### B. Receiving lead notifications

The backend receives POST requests at:

```text
/webhook
```

It checks the webhook object and processes changes for the `leadgen` event.

The `leadgen_id` is extracted from the notification.

### C. Retrieving and broadcasting lead details

The backend uses the Meta Graph API to retrieve the lead information using its lead ID.

After successful retrieval, the lead is broadcast to connected mobile clients through Socket.IO using the event:

```text
newLead
```

## 6. Frontend Responsibilities

The React Native application connects to the backend using Socket.IO.

The Leads screen:

- Establishes a real-time socket connection.
- Listens for the `newLead` event.
- Receives lead details from the backend.
- Updates the displayed lead list.
- Updates the total lead count.
- Displays the lead's available name, email, phone number, and creation date.

The application does not require the user to manually refresh the screen to receive a new lead.

## 7. Prerequisites

Before running the project, install:

- Node.js and npm
- Git
- Expo Go on a physical mobile device
- A Meta Developer account
- A Facebook Page with a Lead Ads form
- ngrok

You also need a Meta application configured for Lead Ads integration and the necessary permissions.

## 8. Local Setup Instructions

### Step 1: Clone the repository

```bash
git clone https://github.com/harshithkasetti/unque-lead-integration.git
cd unque-lead-integration
```

### Step 2: Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Fill in the required Meta application details, Page ID, Page Access Token, webhook verification token, and Graph API version.

Do not commit `.env` to GitHub.

### Step 3: Start the backend

```bash
npm run dev
```

The backend starts on port `5000` by default.

The health-check endpoint is:

```text
http://localhost:5000/
```

The webhook endpoint is:

```text
http://localhost:5000/webhook
```

### Step 4: Expose the backend using ngrok

Open a separate terminal and run:

```bash
ngrok http 5000
```

Copy the HTTPS forwarding URL generated by ngrok.

Configure the Meta webhook callback URL as:

```text
https://YOUR-NGROK-DOMAIN/webhook
```

Use the same verification token configured in the backend `.env` file.

Subscribe the Page webhook to the `leadgen` field.

### Step 5: Configure and start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

In `frontend/src/services/socket.ts`, configure the backend URL to use your computer's local network IP address and port `5000`.

For example:

```typescript
const API_URL = 'http://YOUR-COMPUTER-LAN-IP:5000';
```

Make sure your mobile phone and computer are connected to the same Wi-Fi network.

Start Expo:

```bash
npx expo start
```

Scan the QR code using Expo Go and open the application.

## 9. Meta Configuration

The integration requires:

1. A Meta Developer application.
2. A Facebook Page.
3. A Lead Ads form associated with that Page.
4. A valid Page Access Token with the required lead retrieval permissions.
5. A configured webhook callback URL.
6. The `leadgen` webhook field subscription.
7. Appropriate Page access and lead access permissions.

For testing, use Meta's Lead Ads Testing Tool to generate test leads.

A successful test submission should trigger a webhook notification to the backend.

Meta's Webhooks test feature can also send a sample notification, but a sample webhook does not necessarily represent a retrievable real lead.

## 10. Testing the Integration

1. Start the backend.
2. Start ngrok and verify that its HTTPS URL is configured in Meta.
3. Open the React Native application.
4. Keep the Leads screen open.
5. Open Meta's Lead Ads Testing Tool.
6. Submit a test lead through the configured form.
7. Wait for the lead form test status to show success.
8. Check the backend terminal for the incoming lead notification and successful Graph API retrieval.
9. Confirm that the new lead appears automatically in the React Native application.

### Expected Result

The Leads dashboard should display the newly received lead and update the total lead count without requiring a manual refresh.

## 11. Assumptions and Design Decisions

- The project uses Meta's Lead Ads Testing Tool instead of running a real advertisement.
- A Facebook Page and a Lead Ads form are already configured.
- The backend has the required Meta credentials and permissions.
- ngrok is used to expose the local backend to Meta during development.
- The mobile application is connected to the same local network as the backend when using the local IP address.
- Socket.IO is used for live delivery of leads to connected mobile clients.
- The implementation is a proof of concept and is not intended to be a production deployment.

## 12. Current Limitations

- The current proof of concept uses an in-memory frontend state for displaying received leads; it does not provide persistent database storage.
- Leads broadcast through Socket.IO are delivered to connected clients. Offline clients may miss events unless persistence and synchronization are added.
- ngrok's free forwarding URL may change when its session restarts.
- The local development setup requires the backend and ngrok processes to remain running.
- Production deployment would require secure hosting, persistent storage, stronger webhook validation, access control, and production-ready monitoring.

## 13. Security Considerations

- Meta access tokens and application secrets must be stored in environment variables.
- The `.env` file must not be committed to version control.
- The `.env.example` file should contain placeholders only.
- Production deployments should use HTTPS and restrict CORS to trusted origins.
- Production webhook handling should validate incoming requests and implement appropriate error handling and retry strategies.

## 14. Future Improvements

- Add persistent lead storage using a database.
- Add synchronization for clients that reconnect after being offline.
- Add lead search, filtering, and detailed lead views.
- Add authentication and role-based access.
- Deploy the backend to a secure cloud environment.
- Add logging, monitoring, and automated tests.

## 15. Project Outcome

This project demonstrates a real-time integration between Meta Lead Ads and a React Native mobile application.

It uses webhooks to receive lead notifications, the Meta Graph API to retrieve lead information, and Socket.IO to deliver the information to the mobile application without manual refreshing.

---

**Repository:** https://github.com/harshithkasetti/unque-lead-integration

**Project:** Unque – Meta Lead Ads Real-Time Integration
