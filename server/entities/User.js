import Sequelize from 'sequelize';
import db from '../dbConfig.js';
//tabela pt a stoca toti utilizatorii aplicatiei, fie administratori, fie participanti
const User = db.define('User', {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
    },
    email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: Sequelize.STRING,
        allowNull: false
    },
    role: {
        type: Sequelize.ENUM('OE', 'PARTICIPANT'),
        allowNull: false
    }
}, {
    tableName: 'User'
});

export default User;