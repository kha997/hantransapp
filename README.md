```markdown
# HanTransApp

HanTransApp is a comprehensive web application designed to manage the complete workflow of HANU Translation Company, streamlining processes from client request submission to final delivery and customer care. The system features automated quotation generation, payment processing, task assignment, progress tracking, and long-term customer relationship management.

## Overview

HanTransApp comprises two main components: a ReactJS-based frontend and an Express-based backend. The frontend leverages Vite for development and uses the Shadcn-UI component library with Tailwind CSS for styling. It runs on port 5173. The backend implements REST API endpoints with MongoDB as the database, utilizing the Mongoose ORM and runs on port 3000. Both parts are managed and run concurrently using the `npm run start` command.

### Architecture and Technologies
- **Frontend:** ReactJS, Vite, Shadcn-UI, Tailwind CSS, Axios for API requests.
- **Backend:** Express, MongoDB, Mongoose, JWT for authentication, various services like email communication (SendGrid), payment processing (Stripe/PayPal), and real-time notifications (Socket.io/Pusher).
- **Storage & Security:** AWS S3/Google Cloud Storage for document management, Auth0/Firebase Auth for authentication.
- **Analytics:** Chart.js/D3.js for data visualization.
- **AI Services:** Azure Document Intelligence and Azure Translator API for document translation.

### Project Structure
- **client/** - Contains the ReactJS frontend code.
  - `components/` - Reusable UI components.
  - `pages/` - Page components for routing.
  - `api/` - API requests and mock data definitions.
  - `contexts/` - Contexts for authentication and permissions.
- **server/** - Contains the Express backend code.
  - `routes/` - API route definitions.
  - `models/` - Mongoose models for database schemas.
  - `services/` - Business logic for entities.
  - `utils/` - Utility functions for authentication, file handling, etc.

## Features

- **User Roles & Access:** Multiple roles including Admin, Accountant, Sales Manager, Translator/Contractor, and Client, each with specific access.
- **Client Request Submission:** Comprehensive form for clients to submit translation requests with real-time price calculation and instant quotations.
- **Order Management:** Dashboard for managing and tracking orders, task assignments, and automated status notifications.
- **Contractor Management:** Profiles and task portals for contractors, including performance tracking and secure document handling.
- **Secure Document Management:** Encrypted storage with robust access controls and a secure file handling system.
- **Financial Management:** Payment tracking, automated invoice generation, and detailed financial reports.
- **Customer Relationship Management:** Client portals for managing orders, preferences, and direct messaging with project managers.
- **System Configuration:** Customizable pricing rules, workflow configurations, and notifications.
- **AI-Powered Translation:** Document translation using Azure-based services, preserving original layout and structure.

## Getting Started

### Requirements
To run HanTransApp, ensure you have the following technologies set up on your computer:
- Node.js (>=14.x)
- npm (>=6.x)
- MongoDB (running instance)
- A cloud storage service (AWS S3 or Google Cloud Storage)
- Credentials for SendGrid/Mailgun, Stripe/PayPal, and Azure services.

### Quickstart
1. **Clone the Repository:**
   ```sh
   git clone https://github.com/yourusername/HanTransApp.git
   cd HanTransApp
   ```

2. **Install Dependencies:**
   ```sh
   npm install
   ```

3. **Set Up Environment Variables:**
   Create a `.env` file in the `server/` directory and add the following environment variables:
   ```sh
   PORT=3000
   MONGODB_URL=your_mongodb_connection_string
   SESSION_SECRET=your_session_secret
   SENDGRID_API_KEY=your_sendgrid_api_key
   STRIPE_API_KEY=your_stripe_api_key
   AZURE_OCR_KEY=your_azure_ocr_key
   AZURE_TRANSLATOR_KEY=your_azure_translator_key
   ```

4. **Start the Application:**
   ```sh
   npm run start
   ```

   The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:3000`.

### License
The project is proprietary (not open source). 

```

