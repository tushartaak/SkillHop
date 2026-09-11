import { Availability, Booking } from '../models/index.js';
import { AvailabilityInput } from '../shared/validation/index.js';
import { AppError } from '../middleware/error.middleware.js';
import { BookingStatus } from '../shared/types/index.js';

export class AvailabilityService {
  public static async getUserAvailability(userId: string) {
    return await Availability.find({ userId, isActive: true }).sort({
      dayOfWeek: 1,
      startTime: 1,
    });
  }

  public static async createOrUpdateAvailability(userId: string, input: AvailabilityInput) {
    // Delete existing overlapping slot on same day
    await Availability.deleteMany({
      userId,
      dayOfWeek: input.dayOfWeek,
      startTime: input.startTime,
    });

    return await Availability.create({
      userId,
      dayOfWeek: input.dayOfWeek,
      startTime: input.startTime,
      endTime: input.endTime,
      slotDurationMinutes: input.slotDurationMinutes,
      isActive: input.isActive,
    });
  }

  public static async deleteAvailability(userId: string, availabilityId: string) {
    const slot = await Availability.findById(availabilityId);

    if (!slot || slot.userId.toString() !== userId) {
      throw new AppError('Availability slot not found.', 404);
    }

    await Availability.findByIdAndDelete(availabilityId);

    return { message: 'Slot deleted successfully.' };
  }

  /**
   * Generates discrete available time slots for a specific calendar date (YYYY-MM-DD),
   * subtracting already booked slots.
   */
  public static async getAvailableSlotsForDate(teacherId: string, dateString: string) {
    const targetDate = new Date(dateString);
    if (isNaN(targetDate.getTime())) {
      throw new AppError('Invalid date format. Expected YYYY-MM-DD.', 400);
    }

    const dayOfWeek = targetDate.getUTCDay();

    // 1. Get teacher availability templates for this day of week
    const templates = await Availability.find({
      userId: teacherId,
      dayOfWeek,
      isActive: true,
    });

    if (templates.length === 0) {
      return [];
    }

    // 2. Fetch existing bookings for this teacher on target date
    const startOfDay = new Date(targetDate);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const existingBookings = await Booking.find({
      teacherId,
      status: { $in: [BookingStatus.CONFIRMED, BookingStatus.IN_PROGRESS] },
      scheduledStartTime: { $gte: startOfDay, $lte: endOfDay },
    });

    // 3. Slice templates into discrete slots and exclude collisions
    const slots: { startTime: string; endTime: string; durationMinutes: number }[] = [];

    for (const t of templates) {
      const [startHour, startMin] = t.startTime.split(':').map(Number);
      const [endHour, endMin] = t.endTime.split(':').map(Number);

      const slotDuration = t.slotDurationMinutes;
      let currentMinutes = startHour * 60 + startMin;
      const endTotalMinutes = endHour * 60 + endMin;

      while (currentMinutes + slotDuration <= endTotalMinutes) {
        const slotStart = new Date(targetDate);
        slotStart.setUTCHours(Math.floor(currentMinutes / 60), currentMinutes % 60, 0, 0);

        const slotEnd = new Date(slotStart.getTime() + slotDuration * 60 * 1000);

        // Check if overlaps with any booked slot
        const isCollision = existingBookings.some((b) => {
          return slotStart < b.scheduledEndTime && slotEnd > b.scheduledStartTime;
        });

        // Also check if slot is in the past
        const isInPast = slotStart.getTime() <= Date.now();

        if (!isCollision && !isInPast) {
          slots.push({
            startTime: slotStart.toISOString(),
            endTime: slotEnd.toISOString(),
            durationMinutes: slotDuration,
          });
        }

        currentMinutes += slotDuration;
      }
    }

    return slots;
  }
}
