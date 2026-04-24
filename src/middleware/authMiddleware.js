import jwt from 'jsonwebtoken'
import User from '../models/usersModel.js'

export const authentication = async (req, res, next) => {

    let token

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1]
            const data = jwt.verify(token, process.env.JWT_SECRET)
            req.user = await User.findById(data.id).select('-password')

            next()

        } catch (error) {
            console.log(error)
            res.status(401)
            throw new Error('Acceso no autorizado')
        }
    }

    if (!token) {
        res.status(401)
        throw new Error('Acceso no autorizado, no proporcionaste el token')
    }
}