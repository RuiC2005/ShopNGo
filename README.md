ShopNGo

CS 4381/5381 – Applied Agile Software Development
Team 10 – Spring 2026

ShopNGo is a multi-role e-commerce web application built using React and Firebase.
The system supports Buyers, Sellers, and Admins with different privileges.

What This Project Includes

Landing page
- User account system
- Seller product creation page
- View & track products page
- Admin page
- Role-based routing
- Firebase Authentication and Firestore integration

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

http://localhost:####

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
