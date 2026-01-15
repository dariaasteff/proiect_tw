import Sequelize from 'sequelize';
import db from '../dbConfig.js';
//tabela folosita pt a stoca prezentele 
const Attendance = db.define('Attendance', {
    id: {
        type: Sequelize.UUID, //UUID il folosim pt a genera un id unic universal
        defaultValue: Sequelize.UUIDV4, //versiunea 4 genereaza random
        primaryKey: true
    },
    //legatura cu tabela Event
    eventId: {
        type: Sequelize.UUID,
        allowNull: true //poate sa fie si null daca administratorul arhiveaza evenimentul
    },
    //legatura cu tabela EventArchive
    archivedEventId: {
        type: Sequelize.UUID,
        allowNull: true //poate fi null pt prezente la evenimente active
    },
    //legatura cu tabela Participant
    participantId: {
        type: Sequelize.UUID,
        allowNull: false
    },
    //momentul confirmarii prezentei
    confirmationTime: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
    }
}, {
    tableName: 'Attendance'
});

export default Attendance;