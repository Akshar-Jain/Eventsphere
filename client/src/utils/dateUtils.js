/**
 * Indian Standard Time (IST) Date & Time Formatting Utilities
 */

/**
 * Format a date string or timestamp into IST Date representation
 * Example: "Wed, 21 Aug 2024" or "Sat, 5 Sep 2026"
 */
export const formatISTDate = (dateStr, options = {}) => {
  if (!dateStr) return 'TBD';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    return date.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      ...options,
    });
  } catch (err) {
    return dateStr;
  }
};

/**
 * Format a time string into 12-hour AM/PM Indian Standard Time (IST) format
 * Example: "08:30:00" -> "8:30 AM IST", "17:00:00" -> "5:00 PM IST"
 */
export const formatISTTime = (timeStr) => {
  if (!timeStr) return '';
  const trimmed = timeStr.trim();

  // If already contains AM/PM
  if (trimmed.toLowerCase().includes('am') || trimmed.toLowerCase().includes('pm')) {
    return trimmed.toLowerCase().includes('ist') ? trimmed : `${trimmed} IST`;
  }

  // Parse 24-hour time "HH:MM:SS" or "HH:MM"
  const parts = trimmed.split(':');
  if (parts.length >= 2) {
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    if (!isNaN(hours)) {
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // convert hour 0 to 12
      return `${hours}:${minutes} ${ampm} IST`;
    }
  }

  return `${trimmed} IST`;
};

/**
 * Format full date and time into complete IST timestamp
 * Example: "Wed, 21 Aug 2024 • 8:30 AM IST"
 */
export const formatISTDateTime = (dateStr, timeStr) => {
  const formattedDate = formatISTDate(dateStr);
  const formattedTime = timeStr ? formatISTTime(timeStr) : '';
  return formattedTime ? `${formattedDate} • ${formattedTime}` : `${formattedDate} IST`;
};
