import express from 'express';
import ExcelJS from 'exceljs';
import Attendance from '../entities/Attendance.js';
import Participant from '../entities/Participant.js';
import Event from '../entities/Event.js';
import EventGroup from '../entities/EventGroup.js';
import EventArchive from '../entities/EventArchive.js';
import { authenticateToken, isOrganizer } from '../middleware/auth.js';

const ExportRouter = express.Router();

//Ruta pentru exportul listei de prezență (CSV sau XLSX)
// GET /api/export/:type/:scope/:id (ex: /api/export/xlsx/event/10)
ExportRouter.get('/:type/:scope/:id', authenticateToken, isOrganizer, async (req, res) => {
    try {
        const { type, scope, id } = req.params;
        let attendanceData = [];
        let baseName = 'attendance';

        const sanitize = (value) => {
            if (!value) return 'unknown';
            const cleaned = value
                .toString()
                .toLowerCase()
                .replace(/\s+/g, '-')
                .replace(/[^a-z0-9_-]/g, '-')
                .replace(/-+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 40);
            return cleaned || 'unknown';
        };

        const formatDate = (date) => {
            if (!date) return null;
            try {
                return new Date(date).toISOString().split('T')[0];
            } catch (e) {
                return null;
            }
        };

        const makeName = (...parts) => {
            const filtered = parts.filter(Boolean);
            if (filtered.length === 0) return 'attendance';
            const joined = filtered.join('_');
            return joined.slice(0, 100) || 'attendance';
        };

        //Preluarea de date si numelui fisierului
        if (scope === 'event') {
            const event = await Event.findByPk(id, { include: [EventGroup] });
            attendanceData = await Attendance.findAll({
                where: { eventId: id },
                include: [{ model: Participant }, { model: Event, include: [EventGroup] }]
            });
            baseName = makeName(
                'attendance',
                sanitize(event?.EventGroup?.name),
                sanitize(event?.name),
                formatDate(event?.scheduledStart)
            );
        } else if (scope === 'group') {
            const group = await EventGroup.findByPk(id);
            attendanceData = await Attendance.findAll({
                include: [
                    { model: Participant },
                    { 
                        model: Event, 
                        where: { eventGroupId: id },
                        include: [EventGroup]
                    }
                ]
            });
            baseName = makeName('attendance', 'group', sanitize(group?.name), formatDate(new Date()));
        } else if (scope === 'archived-event') {
            //pt evenimente arhivate
            const archive = await EventArchive.findByPk(id);
            if (!archive) {
                return res.status(404).json({ message: 'Archived event not found' });
            }

            const archiveGroup = await EventGroup.findByPk(archive.eventGroupId);

            attendanceData = await Attendance.findAll({
                where: { archivedEventId: id },
                include: [{ model: Participant }]
            });

            //adaugam informatiile despre arhiva pentru export
            attendanceData.forEach(record => {
                record.ArchivedEvent = archive;
            });

            baseName = makeName(
                'attendance',
                'archived',
                sanitize(archiveGroup?.name),
                sanitize(archive?.name),
                formatDate(archive?.occurrenceDate || archive?.scheduledStart)
            );
        }

        //crearea de catalog digital din ExcelJS
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Prezenta');

        //definirea de coloanelor conform cerintelor de monitorizare 
        worksheet.columns = [
            { header: 'Nume', key: 'firstName', width: 20 },
            { header: 'Prenume', key: 'lastName', width: 20 },
            { header: 'ID Student', key: 'universityId', width: 15 },
            { header: 'Eveniment', key: 'eventName', width: 25 },
            { header: 'Data Confirmare', key: 'time', width: 25 }
        ];

        //adaugarea de randuri cu datele participantilor
        attendanceData.forEach(record => {
            const eventName = record.Event?.name || record.ArchivedEvent?.name || 'N/A';
            const confirmTime = record.confirmationTime || record.createdAt;

            worksheet.addRow({
                firstName: record.Participant?.firstName || record.studentName?.split(' ')[0] || 'N/A',
                lastName: record.Participant?.lastName || record.studentName?.split(' ')[1] || 'N/A',
                universityId: record.Participant?.universityId || 'N/A',
                eventName: eventName,
                time: confirmTime ? confirmTime.toLocaleString() : 'N/A'
            });
        });

        //trimiterea fisierului către browser 
        if (type === 'xlsx') {
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=${baseName || 'attendance'}.xlsx`);
            await workbook.xlsx.write(res);
        } else {
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=${baseName || 'attendance'}.csv`);
            await workbook.csv.write(res);
        }
        res.end();

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

export default ExportRouter;