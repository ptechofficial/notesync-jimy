import { initializeApp } from "firebase/app";
import { initializeFirestore, getFirestore, collection, onSnapshot, doc, setDoc, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDN15Fj2KfcZgi2xbO8N_SGUjWV0VFUMyw",
  authDomain: "notesync-aesi8.firebaseapp.com",
  projectId: "notesync-aesi8",
  storageBucket: "notesync-aesi8.firebasestorage.app",
  messagingSenderId: "953511457009",
  appId: "1:953511457009:web:80d7bd48d1c3b786e3b950",
};

const app = initializeApp(firebaseConfig);

// Try Option A: Explicit default database
console.log("Testing Option A: Explicit default database...");
const dbA = getFirestore(app, "(default)");

// Try Option B: Auto-detect long polling for network issues
console.log("Testing Option B: Auto-detect long polling...");
const dbB = initializeFirestore(app, { 
  experimentalAutoDetectLongPolling: true 
}, "(default)");

async function testConnection(db, label) {
  console.log(`\n=== Testing ${label} ===`);
  
  try {
    // Test 1: Simple document read
    console.log("1. Testing document read...");
    const testDocRef = doc(db, "test", "connection-test");
    const docSnapshot = await getDoc(testDocRef);
    console.log(`✅ Document read successful (exists: ${docSnapshot.exists()})`);
    
    // Test 2: Document write
    console.log("2. Testing document write...");
    await setDoc(testDocRef, {
      message: `Hello from ${label}!`,
      timestamp: new Date().toISOString(),
      testId: Math.random().toString(36).substr(2, 9)
    });
    console.log("✅ Document write successful");
    
    // Test 3: Collection listener
    console.log("3. Testing collection listener...");
    const ref = collection(db, "test");
    
    return new Promise((resolve, reject) => {
      const unsubscribe = onSnapshot(
        ref,
        (snap) => {
          console.log(`✅ Collection listener successful - found ${snap.docs.length} documents`);
          snap.docs.forEach(doc => {
            console.log(`  Document ${doc.id}:`, doc.data());
          });
          unsubscribe();
          resolve(`${label} connection working!`);
        },
        (err) => {
          console.error(`❌ Collection listener failed:`, err.code, err.message);
          unsubscribe();
          reject(err);
        }
      );
      
      // Timeout after 10 seconds
      setTimeout(() => {
        unsubscribe();
        reject(new Error("Timeout waiting for listener"));
      }, 10000);
    });
    
  } catch (error) {
    console.error(`❌ ${label} failed:`, error.code, error.message);
    throw error;
  }
}

async function runTests() {
  try {
    // Test Option A first
    await testConnection(dbA, "Option A (Explicit default DB)");
  } catch (error) {
    console.log("Option A failed, trying Option B...");
    
    try {
      await testConnection(dbB, "Option B (Auto-detect long polling)");
    } catch (error2) {
      console.log("Option B also failed, trying forced long polling...");
      
      // Try Option C: Force long polling
      const dbC = initializeFirestore(app, { 
        experimentalForceLongPolling: true 
      }, "(default)");
      
      await testConnection(dbC, "Option C (Forced long polling)");
    }
  }
  
  console.log("\n🎉 Firebase connection test completed successfully!");
}

runTests().catch(error => {
  console.error("\n💥 All connection attempts failed:", error);
  process.exit(1);
});
