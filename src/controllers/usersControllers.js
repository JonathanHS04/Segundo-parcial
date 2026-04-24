import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/usersModel.js'

export const login = async (req, res) => {

    const { email, password } = req.body

    const user = await User.findOne({ email })

    if (user && (await bcrypt.compare(password, user.password))) {
        res.status(200).json({
            _id: user.id,
            username: user.username,
            email: user.email,
            token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
                expiresIn: '30d'
            })
        })
    } else {
        res.status(401)
        throw new Error('Credenciales incorrectas')
    }
}

export const register = async (req, res) => {
    const { username, email, password } = req.body

    if (!username || !email || !password) {
        res.status(400)
        throw new Error('Datos incompletos')
    }

    const userExists = await User.findOne({ email })

    if (userExists) {
        res.status(400)
        throw new Error('El usuario ya existe')
    } else {

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const user = await User.create({
            username,
            email,
            password: hashedPassword
        })

        if (user) {
            res.status(201).json({
                _id: user.id,
                username: user.username,
                email: user.email,
            })
        } else {
            res.status(400)
            throw new Error('Hubo un error al registrar el usuario')
        }
    }
}

export const getMe = async (req, res) => {
    res.status(200).json(req.user)
}