ShopNGo

CS 4381/5381 – Applied Agile Software Development
Team 10 – Spring 2026

ShopNGo is a modern, multi-role e-commerce web application built from the ground up using React, Vite, Tailwind CSS, and Firebase. The platform dynamically supports Buyers, Sellers, and Admins, providing each user type with customized dashboards, secure routing, and dedicated privileges.

---

Features

- Complete Shopping Experience: Browse products, search with advanced sorting filters, and manage a persistent shopping cart with immediate toast-notification feedback.
- Secure Role-Based Routing: Real-time Firebase Authentication enforces strict access control across buyer, seller, and admin routes.
- Unified Account Dashboard: A seamless account hub where Buyers can view their complete Order History, and approved Sellers gain access to the integrated Seller Center.
- Seller Center: Authorized sellers can dynamically create products with variations (color, size, stock), upload images to Firebase Storage, and visually track their active inventory.
- Admin Pipeline: A dedicated Admin portal for managing the platform, including reviewing and approving incoming "Become a Seller" requests to safely elevate user privileges.
- Modern UI/UX: Completely styled with Tailwind CSS featuring a cohesive blue aesthetic, smooth hover transitions, glassmorphic elements, and mobile-responsive grid layouts.


How to Run the Project

Follow these steps carefully to run the system locally.

1. Install Node.js

Make sure Node.js is installed.
(If not installed, download it from: https://nodejs.org)
Check by running:

node -v
npm -v


2. Clone the Repository
git clone https://github.com/UTEP-CS-SP26/project-repository-agile-10.git
cd project-repository-agile-10

4. Install Dependencies
npm install

This installs all required packages.

4. Set Up Firebase

This project uses Firebase for authentication and data storage.

Create a .env file in the root folder:

touch .env

VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

You can get these values from the Firebase Console.

Important:

Do NOT commit the .env file.

Restart the server after adding the file.

5. Start the Development Server
npm run dev

Open your browser and go to:

http://localhost:

If Something Breaks

Try these commands:

- rm -rf node_modules package-lock.json
- npm install
- npm run dev

If Firebase is not working:
Check your .env file
Restart the dev server 

By Pressing Ctrl + C 
Then Running: npm run dev



Setting Up Tailwind CSS (For Developers)

If you are setting this project up from scratch or need to reinstall Tailwind CSS, follow these steps:

1. Install Tailwind and Peer Dependencies
Run the following command in your project root to install Tailwind CSS and its dependencies:
npm install -D tailwindcss postcss autoprefixer

2. Generate Configuration Files
Initialize the Tailwind and PostCSS config files:
npx tailwindcss init -p

3. Configure Template Paths
Open tailwind.config.js and add the paths to all of your template files. This tells Tailwind where to look for class names:
javascript
@type {import('tailwindcss').Config} 
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
