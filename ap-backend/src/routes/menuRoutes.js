import express from 'express';
import * as menu from '../controllers/menuController.js';

// Public storefront navigation (only visible items). Management lives under /api/admin/menus.
const router = express.Router();

router.get('/', menu.publicTree);

export default router;
