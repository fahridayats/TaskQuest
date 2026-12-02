(function (global) {
  'use strict';

  var TaskQuest = (global.TaskQuest = global.TaskQuest || {});

  var MONTH_NAMES_ID = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  /**
   * Mengubah objek Date menjadi string tanggal lokal YYYY-MM-DD tanpa pergeseran UTC.
   */
  function toLocalDateString(date) {
    var d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) {
      return '';
    }
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function getTodayDateString() {
    return toLocalDateString(new Date());
  }

  /**
   * Memvalidasi string tanggal format YYYY-MM-DD sesuai kalender nyata.
   */
  function isValidDateString(dateStr) {
    if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return false;
    }
    var parts = dateStr.split('-').map(Number);
    var parsed = new Date(parts[0], parts[1] - 1, parts[2]);
    return (
      parsed.getFullYear() === parts[0] &&
      parsed.getMonth() === parts[1] - 1 &&
      parsed.getDate() === parts[2]
    );
  }

  function parseLocalDate(dateStr) {
    if (!isValidDateString(dateStr)) {
      return null;
    }
    var parts = dateStr.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDaysToDateString(dateStr, days) {
    var base = parseLocalDate(dateStr);
    if (!base) {
      return '';
    }
    base.setDate(base.getDate() + days);
    return toLocalDateString(base);
  }

  /**
   * Menghitung selisih hari (toDateStr - fromDateStr) pada kalender lokal.
   */
  function getDaysDifference(fromDateStr, toDateStr) {
    var fromDate = parseLocalDate(fromDateStr);
    var toDate = parseLocalDate(toDateStr);
    if (!fromDate || !toDate) {
      return 0;
    }
    var msPerDay = 86400000;
    return Math.round((toDate.getTime() - fromDate.getTime()) / msPerDay);
  }

  function formatDeadlineDisplay(dateStr) {
    var date = parseLocalDate(dateStr);
    if (!date) {
      return '-';
    }
    return date.getDate() + ' ' + MONTH_NAMES_ID[date.getMonth()] + ' ' + date.getFullYear();
  }

  function getDeadlineStatus(dateStr, todayStr) {
    var today = todayStr || getTodayDateString();
    var diff = getDaysDifference(today, dateStr);

    if (diff < 0) {
      return {
        text: 'Terlambat ' + Math.abs(diff) + ' hari',
        isOverdue: true,
        isUrgent: true,
        daysDiff: diff
      };
    }
    if (diff === 0) {
      return {
        text: 'Hari ini',
        isOverdue: false,
        isUrgent: true,
        daysDiff: diff
      };
    }
    if (diff === 1) {
      return {
        text: 'Besok',
        isOverdue: false,
        isUrgent: true,
        daysDiff: diff
      };
    }
    return {
      text: diff + ' hari lagi',
      isOverdue: false,
      isUrgent: false,
      daysDiff: diff
    };
  }

  function generateId() {
    if (global.crypto && typeof global.crypto.randomUUID === 'function') {
      return global.crypto.randomUUID();
    }
    return 'tq-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  TaskQuest.utils = {
    toLocalDateString: toLocalDateString,
    getTodayDateString: getTodayDateString,
    isValidDateString: isValidDateString,
    addDaysToDateString: addDaysToDateString,
    getDaysDifference: getDaysDifference,
    formatDeadlineDisplay: formatDeadlineDisplay,
    getDeadlineStatus: getDeadlineStatus,
    generateId: generateId
  };
})(window);
