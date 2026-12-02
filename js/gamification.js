(function (global) {
  'use strict';

  var TaskQuest = (global.TaskQuest = global.TaskQuest || {});

  var BASE_XP = {
    low: 10,
    medium: 15,
    high: 20
  };

  var PRIORITY_LABELS = {
    low: 'Rendah',
    medium: 'Sedang',
    high: 'Tinggi'
  };

  var AFFIRMATIONS_REGULAR = [
    'Keren banget! Langkah kecil yang konsisten hari ini bikin bebanmu jauh lebih ringan.',
    'Kamu baru saja membuktikan bahwa kamu bisa mengalahkan rasa menunda. Lanjutkan!',
    'Satu tugas tuntas, satu beban terangkat. Kamu layak bangga sama usahamu hari ini!',
    'Progres sekecil apa pun tetap kemenangan. Terima kasih sudah berjuang untuk targetmu!',
    'Fokusmu luar biasa! Teruskan ritme positif ini untuk tugas berikutnya.'
  ];

  var AFFIRMATIONS_LEVEL_UP = [
    'Luar biasa! Kerja kerasmu terbayar lunas — kamu resmi naik level! Terus melaju!',
    'Level baru terbuka! Konsistensimu menyelesaikan tugas benar-benar menginspirasi.'
  ];

  function getBaseXp(priority) {
    return Object.prototype.hasOwnProperty.call(BASE_XP, priority)
      ? BASE_XP[priority]
      : BASE_XP.medium;
  }

  function getPriorityLabel(priority) {
    return Object.prototype.hasOwnProperty.call(PRIORITY_LABELS, priority)
      ? PRIORITY_LABELS[priority]
      : PRIORITY_LABELS.medium;
  }

  /**
   * Menghitung XP oleh sistem berdasarkan prioritas dan ketepatan waktu penyelesaian.
   */
  function calculateTaskReward(priority, deadlineStr, referenceDateStr) {
    var utils = TaskQuest.utils;
    var today = referenceDateStr || utils.getTodayDateString();
    var baseXp = getBaseXp(priority);

    if (!utils.isValidDateString(deadlineStr)) {
      return {
        baseXp: baseXp,
        bonusXp: 0,
        totalXp: baseXp,
        daysDiff: 0
      };
    }

    var daysDiff = utils.getDaysDifference(today, deadlineStr);
    var bonusXp = 0;
    var totalXp = baseXp;

    if (daysDiff >= 2) {
      bonusXp = 10;
      totalXp = baseXp + bonusXp;
    } else if (daysDiff >= 0) {
      bonusXp = 5;
      totalXp = baseXp + bonusXp;
    } else {
      totalXp = Math.round(baseXp * 0.5);
      bonusXp = totalXp - baseXp;
    }

    return {
      baseXp: baseXp,
      bonusXp: bonusXp,
      totalXp: totalXp,
      daysDiff: daysDiff
    };
  }

  function getXpForNextLevel(level) {
    return 100 + (Math.max(1, level) - 1) * 50;
  }

  function getLevelInfo(totalXp) {
    var safeTotal = Math.max(0, Math.floor(Number(totalXp) || 0));
    var level = 1;
    var remaining = safeTotal;
    var xpForNext = getXpForNextLevel(level);

    while (remaining >= xpForNext) {
      remaining -= xpForNext;
      level += 1;
      xpForNext = getXpForNextLevel(level);
    }

    var progressPercent = Math.min(100, Math.round((remaining / xpForNext) * 100));

    return {
      level: level,
      currentLevelXp: remaining,
      xpForNextLevel: xpForNext,
      xpNeededToNext: xpForNext - remaining,
      progressPercent: progressPercent,
      totalXp: safeTotal
    };
  }

  function getEffectiveStreak(streak, lastDoneDate, todayStr) {
    var utils = TaskQuest.utils;
    var today = todayStr || utils.getTodayDateString();
    var yesterday = utils.addDaysToDateString(today, -1);

    if (!lastDoneDate || streak <= 0) {
      return 0;
    }
    if (lastDoneDate === today || lastDoneDate === yesterday) {
      return streak;
    }
    return 0;
  }

  function computeNextStreak(currentStreak, lastDoneDate, todayStr) {
    var utils = TaskQuest.utils;
    var today = todayStr || utils.getTodayDateString();
    var yesterday = utils.addDaysToDateString(today, -1);

    if (lastDoneDate === today) {
      return Math.max(1, currentStreak);
    }
    if (lastDoneDate === yesterday) {
      return Math.max(0, currentStreak) + 1;
    }
    return 1;
  }

  function getWordOfAffirmation(leveledUp, taskTitle) {
    var pool = leveledUp ? AFFIRMATIONS_LEVEL_UP : AFFIRMATIONS_REGULAR;
    var seed = (taskTitle ? taskTitle.length : 0) + new Date().getSeconds();
    return pool[seed % pool.length];
  }

  /**
   * Menerapkan reward penyelesaian tugas oleh sistem satu kali per tugas setelah konfirmasi.
   */
  function applyTaskCompletionReward(state, taskId, nowDate) {
    var utils = TaskQuest.utils;
    var now = nowDate instanceof Date ? nowDate : new Date();
    var todayStr = utils.toLocalDateString(now);

    var targetTask = null;
    for (var i = 0; i < state.tasks.length; i += 1) {
      if (state.tasks[i].id === taskId) {
        targetTask = state.tasks[i];
        break;
      }
    }

    if (!targetTask) {
      return null;
    }

    var oldLevel = getLevelInfo(state.xp).level;
    var alreadyRewarded = Boolean(targetTask.xpGiven);
    var xpAwarded = 0;
    var nextXp = state.xp;
    var nextStreak = state.streak;
    var nextLastDoneDate = state.lastDoneDate;

    if (!alreadyRewarded) {
      var reward = calculateTaskReward(targetTask.priority, targetTask.deadline, todayStr);
      xpAwarded = reward.totalXp;
      nextXp += xpAwarded;
      nextStreak = computeNextStreak(state.streak, state.lastDoneDate, todayStr);
      nextLastDoneDate = todayStr;
    }

    var updatedTasks = state.tasks.map(function (item) {
      if (item.id !== taskId) {
        return item;
      }
      return {
        id: item.id,
        title: item.title,
        deadline: item.deadline,
        priority: item.priority,
        status: 'done',
        checklist: item.checklist || [],
        xpGiven: true,
        xpEarned: alreadyRewarded ? item.xpEarned : xpAwarded,
        doneAt: item.doneAt || now.toISOString()
      };
    });

    var nextState = {
      version: state.version,
      tasks: updatedTasks,
      xp: nextXp,
      streak: nextStreak,
      lastDoneDate: nextLastDoneDate
    };

    var newLevelInfo = getLevelInfo(nextXp);
    var leveledUp = newLevelInfo.level > oldLevel;

    return {
      nextState: nextState,
      taskTitle: targetTask.title,
      alreadyRewarded: alreadyRewarded,
      xpAwarded: xpAwarded,
      oldLevel: oldLevel,
      newLevel: newLevelInfo.level,
      xpNeededToNext: newLevelInfo.xpNeededToNext,
      leveledUp: leveledUp,
      streak: nextStreak,
      affirmation: getWordOfAffirmation(leveledUp, targetTask.title)
    };
  }

  TaskQuest.gamification = {
    BASE_XP: BASE_XP,
    PRIORITY_LABELS: PRIORITY_LABELS,
    getBaseXp: getBaseXp,
    getPriorityLabel: getPriorityLabel,
    calculateTaskReward: calculateTaskReward,
    getXpForNextLevel: getXpForNextLevel,
    getLevelInfo: getLevelInfo,
    getEffectiveStreak: getEffectiveStreak,
    computeNextStreak: computeNextStreak,
    getWordOfAffirmation: getWordOfAffirmation,
    applyTaskCompletionReward: applyTaskCompletionReward
  };
})(window);
