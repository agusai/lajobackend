import { Router } from 'express';
import { uploadLicense, getLicenseStatus } from '../controllers/licenseController';

const router = Router();

router.post('/upload', uploadLicense);
router.get('/status/:userId', getLicenseStatus);

export default router;
