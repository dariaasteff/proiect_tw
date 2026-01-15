import express from 'express';
import Event from '../entities/Event.js';
import Attendance from '../entities/Attendance.js';
import Participant from '../entities/Participant.js';
import { authenticateToken, isParticipant } from '../middleware/auth.js';

const AttendanceRouter = express.Router();

 //ruta pentru confirmarea prezentei de catre un participant POST /api/attendance/confirm
AttendanceRouter.post('/confirm', authenticateToken, isParticipant, async (req, res) => {
    try {
        const { accessCode } = req.body;
        const userId = req.user.id; //il luam din token-ul JWT prin middleware

        //cautam profilul de participant asociat cu utilizatorul logat 
        const participant = await Participant.findOne({ where: { userId } });
        if (!participant) {
            return res.status(404).json({ message: "Profilul de participant nu a fost găsit." });
        }

        //cautam evenimentul cu acest cod
        const event = await Event.findOne({ where: { accessCode } });
        if (!event) {
            return res.status(404).json({ message: "Cod de acces invalid." });
        }

        //verificam daca evenimentul este deschis 
        if (event.status !== 'OPEN') {
            return res.status(400).json({ message: "Evenimentul este închis. Nu se mai pot face prezențe." });
        }

        //validare de timp, adica chiar daca statusul este OPEN, verificam daca timpul a expirat 
        const now = new Date();
        const scheduledStart = new Date(event.scheduledStart);
        const scheduledEnd = new Date(scheduledStart.getTime() + event.duration * 60 * 1000);
        
        if (now > scheduledEnd) {
            //daca timpul a expirat, nu permitem confirmarea 
            return res.status(400).json({ 
                message: "Evenimentul a expirat. Nu se mai pot confirma prezențe.",
                scheduledEnd: scheduledEnd.toISOString()
            });
        }

        if (now < scheduledStart) {
            return res.status(400).json({ 
                message: "Evenimentul nu a început încă.",
                scheduledStart: scheduledStart.toISOString()
            });
        }

        //verificam daca participantul a confirmat deja prezenta pentru a evita duplicatele
        const existingAttendance = await Attendance.findOne({
            where: {
                eventId: event.id,
                participantId: participant.id
            }
        });

        if (existingAttendance) {
            return res.status(400).json({ message: "Prezența a fost deja înregistrată pentru acest eveniment." });
        }

        //inregistram prezenta cu timestamp-ul curent
        const newAttendance = await Attendance.create({
            eventId: event.id,
            participantId: participant.id,
            confirmationTime: new Date() 
        });

        res.status(201).json({
            message: `Prezență confirmată cu succes pentru: ${event.name}`,
            attendance: newAttendance
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Ruta pentru ca OE sa vada lista participantilor la un eveniment specific GET /api/attendance/event/:eventId
AttendanceRouter.get('/event/:eventId', authenticateToken, async (req, res) => {
    try {
        const attendanceList = await Attendance.findAll({
            where: { eventId: req.params.eventId },
            include: [{
                model: Participant,
                attributes: ['firstName', 'lastName', 'universityId']
            }],
            order: [['confirmationTime', 'ASC']]
        });
        res.status(200).json(attendanceList);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default AttendanceRouter;