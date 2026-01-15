import Sequelize from 'sequelize';
import db from '../dbConfig.js';
//tabela care stocheaza toti participantii la evenimentele create
const Participant = db.define('Participant', {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
    },
    //legatura 1 la 1 cu tabela User 
    userId: {
        type: Sequelize.UUID,
        allowNull: false
    },
    firstName: {
        type: Sequelize.STRING,
        allowNull: false
    },
    lastName: {
        type: Sequelize.STRING,
        allowNull: false
    },
    universityId: {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'Numar matricol sau cod identificare participant'
    }
}, {
    tableName: 'Participant'
});

export default Participant;