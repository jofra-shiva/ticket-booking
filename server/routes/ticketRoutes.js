const express = require('express');
const router = express.Router();
const {
    getTickets,
    getTicket,
    createTicket,
    updateTicket,
    deleteTicket,
} = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

const upload = require('../middleware/upload');

router.route('/').get(protect, getTickets).post(protect, upload.array('attachments', 5), createTicket);
router
    .route('/:id')
    .get(protect, getTicket)
    .put(protect, updateTicket)
    .delete(protect, deleteTicket);

module.exports = router;
