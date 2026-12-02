(function (global) {
  'use strict';

  var TaskQuest = (global.TaskQuest = global.TaskQuest || {});

  var PRIORITY_WEIGHT = {
    high: 3,
    medium: 2,
    low: 1
  };

  function getTaskById(taskId) {
    var tasks = TaskQuest.state.getState().tasks;
    for (var i = 0; i < tasks.length; i += 1) {
      if (tasks[i].id === taskId) {
        return tasks[i];
      }
    }
    return null;
  }

  function normalizeChecklistInput(items) {
    if (!Array.isArray(items)) {
      return [];
    }
    var utils = TaskQuest.utils;
    var clean = [];
    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      var text = item && typeof item.text === 'string' ? item.text.trim() : '';
      if (!text) {
        continue;
      }
      clean.push({
        id: item.id || utils.generateId(),
        text: text.slice(0, 100),
        done: Boolean(item.done)
      });
    }
    return clean;
  }

  function addTask(input) {
    var utils = TaskQuest.utils;
    var stateApi = TaskQuest.state;
    var current = stateApi.getState();

    var title = String(input.title || '').trim();
    var deadline = String(input.deadline || '').trim();
    var priority = input.priority || 'medium';

    if (!title || !utils.isValidDateString(deadline)) {
      throw new Error('Nama tugas dan deadline yang valid wajib diisi.');
    }

    var newTask = {
      id: utils.generateId(),
      title: title.slice(0, 120),
      deadline: deadline,
      priority: priority,
      status: 'todo',
      checklist: normalizeChecklistInput(input.checklist),
      xpGiven: false,
      xpEarned: 0,
      doneAt: null
    };

    stateApi.saveState({
      version: current.version,
      tasks: [newTask].concat(current.tasks),
      xp: current.xp,
      streak: current.streak,
      lastDoneDate: current.lastDoneDate
    });

    return newTask;
  }

  function updateTask(taskId, updates) {
    var utils = TaskQuest.utils;
    var stateApi = TaskQuest.state;
    var current = stateApi.getState();

    var title = String(updates.title || '').trim();
    var deadline = String(updates.deadline || '').trim();
    var priority = updates.priority || 'medium';

    if (!title || !utils.isValidDateString(deadline)) {
      throw new Error('Nama tugas dan deadline yang valid wajib diisi.');
    }

    var updatedTask = null;
    var nextTasks = current.tasks.map(function (task) {
      if (task.id !== taskId) {
        return task;
      }
      updatedTask = {
        id: task.id,
        title: title.slice(0, 120),
        deadline: deadline,
        priority: priority,
        status: task.status,
        checklist: Array.isArray(updates.checklist)
          ? normalizeChecklistInput(updates.checklist)
          : (task.checklist || []),
        xpGiven: task.xpGiven,
        xpEarned: task.xpEarned,
        doneAt: task.doneAt
      };
      return updatedTask;
    });

    if (!updatedTask) {
      return null;
    }

    stateApi.saveState({
      version: current.version,
      tasks: nextTasks,
      xp: current.xp,
      streak: current.streak,
      lastDoneDate: current.lastDoneDate
    });

    return updatedTask;
  }

  function deleteTask(taskId) {
    var stateApi = TaskQuest.state;
    var current = stateApi.getState();
    var nextTasks = current.tasks.filter(function (task) {
      return task.id !== taskId;
    });

    if (nextTasks.length === current.tasks.length) {
      return false;
    }

    stateApi.saveState({
      version: current.version,
      tasks: nextTasks,
      xp: current.xp,
      streak: current.streak,
      lastDoneDate: current.lastDoneDate
    });
    return true;
  }

  function moveTaskStatus(taskId, nextStatus) {
    if (nextStatus !== 'todo' && nextStatus !== 'doing') {
      return null;
    }
    var stateApi = TaskQuest.state;
    var current = stateApi.getState();
    var movedTask = null;

    var nextTasks = current.tasks.map(function (task) {
      if (task.id !== taskId) {
        return task;
      }
      movedTask = {
        id: task.id,
        title: task.title,
        deadline: task.deadline,
        priority: task.priority,
        status: nextStatus,
        checklist: task.checklist || [],
        xpGiven: task.xpGiven,
        xpEarned: task.xpEarned,
        doneAt: task.doneAt
      };
      return movedTask;
    });

    if (!movedTask) {
      return null;
    }

    stateApi.saveState({
      version: current.version,
      tasks: nextTasks,
      xp: current.xp,
      streak: current.streak,
      lastDoneDate: current.lastDoneDate
    });
    return movedTask;
  }

  function toggleChecklistItem(taskId, itemId) {
    var stateApi = TaskQuest.state;
    var current = stateApi.getState();
    var updated = false;

    var nextTasks = current.tasks.map(function (task) {
      if (task.id !== taskId || task.status === 'done') {
        return task;
      }
      var nextChecklist = (task.checklist || []).map(function (item) {
        if (item.id !== itemId) {
          return item;
        }
        updated = true;
        return {
          id: item.id,
          text: item.text,
          done: !item.done
        };
      });
      return {
        id: task.id,
        title: task.title,
        deadline: task.deadline,
        priority: task.priority,
        status: task.status,
        checklist: nextChecklist,
        xpGiven: task.xpGiven,
        xpEarned: task.xpEarned,
        doneAt: task.doneAt
      };
    });

    if (!updated) {
      return false;
    }

    stateApi.saveState({
      version: current.version,
      tasks: nextTasks,
      xp: current.xp,
      streak: current.streak,
      lastDoneDate: current.lastDoneDate
    });
    return true;
  }

  function getIncompleteChecklistCount(task) {
    if (!task || !Array.isArray(task.checklist) || task.checklist.length === 0) {
      return 0;
    }
    var remaining = 0;
    for (var i = 0; i < task.checklist.length; i += 1) {
      if (!task.checklist[i].done) {
        remaining += 1;
      }
    }
    return remaining;
  }

  function completeTask(taskId) {
    var stateApi = TaskQuest.state;
    var current = stateApi.getState();
    var result = TaskQuest.gamification.applyTaskCompletionReward(current, taskId, new Date());
    if (!result) {
      return null;
    }
    stateApi.saveState(result.nextState);
    return result;
  }

  function compareActiveTasks(a, b) {
    if (a.deadline !== b.deadline) {
      return a.deadline < b.deadline ? -1 : 1;
    }
    var weightA = PRIORITY_WEIGHT[a.priority] || 2;
    var weightB = PRIORITY_WEIGHT[b.priority] || 2;
    return weightB - weightA;
  }

  function compareDoneTasks(a, b) {
    var timeA = a.doneAt ? new Date(a.doneAt).getTime() : 0;
    var timeB = b.doneAt ? new Date(b.doneAt).getTime() : 0;
    return timeB - timeA;
  }

  function getTasksGroupedByStatus() {
    var tasks = TaskQuest.state.getState().tasks;
    var grouped = {
      todo: [],
      doing: [],
      done: []
    };

    for (var i = 0; i < tasks.length; i += 1) {
      var task = tasks[i];
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      }
    }

    grouped.todo.sort(compareActiveTasks);
    grouped.doing.sort(compareActiveTasks);
    grouped.done.sort(compareDoneTasks);
    return grouped;
  }

  function getDashboardSummary() {
    var utils = TaskQuest.utils;
    var tasks = TaskQuest.state.getState().tasks;
    var todayStr = utils.getTodayDateString();
    var weekStartStr = utils.addDaysToDateString(todayStr, -6);

    var activeEntries = [];
    var urgentEntries = [];
    var doneTasksCount = 0;
    var doneLast7DaysCount = 0;
    var xpLast7Days = 0;

    for (var i = 0; i < tasks.length; i += 1) {
      var task = tasks[i];
      if (task.status === 'todo' || task.status === 'doing') {
        var statusInfo = utils.getDeadlineStatus(task.deadline, todayStr);
        var entry = { task: task, statusInfo: statusInfo };
        activeEntries.push(entry);
        if (statusInfo.isUrgent) {
          urgentEntries.push(entry);
        }
      } else if (task.status === 'done') {
        doneTasksCount += 1;
        if (task.doneAt) {
          var doneLocalDate = utils.toLocalDateString(new Date(task.doneAt));
          if (doneLocalDate && doneLocalDate >= weekStartStr && doneLocalDate <= todayStr) {
            doneLast7DaysCount += 1;
            xpLast7Days += task.xpEarned || 0;
          }
        }
      }
    }

    activeEntries.sort(function (a, b) {
      return compareActiveTasks(a.task, b.task);
    });
    urgentEntries.sort(function (a, b) {
      return compareActiveTasks(a.task, b.task);
    });

    // Jika ada tugas mendesak (termasuk > 3 judul), tampilkan semua yang mendesak;
    // jika belum ada yang mendesak, tampilkan maksimal 4 deadline terdekat berikutnya.
    var deadlineHighlights = urgentEntries.length > 0
      ? urgentEntries
      : activeEntries.slice(0, 4);

    var totalTasksCount = tasks.length;
    var donePercent = totalTasksCount > 0
      ? Math.round((doneTasksCount / totalTasksCount) * 100)
      : 0;

    return {
      totalActiveCount: activeEntries.length,
      urgentCount: urgentEntries.length,
      deadlineHighlights: deadlineHighlights,
      totalTasksCount: totalTasksCount,
      doneTasksCount: doneTasksCount,
      donePercent: donePercent,
      doneLast7DaysCount: doneLast7DaysCount,
      xpLast7Days: xpLast7Days
    };
  }

  TaskQuest.tasks = {
    getTaskById: getTaskById,
    addTask: addTask,
    updateTask: updateTask,
    deleteTask: deleteTask,
    moveTaskStatus: moveTaskStatus,
    toggleChecklistItem: toggleChecklistItem,
    getIncompleteChecklistCount: getIncompleteChecklistCount,
    completeTask: completeTask,
    getTasksGroupedByStatus: getTasksGroupedByStatus,
    getDashboardSummary: getDashboardSummary
  };
})(window);
