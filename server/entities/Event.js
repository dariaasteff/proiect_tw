import Sequelize from 'sequelize';
import db from '../dbConfig.js';
//tabela pt a stoca evenimentele administratorului pe care le creeaza 
const Event = db.define('Event', {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
    },
    //legatura cu grupul de evenimente
    eventGroupId: {
        type: Sequelize.UUID,
        allowNull: false
    },
    
    name: {
        type: Sequelize.STRING,
        allowNull: false
    },
    //data si ora pt inceperea evenimentului
    scheduledStart: {
        type: Sequelize.DATE,
        allowNull: false
    },
    //durata in minute
    duration: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 100 
    },
    //codul de acces generat
    accessCode: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
    },
    //starea evenimentului
    status: {
        type: Sequelize.ENUM('CLOSED', 'OPEN'),
        allowNull: false,
        defaultValue: 'CLOSED'
    },
    
    isRecurring: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
   //frecventa, adica la ce interval de timp se repeta evenimentul
    frequencyDays: {
        type: Sequelize.INTEGER,
        allowNull: true //null pentru evenimente non-recurente
    },
    //momentul cand se opreste seria de evenimente
    recurrenceEndDate: {
        type: Sequelize.DATE,
        allowNull: true //null pentru evenimente non-recurente
    }
}, {
    tableName: 'Event'
});

export default Event;