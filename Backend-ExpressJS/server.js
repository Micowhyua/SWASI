import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import db from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import { verifyToken, checkRole } from './middleware/authMiddleware.js';
import { csHandler } from './socket/csHandler.js';
import adminRoutes from './routes/adminManagementRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import analisisRoutes from './routes/analisisRoutes.js';
import statsRoute from "./routes/stats.js";

dotenv.config();

const app = express();

const allowedOrigins = [
    "http://localhost:3000",
    "http://192.168.234.1:3000",
    "http://192.168.1.8:3000",
    "exp://192.168.1.9:8081",
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
}));

app.use(express.json());
app.use('/uploads', express.static('uploads'));

const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST"],
        credentials: true,
    }
});

app.set("io", io);

app.use('/api/auth', authRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/admins', adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/analytics', analisisRoutes);
app.use("/api/stats", statsRoute);

io.on("connection", (socket) => {
    console.log("User tersambung:", socket.id);

    socket.on("join_report", (reportId) => {
        socket.join(reportId);
    });

    socket.on("send_comment", (data) => {
        io.to(data.report_id).emit("receive_comment", data);
    });

    csHandler(io, socket);

    socket.on("disconnect", () => {
        console.log("User terputus");
    });
});

app.get('/', (req, res) => {
    res.send('API Sistem Pengaduan Masyarakat Ready with Realtime! 🚀');
});

app.get('/api/protected', verifyToken, checkRole('admin', 'user'), (req, res) => {
    res.json({
        message: 'Akses ke route protected berhasil!',
        user: req.user
    });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server berjalan di http://192.168.234.1:${PORT}`);
    console.log(`Realtime Engine is Ready!`);
});