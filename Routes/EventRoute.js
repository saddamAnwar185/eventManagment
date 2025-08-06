import express from 'express'
import { VerifyUserAuth } from '../Middlewares/Auth.js'
import { handleDeleteEvent, handleEditEvent, handleJoinEvent, handlePostEvent, handleShowAllEvents, handleShowYourJoinedEvents, handleUnjoinEvent } from '../Controllers/EventController.js'
const router = express.Router()

router.post('/postEvent', VerifyUserAuth, handlePostEvent)
router.get('/showAllEvents', handleShowAllEvents)
router.post('/joinEvent', VerifyUserAuth, handleJoinEvent)
router.get('/showYourJoinedEvents/:id', VerifyUserAuth, handleShowYourJoinedEvents)
router.post('/unJoinEvent/', VerifyUserAuth, handleUnjoinEvent)
router.delete('/deleteEvent/:id', VerifyUserAuth, handleDeleteEvent)
router.post('/editEvent/:id', VerifyUserAuth, handleEditEvent)

export default router