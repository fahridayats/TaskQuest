(function (global) {
  'use strict';

  var TaskQuest = (global.TaskQuest = global.TaskQuest || {});
  var STORAGE_KEY = 'taskQuestState';
  var SCHEMA_VERSION = 1;
  var VALID_PRIORITIES = ['low', 'medium', 'high'];
  var VALID_STATUSES = ['todo', 'doing', 'done'];

  var currentState = null;
  var storageAvailable = true;

  function createDefaultState() {
    return {
      version: SCHEMA_VERSION,
      tasks: [],
      xp: 0,
      streak: 0,
      lastDoneDate: null
    };
  }

  function sanitizeChecklist(rawList) {
    if (!Array.isArray(rawList)) {
      return [];
    }
    var utils = TaskQuest.utils;
    var result = [];
    var seen = Object.create(null);

    for (var i = 0; i < rawList.length; i += 1) {
      var item = rawList[i];
      if (!item || typeof item !== 'object') {
        continue;
      }
      var text = typeof item.text === 'string' ? item.text.trim() : '';
      if (!text) {
        continue;
      }
      var id = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : utils.generateId();
      if (seen[id]) {
        id = utils.generateId();
      }
      seen[id] = true;
      result.push({
        id: id,
        text: text.slice(0, 100),
        done: Boolean(item.done)
      });
    }
    return result;
  }

  function sanitizeTask(raw) {
    if (!raw || typeof raw !== 'object') {
      return null;
    }

    var utils = TaskQuest.utils;
    var title = typeof raw.title === 'string' ? raw.title.trim() : '';
    var deadline = typeof raw.deadline === 'string' ? raw.deadline.trim() : '';
    if (!title || !utils.isValidDateString(deadline)) {
      return null;
    }

    var priority = VALID_PRIORITIES.indexOf(raw.priority) !== -1 ? raw.priority : 'medium';
    var status = VALID_STATUSES.indexOf(raw.status) !== -1 ? raw.status : 'todo';
    var xpGiven = Boolean(raw.xpGiven);
    var xpEarned = Number.isFinite(Number(raw.xpEarned)) && Number(raw.xpEarned) >= 0
      ? Math.round(Number(raw.xpEarned))
      : 0;

    var doneAt = null;
    if (typeof raw.doneAt === 'string' && raw.doneAt.trim()) {
      var parsedDone = new Date(raw.doneAt);
      if (!Number.isNaN(parsedDone.getTime())) {
        doneAt = parsedDone.toISOString();
      }
    }

    return {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : utils.generateId(),
      title: title.slice(0, 120),
      deadline: deadline,
      priority: priority,
      status: status,
      checklist: sanitizeChecklist(raw.checklist),
      xpGiven: xpGiven,
      xpEarned: xpEarned,
      doneAt: doneAt
    };
  }

  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') {
      return createDefaultState();
    }

    var utils = TaskQuest.utils;
    var rawTasks = Array.isArray(raw.tasks) ? raw.tasks : [];
    var tasks = [];
    var seenIds = Object.create(null);

    for (var i = 0; i < rawTasks.length; i += 1) {
      var clean = sanitizeTask(rawTasks[i]);
      if (clean) {
        if (seenIds[clean.id]) {
          clean.id = utils.generateId();
        }
        seenIds[clean.id] = true;
        tasks.push(clean);
      }
    }

    var xp = Number.isFinite(Number(raw.xp)) && Number(raw.xp) >= 0
      ? Math.round(Number(raw.xp))
      : 0;
    var streak = Number.isFinite(Number(raw.streak)) && Number(raw.streak) >= 0
      ? Math.floor(Number(raw.streak))
      : 0;
    var lastDoneDate = utils.isValidDateString(raw.lastDoneDate) ? raw.lastDoneDate : null;

    return {
      version: SCHEMA_VERSION,
      tasks: tasks,
      xp: xp,
      streak: streak,
      lastDoneDate: lastDoneDate
    };
  }

  function testStorage() {
    try {
      var testKey = '__tq_storage_test__';
      global.localStorage.setItem(testKey, '1');
      global.localStorage.removeItem(testKey);
      return true;
    } catch (err) {
      return false;
    }
  }

  function loadState() {
    storageAvailable = testStorage();
    if (!storageAvailable) {
      currentState = createDefaultState();
      return currentState;
    }

    try {
      var saved = global.localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        currentState = createDefaultState();
        return currentState;
      }
      var parsed = JSON.parse(saved);
      currentState = sanitizeState(parsed);
    } catch (err) {
      currentState = createDefaultState();
    }

    return currentState;
  }

  function saveState(nextState) {
    currentState = sanitizeState(nextState);
    if (!storageAvailable) {
      return false;
    }

    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
      return true;
    } catch (err) {
      storageAvailable = false;
      return false;
    }
  }

  function getState() {
    if (!currentState) {
      return loadState();
    }
    return currentState;
  }

  function isStorageAvailable() {
    return storageAvailable;
  }

  TaskQuest.state = {
    STORAGE_KEY: STORAGE_KEY,
    SCHEMA_VERSION: SCHEMA_VERSION,
    createDefaultState: createDefaultState,
    loadState: loadState,
    saveState: saveState,
    getState: getState,
    isStorageAvailable: isStorageAvailable
  };
})(window);
