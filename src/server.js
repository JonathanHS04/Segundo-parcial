import express from "express";
import dotenv from 'dotenv'
import cors from 'cors'
import { errorHandler } from "./middleware/errorMiddleware.js";

import userRoutes from "./routes/usersRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";
import musicRoutes from "./routes/musicRoutes.js";

import connectDB from "./config/db.js";

dotenv.config()

const app = express();
app.use(cors({
    origin: [process.env.FRONTEND_URL_LOCAL, process.env.FRONTEND_URL],
    credentials: true
}))
const port = process.env.PORT || 3001


app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.get('/api/health', (req, res) => {
    res.status(200).json({ ok: true })
})

app.use('/api/users', userRoutes)
app.use('/api/business', businessRoutes)
app.use('/api/music', musicRoutes)

app.use(errorHandler)

const startServer = async () => {
    try {
        await connectDB()
        app.listen(port, () => {
            console.log(`Server is running on port ${port}`)
        })
    } catch (error) {
        console.error('Failed to start server', error)
        process.exit(1)
    }
}

startServer()