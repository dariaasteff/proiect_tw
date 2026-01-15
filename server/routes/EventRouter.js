import express from 'express';
import EventGroup from '../entities/EventGroup.js';
import Event from '../entities/Event.js';
import EventArchive from '../entities/EventArchive.js';
import Attendance from '../entities/Attendance.js';
import Organizer from '../entities/Organizer.js';
import User from '../entities/User.js';
import { authenticateToken, isOrganizer } from '../middleware/auth.js';
import crypto from 'crypto';
import { addDays, parseISO, isAfter, isBefore, format, getDay } from 'date-fns';
import { setEventCloseTimer } from '../utils/timerManager.js';

const EventRouter = express.Router();

//ruta pentru a obtine profilul organizatorului
//GET /api/organizer/profile
EventRouter.get('/organizer/profile', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const organizer = await Organizer.findOne({ 
            where: { userId: req.user.id },
            include: [{
                model: User,
                attributes: ['email']
            }]
        });

        if (!organizer) {
            return res.status(404).json({ message: "Profilul de organizator nu a fost găsit." });
        }

        res.status(200).json({
            id: organizer.id,
            firstName: organizer.firstName,
            lastName: organizer.lastName,
            department: organizer.department,
            email: organizer.User?.email || 'N/A'
        });
    } catch (err) {
        console.error('[Organizer] Error fetching profile:', err);
        res.status(500).json({ error: err.message });
    }
});

//Ruta pentru actualizarea profilului organizatorului
//PATCH /api/organizer/profile
EventRouter.patch('/organizer/profile', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const { firstName, lastName, department } = req.body;

        const organizer = await Organizer.findOne({ where: { userId: req.user.id } });
        if (!organizer) {
            return res.status(404).json({ message: "Profilul de organizator nu a fost găsit." });
        }

        await organizer.update({
            firstName: firstName || organizer.firstName,
            lastName: lastName || organizer.lastName,
            department: department !== undefined ? department : organizer.department
        });

        res.status(200).json({
            message: "Profilul a fost actualizat cu succes.",
            organizer: {
                id: organizer.id,
                firstName: organizer.firstName,
                lastName: organizer.lastName,
                department: organizer.department
            }
        });
    } catch (err) {
        console.error('[Organizer] Error updating profile:', err);
        res.status(500).json({ error: err.message });
    }
});

