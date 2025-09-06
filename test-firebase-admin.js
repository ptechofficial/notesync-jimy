const admin = require('firebase-admin');

// Initialize Firebase Admin SDK with project ID
admin.initializeApp({
  projectId: 'notesync-aesi8'
});

const db = admin.firestore();

async function testFirebaseAdminConnection() {
  console.log('Testing Firebase Admin SDK connection...');
  
  try {
    // Test 1: Write a test document
    console.log('\n1. Testing write operation with Admin SDK...');
    const testDocRef = db.collection('test').doc('admin-test');
    await testDocRef.set({
      message: 'Hello from Firebase Admin SDK!',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      testId: Math.random().toString(36).substr(2, 9)
    });
    console.log('✅ Admin SDK write operation successful');
    
    // Test 2: Read the test document
    console.log('\n2. Testing read operation with Admin SDK...');
    const docSnapshot = await testDocRef.get();
    if (docSnapshot.exists) {
      console.log('✅ Admin SDK read operation successful');
      console.log('Document data:', docSnapshot.data());
    } else {
      console.log('❌ Document does not exist');
    }
    
    // Test 3: Add a document to a collection
    console.log('\n3. Testing collection add operation with Admin SDK...');
    const notesRef = db.collection('notes');
    const docRef = await notesRef.add({
      title: 'Test Note from Admin SDK',
      content: 'This is a test note to verify Firebase Admin SDK connection',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      tags: ['test', 'firebase', 'admin']
    });
    console.log('✅ Admin SDK collection add operation successful, Document ID:', docRef.id);
    
    // Test 4: Read from a collection
    console.log('\n4. Testing collection read operation with Admin SDK...');
    const querySnapshot = await notesRef.get();
    console.log(`✅ Admin SDK collection read successful, found ${querySnapshot.size} documents`);
    
    querySnapshot.forEach((doc) => {
      console.log(`Document ${doc.id}:`, doc.data());
    });
    
    console.log('\n🎉 All Firebase Admin SDK tests passed! Your connection is working properly.');
    
  } catch (error) {
    console.error('❌ Firebase Admin SDK test failed:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    if (error.details) {
      console.error('Error details:', error.details);
    }
  }
  
  // Close the app
  admin.app().delete();
}

testFirebaseAdminConnection();
