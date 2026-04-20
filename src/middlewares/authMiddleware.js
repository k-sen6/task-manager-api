const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  
  console.log('🔐 Headers recibidos:', req.headers); // Debug
  
  // Verificar si el token está en el header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    console.log('✅ Token extraído:', token.substring(0, 50) + '...');
  }
  
  if (!token) {
    console.log('❌ No hay token en la petición');
    return res.status(401).json({
      success: false,
      message: 'No autorizado - Token no proporcionado'
    });
  }
  
  try {
    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Token verificado, usuario ID:', decoded.id);
    
    // Buscar usuario
    const user = await User.findById(decoded.id);
    
    if (!user) {
      console.log('❌ Usuario no encontrado en BD');
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    // Adjuntar usuario al request
    req.user = { id: user.id, email: user.email };
    console.log('✅ Usuario autenticado:', req.user);
    next();
  } catch (error) {
    console.log('❌ Error verificando token:', error.message);
    return res.status(401).json({
      success: false,
      message: 'No autorizado - Token inválido o expirado'
    });
  }
};

module.exports = { protect };
