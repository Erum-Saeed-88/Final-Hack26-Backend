import express from 'express';
import { 
  createTicket, 
  getTickets, 
  getTicketById, 
  updateTicketTriage, 
  resolveTicket,
  deleteTicket,
  getStats 
} from '../controllers/ticketController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, createTicket)
  .get(protect, getTickets);

router.get('/stats', protect, adminOnly, getStats);
router.get('/:id', protect, getTicketById);
router.put('/:id/triage', protect, adminOnly, updateTicketTriage);
router.put('/:id/resolve', protect, adminOnly, resolveTicket);
router.delete('/:id', protect, adminOnly, deleteTicket);

export default router;