import express from 'express'
import {
    createBusiness,
    getBusiness,
    getBusinessByOwner,
    getBusinessById,
    updateBusiness,
    deleteBusiness,
    getBusinessIdentity,
    updateBusinessIdentity
} from '../controllers/businessControllers.js'
import { authentication } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/', authentication, createBusiness)
router.get('/', authentication, getBusiness)
router.get('/owner/:owner', authentication, getBusinessByOwner)
router.get('/:id/identity', authentication, getBusinessIdentity)
router.put('/:id/identity', authentication, updateBusinessIdentity)
router.get('/:id', authentication, getBusinessById)
router.put('/:id', authentication, updateBusiness)
router.delete('/:id', authentication, deleteBusiness)

export default router