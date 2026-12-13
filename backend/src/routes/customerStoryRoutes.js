import express from 'express';
import { protect, admin } from '../middleware/auth.js';
import { uploadStoryMedia, handleStoryUploadError } from '../middleware/upload.js';
import {
  getPublicCustomerStories,
  submitPublicCustomerStory,
  getAdminCustomerStories,
  createCustomerStory,
  updateCustomerStory,
  togglePublishCustomerStory,
  reorderCustomerStories,
  deleteCustomerStory,
} from '../controllers/customerStoryController.js';

export const publicCustomerStoryRouter = express.Router();
publicCustomerStoryRouter.get('/', getPublicCustomerStories);
publicCustomerStoryRouter.post(
  '/submit',
  uploadStoryMedia.fields([{ name: 'media', maxCount: 1 }]),
  handleStoryUploadError,
  submitPublicCustomerStory
);

export const adminCustomerStoryRouter = express.Router();
adminCustomerStoryRouter.use(protect);
adminCustomerStoryRouter.use(admin);

adminCustomerStoryRouter
  .route('/')
  .get(getAdminCustomerStories)
  .post(
    uploadStoryMedia.fields([
      { name: 'media', maxCount: 1 },
      { name: 'thumbnail', maxCount: 1 },
    ]),
    handleStoryUploadError,
    createCustomerStory
  );

adminCustomerStoryRouter.put('/reorder', reorderCustomerStories);
adminCustomerStoryRouter.patch('/:id/publish', togglePublishCustomerStory);

adminCustomerStoryRouter
  .route('/:id')
  .put(
    uploadStoryMedia.fields([
      { name: 'media', maxCount: 1 },
      { name: 'thumbnail', maxCount: 1 },
    ]),
    handleStoryUploadError,
    updateCustomerStory
  )
  .delete(deleteCustomerStory);
