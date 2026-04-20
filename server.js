const dotenv = require('dotenv');
const path = require('path');

// Cargar variables de entorno
dotenv.config();

// Validar variables esenciales
if(!process.env.JWT_SECRET) {
    console.error('❌ ERROR: JWT_SECRET no está definido en .env');
    process.exit(1);
}

const app = require('./src/app');
const db = require('./src/config/database');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`
  🚀 Servidor corriendo en http://localhost:${PORT}
  📝 API disponible en http://localhost:${PORT}/api
  🗄️  Base de datos: SQLite (database.sqlite)
  `);
});

// Manejar procesos graceful
process.on('SIGTERM', () =>{
    console.log('SIGTERM recibido, cerrando servidor...');
    server.close(() => {
    console.log('Servidor cerrado');
    process.exit(0);
  });
});
process.on('unhandledRejection', (err) => {
  console.error('Error no manejado:', err);
  server.close(() => process.exit(1));
})