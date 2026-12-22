import { Router } from 'express';
import controller from './controller.js';

const router = Router();

router.get('/', controller.list);                     // GET   /api/ideas?search=&status=&from=&to=&archived=&sort=
router.get('/:id', controller.findById);              // GET   /api/ideas/1
router.post('/', controller.create);                  // POST  /api/ideas
router.put('/:id', controller.update);                // PUT   /api/ideas/1
router.patch('/:id/status', controller.updateStatus); // PATCH /api/ideas/1/status
router.patch('/:id/archive', controller.setArchived); // PATCH /api/ideas/1/archive
router.post('/:id/comments', controller.addComment);  // POST  /api/ideas/1/comments

export default router;
