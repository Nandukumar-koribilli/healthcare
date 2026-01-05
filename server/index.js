import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import authRoutes from './routes/auth.js';
import medicineRoutes from './routes/medicines.js';
import adherenceRoutes from './routes/adherence.js';
import messageRoutes from './routes/messages.js';
import userRoutes from './routes/users.js';

const app = express();
const PORT = process.env.PORT || 5002;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/adherence', adherenceRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin/medicines', medicineRoutes); // Reuse medicine routes for admin endpoints

app.get('/', (req, res) => {
    res.send('MedSmart API is running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
