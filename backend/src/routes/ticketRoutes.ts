import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  idParam,
  createTicketSchema,
  updateTicketSchema,
  updateStatusSchema,
  listTicketsQuerySchema,
  createCommentSchema,
} from '../validators/schemas';
import * as ticketController from '../controllers/ticketController';
import * as commentController from '../controllers/commentController';

const router = Router();

router.use(requireAuth);

router.get('/', validate(listTicketsQuerySchema, 'query'), ticketController.list);
router.post('/', validate(createTicketSchema), ticketController.create);
router.get('/:id', validate(idParam, 'params'), ticketController.getOne);
router.patch(
  '/:id',
  validate(idParam, 'params'),
  validate(updateTicketSchema),
  ticketController.update
);
router.patch(
  '/:id/status',
  validate(idParam, 'params'),
  validate(updateStatusSchema),
  ticketController.updateStatus
);

router.get('/:id/comments', validate(idParam, 'params'), commentController.list);
router.post(
  '/:id/comments',
  validate(idParam, 'params'),
  validate(createCommentSchema),
  commentController.create
);

export default router;
