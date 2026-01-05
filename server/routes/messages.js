import express from 'express';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Send Message
router.post('/send', auth, async (req, res) => {
    try {
        const { receiverId, content } = req.body;
        const message = new Message({
            senderId: req.user.id,
            receiverId,
            content
        });
        await message.save();
        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Received Messages
router.get('/received', auth, async (req, res) => {
    try {
        const messages = await Message.find({ receiverId: req.user.id })
            .populate('senderId', 'name email avatar')
            .sort({ createdAt: -1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
