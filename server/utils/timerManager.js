import Event from '../entities/Event.js';
import { archiveAndRegenerate } from './eventArchiver.js';

//retinem timerele pornite cat timp serverul este online
const activeTimers = new Map();

/**
 * setam un timer pentru inchiderea automata a unui eveniment
 * @param {string} eventId - ID-ul evenimentului
 * @param {number} timeLeftMs - milisecunde pana la inchidere
 */
function setEventCloseTimer(eventId, timeLeftMs) {
  //curatam timerul existent
  clearEventTimer(eventId);

  console.log(`[Timer] Setting close timer for event ${eventId}: ${Math.round(timeLeftMs / 1000)}s remaining`);

  const timerId = setTimeout(async () => {
    try {
      console.log(`[Timer] Auto-closing event ${eventId}`);
      
      //setam statusul la CLOSED
      await Event.update(
        { status: 'CLOSED' },
        { where: { id: eventId } }
      );
      
      activeTimers.delete(eventId);
      console.log(`[Timer] Event ${eventId} successfully closed`);
      
      //trigger pentru arhivare si regenerare
      console.log(`[Timer] Triggering archive and regeneration for event ${eventId}`);
      await archiveAndRegenerate(eventId);
      
    } catch (err) {
      console.error(`[Timer] Error closing event ${eventId}:`, err);
    }
  }, timeLeftMs);

  activeTimers.set(eventId, timerId);
}

/**
 *stergem timerul pentru un eveniment specific
 * @param {string} eventId - ID-ul evenimentului
 */
function clearEventTimer(eventId) {
  const timerId = activeTimers.get(eventId);
  if (timerId) {
    clearTimeout(timerId);
    activeTimers.delete(eventId);
    console.log(`[Timer] Cleared timer for event ${eventId}`);
  }
}

/**
 *resincronizam toate evenimentele OPEN la pornirea serverului
 *porneste timere pentru evenimentele care au timp ramas
 */
async function resyncOpenEvents() {
  try {
    console.log('[Timer] Resyncing open events...');
    
    const openEvents = await Event.findAll({
      where: { status: 'OPEN' }
    });

    const now = new Date();
    let closedCount = 0;
    let timerCount = 0;

    for (const event of openEvents) {
      const scheduledStart = new Date(event.scheduledStart);
      const scheduledEnd = new Date(scheduledStart.getTime() + event.duration * 60 * 1000);
      
      if (now > scheduledEnd) {
        //inchidem evenimentul
        await event.update({ status: 'CLOSED' });
        closedCount++;
        console.log(`[Timer] Closed expired event ${event.id} (${event.name})`);
      } else {
        //setam timer pentru timpul ramas pentru evenimentul valid
        const timeLeftMs = scheduledEnd.getTime() - now.getTime();
        setEventCloseTimer(event.id, timeLeftMs);
        timerCount++;
      }
    }

    console.log(`[Timer] Resync complete: ${closedCount} expired events closed, ${timerCount} timers set`);
  } catch (err) {
    console.error('[Timer] Error during resync:', err);
  }
}

//curatam toate timerele
function clearAllTimers() {
  console.log(`[Timer] Clearing all ${activeTimers.size} active timers`);
  for (const [eventId, timerId] of activeTimers.entries()) {
    clearTimeout(timerId);
  }
  activeTimers.clear();
}

export {
  setEventCloseTimer,
  clearEventTimer,
  resyncOpenEvents,
  clearAllTimers
};
