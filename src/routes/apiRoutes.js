const express = require('express');
const router = express.Router();
const databaseController = require('../controllers/databaseController');

// GET /api/v1/init
router.get('/init', databaseController.initializeStudent);

// GET /api/v1/:studentId/:collectionName
router.get('/:studentId/:collectionName', databaseController.getDocuments);

// POST /api/v1/:studentId/:collectionName
router.post('/:studentId/:collectionName', databaseController.createDocument);

module.exports = router;
