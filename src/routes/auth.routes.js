import express from 'express';

const router = express.Router();

// Sample authentication route
router.post('/sign-up', async(req, res) => {
    res.send('POST /api/auth/sign-up endpoint');
});
router.post('/sign-in', async(req, res) => {
    res.send('POST /api/auth/sign-in endpoint');
});
router.post('/sign-out', async(req, res) => {
    res.send('POST /api/auth/sign-out endpoint');
});

export default router;