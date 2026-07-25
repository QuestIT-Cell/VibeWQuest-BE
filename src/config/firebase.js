const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

let serviceAccount;

try {
  // Check if credentials are provided via Base64 encoded environment variable (Production)
  if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
    const buffer = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64');
    serviceAccount = JSON.parse(buffer.toString('utf-8'));
  } else {
    // Fallback to local file for development
    const serviceAccountPath = path.resolve(__dirname, '../secrets/serviceAccountKey.json');
    if (fs.existsSync(serviceAccountPath)) {
      serviceAccount = require(serviceAccountPath);
    } else {
      console.warn("Warning: serviceAccountKey.json not found and FIREBASE_SERVICE_ACCOUNT_BASE64 is not set.");
    }
  }

  if (serviceAccount && !admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log("Firebase Admin SDK initialized successfully.");
  }
} catch (error) {
  console.error("Error initializing Firebase Admin SDK:", error);
}

const db = admin.apps.length ? admin.firestore() : null;

module.exports = { admin, db };
