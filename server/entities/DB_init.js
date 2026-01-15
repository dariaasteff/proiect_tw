import mysql from "mysql2/promise";
import env from "dotenv";
import db from "../dbConfig.js";

//preluare entitati
import User from "./User.js";
import Participant from "./Participant.js";
import Organizer from "./Organizer.js";
import EventGroup from "./EventGroup.js";
import Event from "./Event.js";
import Attendance from "./Attendance.js";
import EventArchive from "./EventArchive.js";

env.config();

function Create_DB(){
let conn;

    mysql.createConnection({
    user : process.env.DB_USERNAME,
    password : process.env.DB_PASSWORD
    })
    .then((connection) => {
    conn = connection
    return connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_DATABASE}`)
    })
    .then(() => {
    return conn.end()
    })
    .catch((err) => {
    console.warn(err.stack)
    })
}

function FK_Config() {
    //Legatura de 1 la 1 User-Profiluri 
    User.hasOne(Organizer, { foreignKey: "userId", onDelete: 'CASCADE', as: 'organizerProfile' });
    Organizer.belongsTo(User, { foreignKey: "userId" });

    User.hasOne(Participant, { foreignKey: "userId", onDelete: 'CASCADE', as: 'participantProfile' });
    Participant.belongsTo(User, { foreignKey: "userId" });

    //Legatura de 1 la n Organizer-EventGroup, adica un organizator poate crea mai multe grupuri de evenimente
    Organizer.hasMany(EventGroup, { foreignKey: "organizerId", as: "eventGroups" });
    EventGroup.belongsTo(Organizer, { foreignKey: "organizerId" });

    //Legatura de 1 la n EventGroup-Event adica, un grup de evenimente poate avea mai multe evenimente
    EventGroup.hasMany(Event, { foreignKey: "eventGroupId", onDelete: 'CASCADE', as: "events" });
    Event.belongsTo(EventGroup, { foreignKey: "eventGroupId" });

    //Legatura de 1 la n Event-Attendance, adica un eveniment are o lista de participanti prezenti
    Event.hasMany(Attendance, { foreignKey: "eventId", as: "presences" });
    Attendance.belongsTo(Event, { foreignKey: "eventId" });

    //Legatura de 1 la n Participant-Attendance, adica un participant are mai multe prezente
    Participant.hasMany(Attendance, { foreignKey: "participantId", as: "attendanceHistory" });
    Attendance.belongsTo(Participant, { foreignKey: "participantId" });

    //Legatura de 1 la n EventArchive-Attendance, adica un eveniment arhivat poate avea mai multe prezente arhivate
    EventArchive.hasMany(Attendance, { foreignKey: "archivedEventId", as: "archivedPresences" });
    Attendance.belongsTo(EventArchive, { foreignKey: "archivedEventId" });

   
}

function DB_Init(){
    Create_DB();
    FK_Config();
    db.sync({ alter:false }); //pt a nu modifica structura tabelelor daca ele exista deja, doar o verifica
}

export default DB_Init;