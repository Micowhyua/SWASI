import express from 'express';

import {
    addComment,
    getCommentsByReport,
    updateComment,
    deleteComment,
    voteComment
} from '../controllers/commentController.js';

import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();


// Tambah komentar
router.post('/', verifyToken, addComment);


// Ambil komentar berdasarkan report
router.get('/:report_id', verifyToken, getCommentsByReport);


// Edit komentar
router.put('/:id', verifyToken, updateComment);


// Hapus komentar
router.delete('/:id', verifyToken, deleteComment);


// Like / dislike komentar
router.patch('/:id/vote', verifyToken, voteComment);


export default router;