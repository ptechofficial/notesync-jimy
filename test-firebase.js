const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc, getDoc, collection, addDoc, getDocs } = require('firebase/firestore');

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
const db = getFirestore(app);

async function testFirebaseConnection() {
  console.log('Testing Firebase Firestore connection...');
  
  try {
    // Test 1: Write a test document
    console.log('\n1. Testing write operation...');
    const testDocRef = doc(db, 'test', 'connection-test');
    await setDoc(testDocRef, {
      message: 'Hello from Firebase!',
      timestamp: new Date(),
      testId: Math.random().toString(36).substr(2, 9)
    });
    console.log('✅ Write operation successful');
    
    // Test 2: Read the test document
    console.log('\n2. Testing read operation...');
    const docSnapshot = await getDoc(testDocRef);
    if (docSnapshot.exists()) {
      console.log('✅ Read operation successful');
      console.log('Document data:', docSnapshot.data());
    } else {
      console.log('❌ Document does not exist');
    }
    
    // Test 3: Add a document to a collection
    console.log('\n3. Testing collection add operation...');
    const notesRef = collection(db, 'notes');
    const docRef = await addDoc(notesRef, {
      title: 'Test Note',
      content: 'This is a test note to verify Firebase connection',
      createdAt: new Date(),
      tags: ['test', 'firebase']
    });
    console.log('✅ Collection add operation successful, Document ID:', docRef.id);
    
    // Test 4: Read from a collection
    console.log('\n4. Testing collection read operation...');
    const querySnapshot = await getDocs(notesRef);
    console.log(`✅ Collection read successful, found ${querySnapshot.size} documents`);
    
    querySnapshot.forEach((doc) => {
      console.log(`Document ${doc.id}:`, doc.data());
    });
    
    console.log('\n🎉 All Firebase tests passed! Your connection is working properly.');
    
  } catch (error) {
    console.error('❌ Firebase test failed:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
  }
}

testFirebaseConnection();
