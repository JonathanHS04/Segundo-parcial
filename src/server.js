import express from "express";
import dotenv from 'dotenv'
import { errorHandler } from "./middleware/errorMiddleware.js";

import userRoutes from "./routes/usersRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";

import connectDB from "./config/db.js";

dotenv.config()

const app = express();

app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.use('/api/users', userRoutes)
app.use('/api/business', businessRoutes)

app.use(errorHandler)

const startServer = async () => {
    try {
        await connectDB()
        app.listen(3000, () => {
            console.log("Server is running on port 3000")
        })
    } catch (error) {
        console.error('Failed to start server', error)
        process.exit(1)
    }
}

startServer()