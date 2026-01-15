import express from 'express';
import Event from '../entities/Event.js';
import EventArchive from '../entities/EventArchive.js';
import Attendance from '../entities/Attendance.js';
import Participant from '../entities/Participant.js';
import User from '../entities/User.js';
import EventGroup from '../entities/EventGroup.js';
import { authenticateToken, isParticipant } from '../middleware/auth.js';
import bcrypt from 'bcryptjs';

const ParticipantRouter = express.Router();

//POST /api/participant/mark-attendance
//Ruta care Marcheaza prezenta folosind codul de acces
ParticipantRouter.post('/mark-attendance', authenticateToken, isParticipant, async (req, res) => {
    try {
        const { accessCode } = req.body;

        if (!accessCode) {
            return res.status(400).json({ message: 'Codul de acces este obligatoriu.' });
        }

        //cautam evenimentul OPEN cu acest cod de acces
        const event = await Event.findOne({ 
            where: { 
                accessCode: accessCode.toUpperCase(),
                status: 'OPEN'
            },
            include: [{ model: EventGroup }]
        });

        if (!event) {
            return res.status(404).json({ message: 'Cod invalid sau eveniment închis.' });
        }

        //verificam daca suntem in intervalul valid de timp
        const now = new Date();
        const eventStart = new Date(event.scheduledStart);
        const eventEnd = new Date(eventStart.getTime() + event.duration * 60000); 

        if (now < eventStart) {
            return res.status(400).json({ message: 'Evenimentul nu a început încă.' });
        }

        if (now > eventEnd) {
            return res.status(400).json({ 
                message: 'Perioada de confirmare a prezentei a expirat.',
                expired: true 
            });
        }

        //identificam participantul
        const participant = await Participant.findOne({ where: { userId: req.user.id } });
        if (!participant) {
            return res.status(404).json({ message: 'Profilul de participant nu a fost găsit.' });
        }

        //verificam daca exista deja prezenta
        const existingAttendance = await Attendance.findOne({
            where: {
                eventId: event.id,
                participantId: participant.id
            }
        });

        if (existingAttendance) {
            return res.status(400).json({ 
                message: 'Ai confirmat deja prezența la acest eveniment.',
                alreadyMarked: true,
                attendance: existingAttendance
            });
        }

        //cream intrarea de prezenta
        const attendance = await Attendance.create({
            eventId: event.id,
            participantId: participant.id,
            confirmationTime: now
        });

        //returnam detaliile
        res.status(201).json({
            message: 'Prezență confirmată cu succes!',
            attendance: {
                id: attendance.id,
                eventName: event.name,
                eventGroup: event.EventGroup?.name || 'N/A',
                confirmationTime: attendance.confirmationTime,
                scheduledStart: event.scheduledStart,
                duration: event.duration
            }
        });

    } catch (err) {
        console.error('[Participant] Error marking attendance:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/participant/history
// Ruta care returneaza istoricul prezentelor 
ParticipantRouter.get('/history', authenticateToken, isParticipant, async (req, res) => {
    try {
        const participant = await Participant.findOne({ where: { userId: req.user.id } });
        if (!participant) {
            return res.status(404).json({ message: 'Profilul de participant nu a fost găsit.' });
        }

        //obtinem toate prezentele participantului
        const attendances = await Attendance.findAll({
            where: { participantId: participant.id },
            order: [['confirmationTime', 'DESC']],
            limit: 10
        });

        //procesam fiecare prezenta pentru a obtine detaliile evenimentului
        const history = await Promise.all(
            attendances.map(async (attendance) => {
                let eventDetails = {
                    id: attendance.id,
                    confirmationTime: attendance.confirmationTime,
                    status: 'Prezent'
                };

                //verificam daca e eveniment activ sau arhivat
                if (attendance.eventId) {
                    //eveniment activ
                    const event = await Event.findByPk(attendance.eventId, {
                        include: [{ model: EventGroup }]
                    });
                    
                    if (event) {
                        eventDetails.eventName = event.name;
                        eventDetails.groupName = event.EventGroup?.name || 'N/A';
                        eventDetails.date = event.scheduledStart;
                        eventDetails.isArchived = false;
                    }
                } else if (attendance.archivedEventId) {
                    //eveniment arhivat
                    const archive = await EventArchive.findByPk(attendance.archivedEventId);
                    
                    if (archive) {
                        eventDetails.eventName = archive.name;
                        eventDetails.groupName = 'Archived'; 
                        eventDetails.date = archive.scheduledStart;
                        eventDetails.isArchived = true;
                    }
                }

                return eventDetails;
            })
        );

        //filtram si cele fara detalii
        const validHistory = history.filter(h => h.eventName);

        res.status(200).json(validHistory);

    } catch (err) {
        console.error('[Participant] Error fetching history:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/participant/profile
// Ruta care obtine profilul participantului
ParticipantRouter.get('/profile', authenticateToken, isParticipant, async (req, res) => {
    try {
        const participant = await Participant.findOne({
            where: { userId: req.user.id },
            include: [{
                model: User,
                attributes: ['email']
            }]
        });

        if (!participant) {
            return res.status(404).json({ message: 'Profilul de participant nu a fost găsit.' });
        }

        res.status(200).json({
            id: participant.id,
            firstName: participant.firstName,
            lastName: participant.lastName,
            universityId: participant.universityId,
            email: participant.User?.email || 'N/A'
        });

    } catch (err) {
        console.error('[Participant] Error fetching profile:', err);
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/participant/profile
//Ruta care actualizeaza profilul participantului
ParticipantRouter.put('/profile', authenticateToken, isParticipant, async (req, res) => {
    try {
        const { firstName, lastName, universityId, oldPassword, newPassword } = req.body;

        const participant = await Participant.findOne({ where: { userId: req.user.id } });
        if (!participant) {
            return res.status(404).json({ message: 'Profilul de participant nu a fost găsit.' });
        }

        //actualizam
        if (firstName) participant.firstName = firstName;
        if (lastName) participant.lastName = lastName;
        if (universityId) participant.universityId = universityId;

        await participant.save();

        //schimbam parola daca e cazul
        if (oldPassword && newPassword) {
            const user = await User.findByPk(req.user.id);
            const isMatch = await bcrypt.compare(oldPassword, user.password);

            if (!isMatch) {
                return res.status(400).json({ message: 'Parola veche este incorectă.' });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);
            user.password = hashedPassword;
            await user.save();
        }

        res.status(200).json({
            message: 'Profilul a fost actualizat cu succes.',
            participant: {
                id: participant.id,
                firstName: participant.firstName,
                lastName: participant.lastName,
                universityId: participant.universityId
            }
        });

    } catch (err) {
        console.error('[Participant] Error updating profile:', err);
        res.status(500).json({ error: err.message });
    }
});

export default ParticipantRouter;
