import Sequelize from 'sequelize';
import db from '../dbConfig.js';

//tabela folosita pt a stoca instantele trecute ale evenimentelor
const EventArchive = db.define('EventArchive', {
    id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
    },
    //id-ul evenimentului original din care provine 
    originalEventId: {
        type: Sequelize.UUID,
        allowNull: false
    },
    //id-ul grupului de evnimente
    eventGroupId: {
        type: Sequelize.UUID,
        allowNull: false
    },
   
    name: {
        type: Sequelize.STRING,
        allowNull: false
    },
   
    occurrenceDate: {
        type: Sequelize.DATEONLY,
        allowNull: false
    },
    
    scheduledStart: {
        type: Sequelize.DATE,
        allowNull: false
    },
    
    scheduledEnd: {
        type: Sequelize.DATE,
        allowNull: false
    },
    
    duration: {
        type: Sequelize.INTEGER,
        allowNull: false
    },
    //codul de acces care a fost folosit 
    accessCode: {
        type: Sequelize.STRING,
        allowNull: false
    },
    //numarul total de participanti care au confirmat prezenta
    totalParticipants: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
    }
}, {
    tableName: 'EventArchive',
    timestamps: true, // createdAt, updatedAt
    indexes: [
        {
            fields: ['originalEventId']
        },
        {
            fields: ['eventGroupId']
        },
        {
            fields: ['occurrenceDate']
        }
    ]
});

export default EventArchive;