//ruta pentru a obține toate grupurile de evenimente ale unui organizator
//GET /api/event-groups
EventRouter.get('/event-groups', authenticateToken, isOrganizer, async (req, res) => {
    try {
        //cautam organizatorul pe baza userId din JWT
        const organizer = await Organizer.findOne({ where: { userId: req.user.id } });
        if (!organizer) {
            return res.status(404).json({ message: "Profilul de organizator nu a fost găsit." });
        }

        //cautam toate grupurile acestui organizator
        const eventGroups = await EventGroup.findAll({
            where: { organizerId: organizer.id }
        });

        res.status(200).json(eventGroups);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//ruta pentru crearea unui grup de evenimente si a instantelor aferente
//POST /api/event-groups
EventRouter.post('/event-groups', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const { name, description, occurrences, recurrenceConfig } = req.body;

        //cautam organizatorul pe baza userId-ului din JWT
        const organizer = await Organizer.findOne({ where: { userId: req.user.id } });
        if (!organizer) {
            return res.status(404).json({ message: "Profilul de organizator nu a fost găsit." });
        }

        //cream grupul de evenimente
        const group = await EventGroup.create({
            name,
            description,
            organizerId: organizer.id
        });

        //generarea instantelor de eveniment
        const createdEvents = [];

        //verificam dacă exista recurenta activata
        if (recurrenceConfig && recurrenceConfig.enabled) {
            //cream doar prima instanta cu metadata de recurență
            const { frequency, startDate, endDate, duration, specificName } = recurrenceConfig;
            
            //validare
            if (!startDate || !endDate) {
                await group.destroy();
                return res.status(400).json({ 
                    message: "startDate și endDate sunt obligatorii pentru recurență" 
                });
            }

            const start = parseISO(startDate);
            const end = parseISO(endDate);

            if (isAfter(start, end)) {
                await group.destroy();
                return res.status(400).json({ 
                    message: "Data de start trebuie să fie înainte de data de final" 
                });
            }

            //calculam frequencyDays din frequency
            const frequencyDays = frequency === 'weekly' ? 7 : 14;

            //generam cod de acces unic
            const accessCode = crypto.randomBytes(4).toString('hex').toUpperCase();

            //cream doar prima instanta cu logica de recurență
            const recurringEvent = await Event.create({
                eventGroupId: group.id,
                name: specificName || name,
                scheduledStart: start.toISOString(),
                duration: duration || 100,
                accessCode: accessCode,
                status: 'CLOSED',
                //recurenta
                isRecurring: true,
                frequencyDays: frequencyDays,
                recurrenceEndDate: end.toISOString()
            });

            createdEvents.push(recurringEvent);
            console.log(`[EventRouter] Created recurring event ${recurringEvent.id} - will auto-regenerate until ${end.toISOString()}`);
        }

        //adaugam si evenimentele individuale daca exista
        if (occurrences && occurrences.length > 0) {
            for (const occ of occurrences) {
                const accessCode = crypto.randomBytes(4).toString('hex').toUpperCase();

                //verificam daca acest occurrence are parametri de recurenta
                const isRecurring = occ.isRecurring || false;
                const frequencyDays = occ.frequencyDays || null;
                const recurrenceEndDate = occ.recurrenceEndDate || null;

                const newEvent = await Event.create({
                    eventGroupId: group.id,
                    name: occ.specificName || name,
                    scheduledStart: occ.scheduledStart,
                    duration: occ.duration || 100,
                    accessCode: accessCode,
                    status: 'CLOSED',
                    //parametri de recurenta
                    isRecurring: isRecurring,
                    frequencyDays: isRecurring ? frequencyDays : null,
                    recurrenceEndDate: isRecurring ? recurrenceEndDate : null
                });
                
                createdEvents.push(newEvent);
            }
        }

        res.status(201).json({
            message: "Grupul și evenimentele au fost create cu succes.",
            group,
            events: createdEvents
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Ruta pentru a obtine toate evenimentele dintr un grup 
//folosim lazy sync ca sa inchidem automat evenimentele expirate
EventRouter.get('/event-groups/:id/events', authenticateToken, async (req, res) => {
    try {
        const events = await Event.findAll({
            where: { eventGroupId: req.params.id },
            order: [['scheduledStart', 'ASC']]
        });

        //lazy sync
        const now = new Date();
        const updatePromises = [];

        for (const event of events) {
            if (event.status === 'OPEN') {
                const scheduledStart = new Date(event.scheduledStart);
                const scheduledEnd = new Date(scheduledStart.getTime() + event.duration * 60 * 1000);
                
                if (now > scheduledEnd) {
                    //daca evenimentul a expirat, il inchidem
                    updatePromises.push(
                        event.update({ status: 'CLOSED' })
                    );
                }
            }
        }

        //actualizarile
        if (updatePromises.length > 0) {
            await Promise.all(updatePromises);
            // Re-fetch pentru a returna statusurile actualizate
            const updatedEvents = await Event.findAll({
                where: { eventGroupId: req.params.id },
                order: [['scheduledStart', 'ASC']]
            });
            return res.status(200).json(updatedEvents);
        }

        res.status(200).json(events);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Ruta pentru obtinerea codului de acces 
//GET /api/events/:id/access-code
EventRouter.get('/:id/access-code', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const event = await Event.findByPk(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Evenimentul nu a fost găsit.' });
        }

        const now = new Date();
        const scheduledStart = new Date(event.scheduledStart);
        const scheduledEnd = new Date(scheduledStart.getTime() + event.duration * 60 * 1000);

        //verificare daca suntem in intervalul programat
        const isInTimeWindow = now >= scheduledStart && now <= scheduledEnd;

        if (!isInTimeWindow) {
            return res.status(400).json({ 
                message: 'Evenimentul nu poate fi activat în afara intervalului programat.',
                scheduledStart: scheduledStart.toISOString(),
                scheduledEnd: scheduledEnd.toISOString(),
                currentTime: now.toISOString()
            });
        }

        //daca evenimentul este closed, il activam
        if (event.status === 'CLOSED') {
            await event.update({ status: 'OPEN' });
            
            //setam un timer pt inchidere automata
            const timeLeftMs = scheduledEnd.getTime() - now.getTime();
            setEventCloseTimer(event.id, timeLeftMs);
            
            console.log(`[Event] Event ${event.id} activated. Auto-close in ${Math.round(timeLeftMs / 1000)}s`);
        }

        //returnam codul de acces si informatii despre timp
        res.status(200).json({
            accessCode: event.accessCode,
            status: 'OPEN',
            scheduledStart: scheduledStart.toISOString(),
            scheduledEnd: scheduledEnd.toISOString(),
            timeRemainingMs: scheduledEnd.getTime() - now.getTime()
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//ruta pentru actualizarea manuala a statusului 
EventRouter.patch('/:id', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const { status } = req.body;
        const event = await Event.findByPk(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Evenimentul nu a fost găsit.' });
        }

        await event.update({ status });
        res.status(200).json({ message: 'Status actualizat.', event });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Ruta de creare eveniment individual in grup existent
// POST /api/events

EventRouter.post('/', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const { 
            eventGroupId, 
            name, 
            scheduledStart, 
            duration,
            isRecurring,
            frequencyDays,
            recurrenceEndDate 
        } = req.body;

        //validare de input
        if (!eventGroupId || !name || !scheduledStart || !duration) {
            return res.status(400).json({ 
                message: 'Câmpuri obligatorii: eventGroupId, name, scheduledStart, duration' 
            });
        }

        //verificam ca grupul exista si apartine organizatorului
        const organizer = await Organizer.findOne({ where: { userId: req.user.id } });
        if (!organizer) {
            return res.status(404).json({ message: "Profilul de organizator nu a fost găsit." });
        }

        const group = await EventGroup.findOne({
            where: { 
                id: eventGroupId,
                organizerId: organizer.id
            }
        });

        if (!group) {
            return res.status(404).json({ message: "Grupul nu a fost găsit sau nu aveți permisiuni." });
        }

        //validare recurenta
        if (isRecurring) {
            if (!frequencyDays || !recurrenceEndDate) {
                return res.status(400).json({ 
                    message: 'Pentru evenimente recurente, frequencyDays și recurrenceEndDate sunt obligatorii' 
                });
            }

            const start = new Date(scheduledStart);
            const end = new Date(recurrenceEndDate);

            if (start >= end) {
                return res.status(400).json({ 
                    message: 'recurrenceEndDate trebuie să fie după scheduledStart' 
                });
            }
        }

        //generare cod de acces unic
        const accessCode = crypto.randomBytes(4).toString('hex').toUpperCase();

        //ceare eveniment cu recurenta stocata în model
        const newEvent = await Event.create({
            eventGroupId: group.id,
            name,
            scheduledStart,
            duration,
            accessCode,
            status: 'CLOSED',
            isRecurring: isRecurring || false,
            frequencyDays: isRecurring ? frequencyDays : null,
            recurrenceEndDate: isRecurring ? recurrenceEndDate : null
        });

        console.log(`[Event] Created ${isRecurring ? 'recurring' : 'single'} event ${newEvent.id}`);

        res.status(201).json({
            message: "Evenimentul a fost creat cu succes.",
            event: newEvent
        });

    } catch (err) {
        console.error('[Event] Error creating event:', err);
        res.status(500).json({ error: err.message });
    }
});

//ruta pentru a obtine evenimente arhivate pentru un grup
// GET /api/event-groups/:groupId/archived-events
EventRouter.get('/event-groups/:groupId/archived-events', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const { groupId } = req.params;

        //verificam daca grupul apartine organizatorului curent
        const organizer = await Organizer.findOne({ where: { userId: req.user.id } });
        if (!organizer) {
            return res.status(404).json({ message: "Profilul de organizator nu a fost găsit." });
        }

        const group = await EventGroup.findOne({
            where: { id: groupId, organizerId: organizer.id }
        });

        if (!group) {
            return res.status(404).json({ message: "Grupul de evenimente nu a fost găsit." });
        }

        //obtinem toate evenimentele arhivate pentru acest grup
        const archivedEvents = await EventArchive.findAll({
            where: { eventGroupId: groupId },
            order: [['occurrenceDate', 'DESC']]
        });

        res.status(200).json(archivedEvents);
    } catch (err) {
        console.error('[EventArchive] Error fetching archived events:', err);
        res.status(500).json({ error: err.message });
    }
});

//ruta pentru a obtine prezenta pentru un eveniment arhivat
//GET /api/archived-events/:archiveId/attendance
EventRouter.get('/archived-events/:archiveId/attendance', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const { archiveId } = req.params;

        //verificam daca evenimentul arhivat apartine unui grup al organizatorului
        const archive = await EventArchive.findByPk(archiveId);
        if (!archive) {
            return res.status(404).json({ message: "Evenimentul arhivat nu a fost găsit." });
        }

        const organizer = await Organizer.findOne({ where: { userId: req.user.id } });
        if (!organizer) {
            return res.status(404).json({ message: "Profilul de organizator nu a fost găsit." });
        }

        const group = await EventGroup.findOne({
            where: { id: archive.eventGroupId, organizerId: organizer.id }
        });

        if (!group) {
            return res.status(403).json({ message: "Nu aveți permisiunea să accesați acest eveniment." });
        }

        //obtinem toate inregistrarile de prezenta pentru acest eveniment arhivat
        const attendance = await Attendance.findAll({
            where: { archivedEventId: archiveId },
            order: [['confirmationTime', 'ASC']]
        });

        res.status(200).json(attendance);
    } catch (err) {
        console.error('[EventArchive] Error fetching archived attendance:', err);
        res.status(500).json({ error: err.message });
    }
});

export default EventRouter;