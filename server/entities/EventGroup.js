import Sequelize from 'sequelize';
import db from '../dbConfig.js';
//tabela pt a stoca un grup de evenimente
const EventGroup = db.define('EventGroup', {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
    },
    name: {
        type: Sequelize.STRING,
        allowNull: false
    },
    description: {
        type: Sequelize.TEXT,
        allowNull: true
    },
    //legatura cu organizatorul care detine acest grup
    organizerId: {
        type: Sequelize.UUID,
        allowNull: false
    }
}, {
    tableName: 'EventGroup'
});

export default EventGroup;