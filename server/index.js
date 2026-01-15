import express from 'express';
import cors from 'cors';
import env from 'dotenv';
import DB_Init from './entities/DB_init.js';
import { resyncOpenEvents, clearAllTimers } from './utils/timerManager.js';

//importam routerele
import AuthRouter from './routes/AuthRouter.js';
import EventRouter from './routes/EventRouter.js';
import AttendanceRouter from './routes/AttendanceRouter.js';
import ParticipantRouter from './routes/ParticipantRouter.js';
import ExportRouter from './routes/ExportRouter.js';
import createDBRouter from './routes/CreateDbRouter.js';

//configuram variabilele de mediu
env.config();

const app = express();

//middleware-uri de baza
app.use(express.json()); //permitem serverului sa citeasca JSON
app.use(express.urlencoded({ extended: true }));

//CORS configuration pentru acces din retea
app.use(cors({
    origin: function (origin, callback) {
        //permite localhost si orice IP din retea locala
        const allowedOrigins = [
            'http://localhost:3000',
            'http://127.0.0.1:3000',
            /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:3000$/,
            /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:3000$/
        ];
        
        //permitem cereri fara origin
        if (!origin) return callback(null, true);
        
        //verificam daca origin-ul este permis
        const isAllowed = allowedOrigins.some(pattern => {
            if (typeof pattern === 'string') return pattern === origin;
            return pattern.test(origin);
        });
        
        if (isAllowed) {
            callback(null, true);
        } else {
            console.log('CORS blocked origin:', origin);
            callback(null, true); //permitem pentru development
        }
    },
    credentials: true
}));

//initializam baza de date
DB_Init();

//după initializarea DB, resincronizam evenimentele OPEN
setTimeout(() => {
    console.log('[Server] Starting event timer resync...');
    resyncOpenEvents();
}, 2000);

//definim rutele API
app.use('/api', createDBRouter);
app.use('/api/auth', AuthRouter);           //Login si Register
app.use('/api/events', EventRouter);         //cream si gestionam evenimente prin OE
app.use('/api/participant', ParticipantRouter); //operatiuni pentru Participant/Student
app.use('/api/attendance', AttendanceRouter); //scanam cod si monitorizam prezenta
app.use('/api/export', ExportRouter);       //generam fisiere CSV/XLSX

//portul de rulare din env sau default 5000
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`Serverul rulează pe portul ${PORT}`);
});

//curatam timerele la oprirea serverului
process.on('SIGTERM', () => {
    console.log('[Server] SIGTERM received, cleaning up...');
    clearAllTimers();
    server.close(() => {
        console.log('[Server] Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('[Server] SIGINT received, cleaning up...');
    clearAllTimers();
    server.close(() => {
        console.log('[Server] Server closed');
        process.exit(0);
    });
});