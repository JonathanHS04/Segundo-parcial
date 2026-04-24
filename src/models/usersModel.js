import mongoose from 'mongoose'

const userSchema = mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Por favor introduce tu nombre de usuario']
    },
    email: {
        type: String,
        required: [true, 'Por favor introduce tu email'],
        unique: true
    },
    password: {
        type: String,
        required: [true, 'Por favor introduce tu password']
    },
    userType: {
        type: String,
        enum: ['admin', 'user'],
        default: 'user'
    }
})
export default mongoose.model('User', userSchema)