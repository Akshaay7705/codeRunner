import express from 'express';
import { getFormattedCode } from '../controllers/submissionController.js';

const router = express.Router();

router.post('/get-formatted-code', getFormattedCode);

export default router