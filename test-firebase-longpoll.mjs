import { initializeApp } from "firebase/app";
import { initializeFirestore, collection, onSnapshot, doc, setDoc, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDN15Fj2KfcZgi2xbO8N_SGUjWV0VFUMyw",
  authDomain: "notesync-aesi8.firebaseapp.com",
  projectId: "notesync-aesi8",
  storageBucket: "notesync-aesi8.firebasestorage.app",
  messagingSenderId: "953511457009",
  appId: "1:953511457009:web:80d7bd48d1c3b786e3b950",
};

const app = initializeApp(firebaseConfig);

// Force long polling to bypass WebChannel transport issues
console.log("Initializing Firestore with FORCED long polling...");
const db = initializeFirestore(app, { 
  experimentalForceLongPolling: true 
});

async function testFirestoreConnection() {
  console.log("Testing Firestore connection with forced long polling...");
  
  try {
    // Test 1: Simple document read
    console.log("\n1. Testing document read...");
    const testDocRef = doc(db, "test", "connection-test");
    
    // Add timeout to the operation
    const readPromise = getDoc(testDocRef);
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Read operation timeout")), 10000)
    );
    
    const docSnapshot = await Promise.race([readPromise, timeoutPromise]);
    console.log(`✅ Document read successful (exists: ${docSnapshot.exists()})`);
    
    if (docSnapshot.exists()) {
      console.log("Document data:", docSnapshot.data());
    }
    
    // Test 2: Document write
    console.log("\n2. Testing document write...");
    const writeData = {
      message: "Hello from forced long polling!",
      timestamp: new Date().toISOString(),
      testId: Math.random().toString(36).substr(2, 9)
    };
    
    const writePromise = setDoc(testDocRef, writeData);
    const writeTimeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Write operation timeout")), 10000)
    );
    
    await Promise.race([writePromise, writeTimeoutPromise]);
    console.log("✅ Document write successful");
    
    console.log("\n🎉 Firestore connection is working with forced long polling!");
    return "Success with forced long polling!";
    
  } catch (error) {
    console.error("❌ Firestore test failed:", error);
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
    
    if (error.message.includes("timeout")) {
      console.error("🔍 Operation timed out - this suggests connectivity issues");
    }
    
    throw error;
  }
}

testFirestoreConnection()
  .then(result => {
    console.log("\n🎉", result);
    process.exit(0);
  })
  .catch(error => {
    console.error("\n💥 Even forced long polling failed. Let's try one more approach...");
    
    // If this fails, let's check if the database actually exists via REST API
    console.log("Checking if we can reach Firestore REST API directly...");
    
    const https = require('https');
    const projectId = 'notesync-aesi8';
    const apiKey = firebaseConfig.apiKey;
    
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/test/connection-test?key=${apiKey}`;
    
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        console.log("REST API Response status:", res.statusCode);
        if (res.statusCode === 200) {
          console.log("✅ REST API connection successful - database exists!");
          console.log("This means the issue is with the WebSocket/WebChannel transport.");
          console.log("💡 Solution: Use forced long polling in your production code.");
        } else if (res.statusCode === 404) {
          console.log("❌ Database not found via REST API");
          console.log("💡 Solution: Create Firestore database in Firebase Console");
        } else {
          console.log("Response data:", data);
        }
        process.exit(0);
      });
    }).on('error', (err) => {
      console.error("REST API test failed:", err.message);
      process.exit(1);
    });
  });
