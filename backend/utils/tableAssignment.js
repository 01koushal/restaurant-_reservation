const Table = require('../models/Table');
const Reservation = require('../models/Reservation');

/**
 * Two time ranges [aStart, aEnd) and [bStart, bEnd) overlap if:
 *   aStart < bEnd  AND  aEnd > bStart
 * This correctly allows back-to-back bookings (7-8 and 8-9 do NOT overlap)
 * while rejecting any partial overlap (7-8 and 7:30-8:30 DO overlap).
 */
const rangesOverlap = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && aEnd > bStart;

/**
 * Finds the smallest active table that can seat `guestCount` and has no
 * confirmed reservation overlapping [startDateTime, endDateTime).
 *
 * Returns the Table document, or null if nothing is available.
 */
const findAvailableTable = async (guestCount, startDateTime, endDateTime, options = {}) => {
  // 1. Get every active table big enough for the party, smallest first.
  const candidateTables = await Table.find({
    isActive: true,
    capacity: { $gte: guestCount },
  }).sort({ capacity: 1, tableNumber: 1 });

  if (candidateTables.length === 0) return null;

  // 2. Fetch all confirmed reservations for those tables that could possibly
  //    overlap the requested window in a single query (cheaper than N queries).
  const tableIds = candidateTables.map((t) => t._id);
  const conflictFilter = {
    table: { $in: tableIds },
    status: 'confirmed',
    startDateTime: { $lt: endDateTime },
    endDateTime: { $gt: startDateTime },
  };

  if (options.excludeReservationId) {
    conflictFilter._id = { $ne: options.excludeReservationId };
  }

  const potentialConflicts = await Reservation.find(conflictFilter).select('table startDateTime endDateTime');

  const busyTableIds = new Set(
    potentialConflicts
      .filter((r) => rangesOverlap(r.startDateTime, r.endDateTime, startDateTime, endDateTime))
      .map((r) => r.table.toString())
  );

  // 3. Walk the candidates smallest-first and return the first free one.
  const freeTable = candidateTables.find((t) => !busyTableIds.has(t._id.toString()));

  return freeTable || null;
};

module.exports = { findAvailableTable, rangesOverlap };
