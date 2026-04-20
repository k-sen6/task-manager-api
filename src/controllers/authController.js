const User = require('../models/User');

exports.register = async (req,res) => {
    try {
        const {name, email, password} = req.body;
        
        // Verificar si el usuario ya existe
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'El email ya esta registrado'

            });
        }
        // Crear usuario
        const user = await User.create({name, email, password});

        // Generar token
        const token = User.generateToken(user.id,email);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    } catch(error) {
        res.status(500).json({success: false, message: error.message});
    }
};

exports.login = async (req,res) => {
    try {
        const {email, password} = req.body;

        // Buscar usuario
        const user = await User.findByEmail(email);
        if(!user){
            return res.status(401).json({
                success: false,
                message: 'Credenciales Invalidas'
            });
    }
        // Verificar contrasena
        const isValid = await User.comparePassword(password, user.password);
        if(!isValid){
            return res.status(401).json({
                success: false,
                messaje:'Credenciales invalidas'
            });
        }

        // Generar token
        const token = User.generateToken(user.id, user.email);

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
}catch(error){
    res.status(500).json({success:false,message: error.message});
}
};

exports.getMe = async (req,res) => {
    try {
        const user = await User.findById(req.user.id);
        res.json({success: true, data: user});
    } catch(error){
        res.status(500).json({success: false, message: error.message});
    }
};