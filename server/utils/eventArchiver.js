import Event from '../entities/Event.js';
import EventArchive from '../entities/EventArchive.js';
import Attendance from '../entities/Attendance.js';
import crypto from 'crypto';
/**
 * mutam un eveniment in arhiva si il reprogrameaza daca se repeta
 * * 1.arhivare: salveaza datele in EventArchive
 * 2.mutare: transfera prezentele catre noul ID de arhiva
 * 3.update: pune data urmatoare sau sterge evenimentul daca s-a terminat
 * * @param {string} eventId - ID-ul unic al evenimentului care s-a incheiat
 */
export async function archiveAndRegenerate(eventId) {
  console.log(`[Archive] Starting archive and regeneration process for event ${eventId}`);
  
  try {
    // obtinem evenimentul cu toate datele sale
    const event = await Event.findByPk(eventId);
    
    if (!event) {
      console.error(`[Archive] Event ${eventId} not found`);
      return;
    }

    const scheduledEnd = new Date(
      new Date(event.scheduledStart).getTime() + event.duration * 60 * 1000
    );

    //numaram participantii pentru statistici
    const attendanceCount = await Attendance.count({
      where: { eventId: event.id }
    });

    //cream intrarea in arhiva
    const archivedEvent = await EventArchive.create({
      originalEventId: event.id,
      eventGroupId: event.eventGroupId,
      name: event.name,
      occurrenceDate: new Date(event.scheduledStart).toISOString().split('T')[0],
      scheduledStart: event.scheduledStart,
      scheduledEnd: scheduledEnd,
      duration: event.duration,
      accessCode: event.accessCode,
      totalParticipants: attendanceCount
    });

    console.log(`[Archive] Created archive entry ${archivedEvent.id} with ${attendanceCount} participants`);

    //mutam prezentele catre arhiva (translatare)
    const updatedCount = await Attendance.update(
      { 
        archivedEventId: archivedEvent.id,
        eventId: null //eliberam legatura cu evenimentul activ
      },
      { where: { eventId: event.id } }
    );

    console.log(`[Archive] Moved ${updatedCount[0]} attendance records to archive`);

    //verificam daca evenimentul este recurent
    if (event.isRecurring && event.frequencyDays && event.recurrenceEndDate) {
      //calculam urmatoarea data
      const currentStart = new Date(event.scheduledStart);
      const nextStart = new Date(currentStart.getTime() + event.frequencyDays * 24 * 60 * 60 * 1000);
      const recurrenceEnd = new Date(event.recurrenceEndDate);

      console.log(`[Archive] Recurring event: next date would be ${nextStart.toISOString()}`);
      console.log(`[Archive] Recurrence ends at ${recurrenceEnd.toISOString()}`);

      //verificam daca urmatoarea data este in intervalul valid
      if (nextStart <= recurrenceEnd) {
        //generam un nou cod de acces pentru securitate
        const newAccessCode = crypto.randomBytes(4).toString('hex').toUpperCase();

        //actualizam evenimentul cu urmatoarea data
        await event.update({
          scheduledStart: nextStart,
          accessCode: newAccessCode,
          status: 'CLOSED' //resetam statusul
        });

        console.log(`[Archive] ✅ Event regenerated for ${nextStart.toISOString()}`);
        console.log(`[Archive] New access code: ${newAccessCode}`);
      } else {
        //stergem evenimentul cand seria s-a incheiat
        await event.destroy();
        console.log(`[Archive] ✅ Recurring series completed, event deleted`);
      }
    } else {
      //evenimentul este non-recurent, asa ca il vom sterge dupa arhivare
      await event.destroy();
      console.log(`[Archive] ✅ Non-recurring event archived and deleted`);
    }

  } catch (error) {
    console.error(`[Archive] Error during archive and regeneration for event ${eventId}:`, error);
    throw error;
  }
}

/**
 * verificam si arhivam evenimentele expirate
 * 
 * @param {string} eventGroupId
 */
export async function archiveExpiredEvents(eventGroupId = null) {
  console.log('[Archive] Checking for expired events to archive...');
  
  try {
    const now = new Date();
    const whereClause = {
      status: 'OPEN'
    };

    if (eventGroupId) {
      whereClause.eventGroupId = eventGroupId;
    }

    const openEvents = await Event.findAll({ where: whereClause });
    
    let archivedCount = 0;
    
    for (const event of openEvents) {
      const scheduledEnd = new Date(
        new Date(event.scheduledStart).getTime() + event.duration * 60 * 1000
      );
      
      if (now > scheduledEnd) {
        await archiveAndRegenerate(event.id);
        archivedCount++;
      }
    }

    console.log(`[Archive] Archived ${archivedCount} expired events`);
    return archivedCount;
    
  } catch (error) {
    console.error('[Archive] Error during bulk archiving:', error);
    throw error;
  }
}
