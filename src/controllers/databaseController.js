const crypto = require('crypto');
const { db, admin } = require('../config/firebase');

const ROOT_COLLECTION = 'VibeWQuest';

exports.initializeStudent = async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ error: 'Firestore database not initialized.' });
    }

    // Generate a random 4-byte hex string
    const studentId = crypto.randomBytes(4).toString('hex');
    
    // Write placeholder document
    const studentRef = db.collection(ROOT_COLLECTION).doc(studentId);
    await studentRef.set({
      initializedAt: admin.firestore.FieldValue.serverTimestamp(),
      status: 'active'
    });

    const apiUrl = `${req.protocol}://${req.get('host')}/api/v1/${studentId}`;

    res.status(200).json({
      studentId,
      apiUrl
    });
  } catch (error) {
    console.error('Error initializing student:', error);
    res.status(500).json({ error: 'Failed to initialize student.', details: error.message });
  }
};

exports.createDocument = async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ error: 'Firestore database not initialized.' });
    }

    const { studentId, collectionName } = req.params;
    const data = req.body;

    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'Request body cannot be empty.' });
    }

    const collectionRef = db.collection(ROOT_COLLECTION).doc(studentId).collection(collectionName);
    const docRef = await collectionRef.add(data);

    res.status(201).json({
      success: true,
      message: 'Document created successfully.',
      documentId: docRef.id
    });
  } catch (error) {
    console.error('Error creating document:', error);
    res.status(500).json({ error: 'Failed to create document.', details: error.message });
  }
};

exports.getDocuments = async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ error: 'Firestore database not initialized.' });
    }

    const { studentId, collectionName } = req.params;

    const collectionRef = db.collection(ROOT_COLLECTION).doc(studentId).collection(collectionName);
    const snapshot = await collectionRef.get();

    if (snapshot.empty) {
      return res.status(200).json({ documents: [] });
    }

    const documents = [];
    snapshot.forEach(doc => {
      documents.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.status(200).json({
      documents
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ error: 'Failed to fetch documents.', details: error.message });
  }
};

exports.updateDocument = async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ error: 'Firestore database not initialized.' });
    }

    const { studentId, collectionName, documentId } = req.params;
    const data = req.body;

    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'Request body cannot be empty.' });
    }

    const docRef = db.collection(ROOT_COLLECTION).doc(studentId).collection(collectionName).doc(documentId);
    await docRef.set(data, { merge: true });

    res.status(200).json({
      success: true,
      message: 'Document updated successfully.'
    });
  } catch (error) {
    console.error('Error updating document:', error);
    res.status(500).json({ error: 'Failed to update document.', details: error.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ error: 'Firestore database not initialized.' });
    }

    const { studentId, collectionName, documentId } = req.params;

    const docRef = db.collection(ROOT_COLLECTION).doc(studentId).collection(collectionName).doc(documentId);
    await docRef.delete();

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully.'
    });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ error: 'Failed to delete document.', details: error.message });
  }
};
