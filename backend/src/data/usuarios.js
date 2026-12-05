const bcrypt = require('bcryptjs');

const db = {
    usuarios: [
        {  
            id: 1,
            nombre: 'organizador de prueva',
            email: 'organizador@eventos.com',
            password: 'bcrypt.hashSync("organizador12", 10)',
            rol: 'organizador'
        }
    ],
    siguienteId:2
};
module.exports = db;