const Ticket = require('../models/Ticket');
const Comment = require('../models/Comment');

// @desc    Get all tickets
// @route   GET /api/tickets
// @access  Private
exports.getTickets = async (req, res) => {
    try {
        let query;
        
        // If admin/superadmin, get all tickets, else only user's tickets
        if (req.user.role === 'admin' || req.user.role === 'superadmin') {
            query = Ticket.find().populate('user', 'name email');
        } else {
            query = Ticket.find({ user: req.user._id }).populate('user', 'name email');
        }

        const tickets = await query.sort({ createdAt: -1 });
        res.status(200).json(tickets);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single ticket
// @route   GET /api/tickets/:id
// @access  Private
exports.getTicket = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id)
            .populate('user', 'name email')
            .populate('assignedTo', 'name email');

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Only allow owner or admin to see ticket
        if (ticket.user._id.toString() !== req.user._id.toString() && req.user.role === 'user') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.status(200).json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create ticket
// @route   POST /api/tickets
// @access  Private
exports.createTicket = async (req, res) => {
    try {
        const { title, description, category, priority } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({ message: 'Please add all required fields' });
        }

        const attachments = req.files ? req.files.map(file => file.path) : [];

        const ticket = await Ticket.create({
            title,
            description,
            category,
            priority,
            user: req.user._id,
            attachments
        });

        res.status(201).json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update ticket status/assignment
// @route   PUT /api/tickets/:id
// @access  Private (Admin only for certain fields)
exports.updateTicket = async (req, res) => {
    try {
        let ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        // Check ownership
        if (ticket.user.toString() !== req.user._id.toString() && req.user.role === 'user') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Only admin can change status and assignedTo
        if (req.user.role === 'user' && (req.body.status || req.body.assignedTo)) {
             // User can only close their own ticket
             if (req.body.status !== 'Closed') {
                return res.status(401).json({ message: 'Only admin can change status/assignment' });
             }
        }

        ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        res.status(200).json(ticket);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private
exports.deleteTicket = async (req, res) => {
    try {
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        if (ticket.user.toString() !== req.user._id.toString() && req.user.role !== 'admin' && req.user.role !== 'superadmin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await ticket.deleteOne();
        res.status(200).json({ success: true, message: 'Ticket removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
