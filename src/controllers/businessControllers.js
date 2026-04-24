import Business from '../models/businessModel.js'

const pickBusinessFields = (payload) => {
    const { name, web, phone, image, identity } = payload

    return {
        ...(name !== undefined ? { name } : {}),
        ...(web !== undefined ? { web } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(image !== undefined ? { image } : {}),
        ...(identity !== undefined ? { identity } : {})
    }
}

export const createBusiness = async (req, res) => {
    const { name, web, phone, image, identity } = req.body
    const owner = req.user.id
    const business = await Business.create({
        name,
        owner,
        web,
        phone,
        image,
        identity
    })
    res.status(201).json(business)
}

export const getBusiness = async (req, res) => {
    const business = await Business.find()
    res.status(200).json(business)
}

export const getBusinessById = async (req, res) => {
    const business = await Business.findById(req.params.id)
    if (!business) {
        res.status(404)
        throw new Error('Empresa no encontrada')
    }
    res.status(200).json(business)
}

export const getBusinessByOwner = async (req, res) => {
    const business = await Business.find({ owner: req.params.owner })
    res.status(200).json(business)
}

export const updateBusiness = async (req, res) => {
    const business = await Business.findById(req.params.id)
    const updates = pickBusinessFields(req.body)

    if (!business) {
        res.status(404)
        throw new Error('Empresa no encontrada')
    }

    if (business.owner.toString() !== req.user.id) {
        res.status(401)
        throw new Error('No tienes permiso para actualizar esta empresa')
    }

    const updatedBusiness = await Business.findByIdAndUpdate(req.params.id, updates, { new: true })
    res.status(200).json(updatedBusiness)
}


export const deleteBusiness = async (req, res) => {
    const business = await Business.findById(req.params.id)

    if (!business) {
        res.status(404)
        throw new Error('Empresa no encontrada')
    }
    if (business.owner.toString() !== req.user.id) {
        res.status(401)
        throw new Error('No tienes permiso para eliminar esta empresa')
    }

    await Business.findByIdAndDelete(req.params.id)
    res.status(200).json(business)
}

export const getBusinessIdentity = async (req, res) => {
    const business = await Business.findById(req.params.id)
    if (!business) {
        res.status(404)
        throw new Error('Empresa no encontrada')
    }
    res.status(200).json(business.identity)
}

export const updateBusinessIdentity = async (req, res) => {
    const business = await Business.findById(req.params.id)
    const { identity } = req.body
    if (!business) {
        res.status(404)
        throw new Error('Empresa no encontrada')
    }

    if (business.owner.toString() !== req.user.id) {
        res.status(401)
        throw new Error('No tienes permiso para actualizar la identidad de esta empresa')
    }

    const updatedBusiness = await Business.findByIdAndUpdate(req.params.id, { identity }, { new: true })
    res.status(200).json(updatedBusiness.identity)
}   
