import express from 'express'
import { handleIsVerify, handleLogin, handleLogout, handleUserSignup } from '../Controllers/UserController.js'
import { VerifyUserAuth } from '../Middlewares/Auth.js'
const router = express.Router()

router.post('/signup', handleUserSignup)
router.post('/login', handleLogin)
router.get('/logout', VerifyUserAuth ,handleLogout)
router.get('/isVerify', VerifyUserAuth ,handleIsVerify)

export default router