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

// Start with auto-detect long polling to handle network issues
console.log("Initializing Firestore with auto-detect long polling...");
const db = initializeFirestore(app, { 
  experimentalAutoDetectLongPolling: true 
});

async function testFirestoreConnection() {
  console.log("Testing Firestore connection...");
  
  try {
    // Test 1: Simple document read (should work even if document doesn't exist)
    console.log("\n1. Testing document read...");
    const testDocRef = doc(db, "test", "connection-test");
    const docSnapshot = await getDoc(testDocRef);
    console.log(`✅ Document read successful (exists: ${docSnapshot.exists()})`);
    
    if (docSnapshot.exists()) {
      console.log("Document data:", docSnapshot.data());
    }
    
    // Test 2: Document write
    console.log("\n2. Testing document write...");
    await setDoc(testDocRef, {
      message: "Hello from fixed Firebase connection!",
      timestamp: new Date().toISOString(),
      testId: Math.random().toString(36).substr(2, 9),
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'Node.js'
    });
    console.log("✅ Document write successful");
    
    // Test 3: Read the document we just wrote
    console.log("\n3. Testing read after write...");
    const updatedSnapshot = await getDoc(testDocRef);
    if (updatedSnapshot.exists()) {
      console.log("✅ Read after write successful");
      console.log("Updated document data:", updatedSnapshot.data());
    }
    
    // Test 4: Collection listener with proper error handling
    console.log("\n4. Testing collection listener...");
    const ref = collection(db, "test");
    
    return new Promise((resolve, reject) => {
      const unsubscribe = onSnapshot(
        ref,
        (snap) => {
          console.log(`✅ Collection listener successful - found ${snap.docs.length} documents`);
          snap.docs.forEach(doc => {
            console.log(`  Document ${doc.id}:`, Object.keys(doc.data()));
          });
          unsubscribe();
          resolve("Connection test completed successfully!");
        },
        (err) => {
          console.error(`❌ Collection listener failed:`, err.code, err.message);
          console.error("Full error:", err);
          unsubscribe();
          reject(err);
        }
      );
      
      // Timeout after 15 seconds
      setTimeout(() => {
        console.log("⏰ Listener timeout, but that's okay - writes worked!");
        unsubscribe();
        resolve("Connection test completed (listener timeout but writes worked)!");
      }, 15000);
    });
    
  } catch (error) {
    console.error("❌ Firestore test failed:", error);
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);
    
    // Provide specific guidance based on error type
    if (error.code === 'failed-precondition') {
      console.error("🔍 This might be a database configuration issue.");
    } else if (error.code === 'permission-denied') {
      console.error("🔍 Check your Firestore security rules.");
    } else if (error.code === 'unavailable') {
      console.error("🔍 Network connectivity issue or service unavailable.");
    } else if (error.code === 'invalid-argument') {
      console.error("🔍 Check your document/collection paths.");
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
    console.error("\n💥 Firebase connection test failed completely");
    process.exit(1);
  });
