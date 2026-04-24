import mongoose from 'mongoose'

const businessSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Por favor introduce el nombre de la empresa']
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Por favor introduce el dueño de la empresa']
    },
    web: {
        type: String,
        required: false
    },
    phone: {
        type: String,
        required: false
    },
    image: {
        type: String,
        required: false
    },
    identity: {
        type: Array,
        required: false
    }
})
export default mongoose.model('Business', businessSchema)