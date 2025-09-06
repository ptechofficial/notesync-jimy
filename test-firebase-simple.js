const { initializeApp } = require('firebase/app');
const { getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, collection, addDoc, getDocs } = require('firebase/firestore');

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDN15Fj2KfcZgi2xbO8N_SGUjWV0VFUMyw",
  authDomain: "notesync-aesi8.firebaseapp.com",
  projectId: "notesync-aesi8",
  storageBucket: "notesync-aesi8.firebasestorage.app",
  messagingSenderId: "953511457009",
  appId: "1:953511457009:web:80d7bd48d1c3b786e3b950"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

async function testFirebaseConnection() {
  console.log('Testing Firebase Firestore connection...');
  console.log('Project ID:', firebaseConfig.projectId);
  
  try {
    // First, let's test a simple operation
    console.log('\n1. Testing basic Firestore initialization...');
    console.log('Firestore instance created successfully');
    
    // Test 2: Try to get a document that might not exist (this should work even if the doc doesn't exist)
    console.log('\n2. Testing simple read operation...');
    const testDocRef = doc(db, 'test', 'connection-test');
    const docSnapshot = await getDoc(testDocRef);
    console.log('✅ Read operation completed (document exists:', docSnapshot.exists(), ')');
    
    if (docSnapshot.exists()) {
      console.log('Document data:', docSnapshot.data());
    }
    
    // Test 3: Try to write a document
    console.log('\n3. Testing write operation...');
    await setDoc(testDocRef, {
      message: 'Hello from Firebase!',
      timestamp: new Date().toISOString(),
      testId: Math.random().toString(36).substr(2, 9)
    });
    console.log('✅ Write operation successful');
    
    // Test 4: Read the document we just wrote
    console.log('\n4. Testing read after write...');
    const updatedSnapshot = await getDoc(testDocRef);
    if (updatedSnapshot.exists()) {
      console.log('✅ Read after write successful');
      console.log('Document data:', updatedSnapshot.data());
    }
    
    console.log('\n🎉 Firebase connection is working properly!');
    
  } catch (error) {
    console.error('❌ Firebase test failed:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    // Additional debugging information
    if (error.code === 'unavailable') {
      console.error('🔍 This might be a network connectivity issue or the Firestore service is unavailable.');
    } else if (error.code === 'permission-denied') {
      console.error('🔍 This is a permission issue. Check your Firestore security rules.');
    } else if (error.code === 'not-found') {
      console.error('🔍 The Firestore database or project might not exist or be properly configured.');
    }
  }
}

testFirebaseConnection();
