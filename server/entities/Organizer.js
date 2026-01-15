import Sequelize from 'sequelize';
import db from '../dbConfig.js';
//tabela pt a stoca toti organizatorii inregistrati pe platforma
const Organizer = db.define('Organizer', {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
    },
    //legatura de 1 la 1 cu tabela User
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
    department: {
        type: Sequelize.STRING,
        allowNull: true,
        comment: 'Departamentul sau facultatea din care face parte organizatorul'
    }
}, {
    tableName: 'Organizer'
});

export default Organizer;