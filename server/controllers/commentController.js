const Comment = require('../models/Comment');
const Ticket = require('../models/Ticket');

// @desc    Get comments for a ticket
// @route   GET /api/comments/:ticketId
// @access  Private
exports.getComments = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.ticketId);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Authorization check
        if (ticket.user.toString() !== req.user._id.toString() && req.user.role === 'user') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const comments = await Comment.find({ ticket: req.params.ticketId })
            .populate('user', 'name role')
            .sort({ createdAt: 1 });

        res.status(200).json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a comment to a ticket
// @route   POST /api/comments/:ticketId
// @access  Private
exports.addComment = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.ticketId);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Authorization check
        if (ticket.user.toString() !== req.user._id.toString() && req.user.role === 'user') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const comment = await Comment.create({
            ticket: req.params.ticketId,
            user: req.user._id,
            text: req.body.text,
            attachment: req.body.attachment
        });

        // Update ticket updatedAt
        ticket.updatedAt = Date.now();
        await ticket.save();

        const populatedComment = await Comment.findById(comment._id).populate('user', 'name role');

        res.status(201).json(populatedComment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
