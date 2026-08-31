import Ticket from '../models/Ticket.js';
import { analyzeTicketWithAI } from '../services/aiService.js';
import { getIO } from '../config/socket.js';

export const createTicket = async (req, res, next) => {
  try {
    const { subject, description, category } = req.body;

    const ticketCount = await Ticket.countDocuments();
    const ticketNumber = `TICK-${1000 + ticketCount + 1}`;

    const aiSuggestions = await analyzeTicketWithAI(subject, description);

    const ticket = await Ticket.create({
      ticketNumber,
      customer: req.user._id,
      subject,
      description,
      category: category || aiSuggestions.category,
      priority: aiSuggestions.priority,
      aiSuggested: aiSuggestions
    });

    getIO().emit('ticket_created', ticket);
    res.status(201).json(ticket);
  } catch (err) { next(err); }
};

export const getTickets = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }
    const tickets = await Ticket.find(query)
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (err) { next(err); }
};

export const getTicketById = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('customer', 'name email');

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    
    if (req.user.role === 'customer' && ticket.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this ticket' });
    }

    res.json(ticket);
  } catch (err) { next(err); }
};

export const updateTicketTriage = async (req, res, next) => {
  try {
    const { category, priority, status } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.category = category || ticket.category;
    ticket.priority = priority || ticket.priority;
    ticket.status = status || ticket.status;

    await ticket.save();
    
    getIO().to(ticket._id.toString()).emit('ticket_updated', ticket);
    getIO().emit('dashboard_status_change', ticket);

    res.json(ticket);
  } catch (err) { next(err); }
};

export const resolveTicket = async (req, res, next) => {
  try {
    const { resolutionNote } = req.body;
    if (!resolutionNote || resolutionNote.trim() === '') {
      return res.status(400).json({ message: 'Resolution note is required to mark ticket resolved' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.status = 'Resolved';
    ticket.resolutionNote = resolutionNote;
    await ticket.save();

    getIO().to(ticket._id.toString()).emit('ticket_updated', ticket);
    getIO().emit('dashboard_status_change', ticket);

    res.json(ticket);
  } catch (err) { next(err); }
};

export const deleteTicket = async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    await ticket.deleteOne();
    getIO().emit('ticket_deleted', req.params.id);

    res.json({ message: 'Ticket removed successfully' });
  } catch (err) { next(err); }
};

export const getStats = async (req, res, next) => {
  try {
    const total = await Ticket.countDocuments();
    const newCount = await Ticket.countDocuments({ status: 'New' });
    const inProgressCount = await Ticket.countDocuments({ status: 'In Progress' });
    const resolvedCount = await Ticket.countDocuments({ status: 'Resolved' });

    res.json({ total, new: newCount, inProgress: inProgressCount, resolved: resolvedCount });
  } catch (err) { next(err); }
};