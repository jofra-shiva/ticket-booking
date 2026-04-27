const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const path = require('path');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
});

// Body parser
app.use(express.json());
app.use(cors());

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));

// Admin specific route for analytics
app.get('/api/admin/stats', require('./middleware/auth').protect, require('./middleware/auth').authorize('admin', 'superadmin'), async (req, res) => {
    try {
        const Ticket = require('./models/Ticket');
        const User = require('./models/User');

        const totalTickets = await Ticket.countDocuments();
        const openTickets = await Ticket.countDocuments({ status: 'Open' });
        const inProgressTickets = await Ticket.countDocuments({ status: 'In Progress' });
        const resolvedTickets = await Ticket.countDocuments({ status: 'Resolved' });
        const totalUsers = await User.countDocuments({ role: 'user' });

        res.json({
            totalTickets,
            openTickets,
            inProgressTickets,
            resolvedTickets,
            totalUsers
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Socket.io connection
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_ticket', (ticketId) => {
        socket.join(ticketId);
        console.log(`User joined ticket: ${ticketId}`);
    });

    socket.on('send_comment', (data) => {
        // data contains ticketId, comment, user
        socket.to(data.ticketId).emit('receive_comment', data);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
