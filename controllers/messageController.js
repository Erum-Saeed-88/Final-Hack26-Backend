import Message from '../models/Message.js';
import Ticket from '../models/Ticket.js';
import { getIO } from '../config/socket.js';

export const sendMessage = async (req, res, next) => {
  try {
    const { ticketId, text } = req.body;
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    if (ticket.status === 'Resolved') {
      return res.status(400).json({ message: 'Cannot add message to a resolved ticket' });
    }

    const message = await Message.create({
      ticket: ticketId,
      sender: req.user._id,
      text
    });

    const populatedMsg = await Message.findById(message._id).populate('sender', 'name role');

    getIO().to(ticketId).emit('new_message', populatedMsg);

    res.status(201).json(populatedMsg);
  } catch (err) { next(err); }
};

export const getMessages = async (req, res, next) => {
  try {
    const messages = await Message.find({ ticket: req.params.ticketId })
      .populate('sender', 'name role')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) { next(err); }
};