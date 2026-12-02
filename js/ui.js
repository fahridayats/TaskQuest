(function (global) {
  'use strict';

  var TaskQuest = (global.TaskQuest = global.TaskQuest || {});

  var elements = {};
  var COLUMN_EMPTY_TEXT = {
    todo: 'Belum ada tugas di To Do.',
    doing: 'Belum ada tugas yang sedang dikerjakan.',
    done: 'Belum ada tugas selesai.'
  };

  function cacheElements() {
    elements.storageWarning = document.getElementById('storage-warning');
    elements.headerLevel = document.getElementById('header-level');
    elements.headerXpText = document.getElementById('header-xp-text');
    elements.headerXpBar = document.getElementById('header-xp-progressbar');
    elements.headerXpFill = document.getElementById('header-xp-fill');
    elements.headerTotalXp = document.getElementById('header-total-xp');
    elements.headerStreak = document.getElementById('header-streak');

    elements.summaryUrgentCount = document.getElementById('summary-urgent-count');
    elements.summaryUrgentDot = document.getElementById('summary-urgent-dot');
    elements.summaryNearestEmpty = document.getElementById('summary-nearest-empty');
    elements.summaryNearestList = document.getElementById('summary-nearest-list');

    elements.summaryDonePercent = document.getElementById('summary-done-percent');
    elements.summaryDoneRatio = document.getElementById('summary-done-ratio');
    elements.summaryDoneBar = document.getElementById('summary-done-progressbar');
    elements.summaryDoneFill = document.getElementById('summary-done-fill');
    elements.summaryDoneMeta = document.getElementById('summary-done-meta');

    elements.summaryXpWeek = document.getElementById('summary-xp-week');
    elements.summaryXpNextLevel = document.getElementById('summary-xp-next-level');

    elements.emptyOnboarding = document.getElementById('empty-onboarding');
    elements.countTodo = document.getElementById('count-todo');
    elements.countDoing = document.getElementById('count-doing');
    elements.countDone = document.getElementById('count-done');
    elements.listTodo = document.getElementById('list-todo');
    elements.listDoing = document.getElementById('list-doing');
    elements.listDone = document.getElementById('list-done');
    elements.toastContainer = document.getElementById('toast-container');
  }

  function createElement(tag, className, textContent) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof textContent === 'string') {
      el.textContent = textContent;
    }
    return el;
  }

  function createActionButton(label, className, action, taskId) {
    var btn = createElement('button', className, label);
    btn.type = 'button';
    btn.dataset.action = action;
    btn.dataset.taskId = taskId;
    return btn;
  }

  function renderHeader() {
    var state = TaskQuest.state.getState();
    var gamification = TaskQuest.gamification;
    var levelInfo = gamification.getLevelInfo(state.xp);
    var activeStreak = gamification.getEffectiveStreak(state.streak, state.lastDoneDate);

    elements.storageWarning.hidden = TaskQuest.state.isStorageAvailable();
    elements.headerLevel.textContent = 'Level ' + levelInfo.level;
    elements.headerXpText.textContent = levelInfo.currentLevelXp + ' / ' + levelInfo.xpForNextLevel + ' XP';
    elements.headerXpFill.style.width = levelInfo.progressPercent + '%';
    elements.headerXpBar.setAttribute('aria-valuenow', String(levelInfo.progressPercent));
    elements.headerTotalXp.textContent = 'Total: ' + levelInfo.totalXp + ' XP';
    elements.headerStreak.textContent = activeStreak + ' hari';
  }

  function renderDashboard() {
    var state = TaskQuest.state.getState();
    var levelInfo = TaskQuest.gamification.getLevelInfo(state.xp);
    var summary = TaskQuest.tasks.getDashboardSummary();

    // 1. Deadline Terdekat (menampilkan semua tugas mendesak, bisa > 3 judul)
    elements.summaryNearestList.replaceChildren();
    if (summary.totalActiveCount === 0) {
      elements.summaryUrgentCount.hidden = true;
      elements.summaryUrgentDot.hidden = true;
      elements.summaryNearestEmpty.hidden = false;
      elements.summaryNearestList.hidden = true;
    } else {
      elements.summaryNearestEmpty.hidden = true;
      elements.summaryNearestList.hidden = false;

      if (summary.urgentCount > 0) {
        elements.summaryUrgentCount.textContent = summary.urgentCount + ' mendesak';
        elements.summaryUrgentCount.hidden = false;
        elements.summaryUrgentDot.hidden = false;
      } else {
        elements.summaryUrgentCount.hidden = true;
        elements.summaryUrgentDot.hidden = true;
      }

      var fragment = document.createDocumentFragment();
      for (var i = 0; i < summary.deadlineHighlights.length; i += 1) {
        var entry = summary.deadlineHighlights[i];
        var itemEl = createElement(
          'li',
          'summary-deadline-item' + (entry.statusInfo.isUrgent ? ' is-urgent' : '')
        );
        itemEl.appendChild(createElement('span', 'summary-deadline-title', entry.task.title));
        itemEl.appendChild(createElement('span', 'summary-deadline-badge', entry.statusInfo.text));
        fragment.appendChild(itemEl);
      }
      elements.summaryNearestList.appendChild(fragment);
    }

    // 2. Tugas Selesai (chart progres seperti bagian level)
    elements.summaryDonePercent.textContent = summary.donePercent + '%';
    elements.summaryDoneRatio.textContent = summary.doneTasksCount + ' / ' + summary.totalTasksCount + ' tugas';
    elements.summaryDoneFill.style.width = summary.donePercent + '%';
    elements.summaryDoneBar.setAttribute('aria-valuenow', String(summary.donePercent));
    elements.summaryDoneMeta.textContent =
      summary.doneLast7DaysCount + ' tugas selesai dalam 7 hari terakhir.';

    // 3. Poin (7 hari terakhir + estimasi XP menuju level berikutnya)
    elements.summaryXpWeek.textContent = '+' + summary.xpLast7Days + ' XP';
    elements.summaryXpNextLevel.textContent =
      'Butuh ' + levelInfo.xpNeededToNext + ' XP lagi untuk naik ke Level ' + (levelInfo.level + 1) + '.';
  }

  function buildChecklistSection(task, isDone) {
    var checklist = Array.isArray(task.checklist) ? task.checklist : [];
    if (checklist.length === 0) {
      return null;
    }

    var doneCount = 0;
    for (var i = 0; i < checklist.length; i += 1) {
      if (checklist[i].done) {
        doneCount += 1;
      }
    }

    var box = createElement('div', 'task-checklist');
    var header = createElement('div', 'task-checklist-header');
    header.appendChild(createElement('span', '', 'Checklist'));
    header.appendChild(createElement('span', '', doneCount + '/' + checklist.length + ' selesai'));
    box.appendChild(header);

    var list = createElement('ul', 'task-checklist-items');
    for (var j = 0; j < checklist.length; j += 1) {
      var item = checklist[j];
      var li = createElement('li');
      var label = createElement(
        'label',
        'task-checklist-label' + (item.done ? ' is-checked' : '')
      );

      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'task-checklist-checkbox';
      checkbox.checked = Boolean(item.done);
      checkbox.disabled = isDone;
      if (!isDone) {
        checkbox.dataset.action = 'toggle-checklist';
        checkbox.dataset.taskId = task.id;
        checkbox.dataset.itemId = item.id;
      }

      var textSpan = createElement('span', '', item.text);
      label.appendChild(checkbox);
      label.appendChild(textSpan);
      li.appendChild(label);
      list.appendChild(li);
    }

    box.appendChild(list);
    return box;
  }

  function buildTaskCard(task, todayStr) {
    var utils = TaskQuest.utils;
    var gamification = TaskQuest.gamification;
    var isDone = task.status === 'done';
    var deadlineStatus = utils.getDeadlineStatus(task.deadline, todayStr);

    var cardClasses = ['task-card'];
    if (isDone) {
      cardClasses.push('is-done');
    } else if (deadlineStatus.isUrgent) {
      cardClasses.push('is-urgent');
    }

    var card = createElement('article', cardClasses.join(' '));
    card.dataset.taskId = task.id;

    var topRow = createElement('div', 'task-card-top');
    topRow.appendChild(createElement('h4', 'task-title', task.title));
    card.appendChild(topRow);

    var badges = createElement('div', 'task-badges');
    badges.appendChild(createElement(
      'span',
      'badge badge-priority-' + task.priority,
      gamification.getPriorityLabel(task.priority)
    ));

    if (!isDone && deadlineStatus.isUrgent) {
      badges.appendChild(createElement('span', 'badge badge-urgent', 'Mendesak'));
    }

    if (isDone && task.xpGiven) {
      badges.appendChild(createElement('span', 'badge badge-xp', '+' + task.xpEarned + ' XP'));
    }
    card.appendChild(badges);

    var deadlineClass = !isDone && deadlineStatus.isOverdue ? 'task-deadline is-overdue' : 'task-deadline';
    var deadlineText = 'Deadline: ' + utils.formatDeadlineDisplay(task.deadline);
    if (!isDone) {
      deadlineText += ' (' + deadlineStatus.text + ')';
    }
    card.appendChild(createElement('p', deadlineClass, deadlineText));

    var checklistEl = buildChecklistSection(task, isDone);
    if (checklistEl) {
      card.appendChild(checklistEl);
    }

    // Ketika tugas sudah selesai, tidak ada tombol Kerjakan lagi, Ubah, atau Hapus.
    if (!isDone) {
      var actions = createElement('div', 'task-actions');
      var mainActions = createElement('div', 'task-actions-main');
      var secondaryActions = createElement('div', 'task-actions-secondary');

      if (task.status === 'todo') {
        mainActions.appendChild(createActionButton('Mulai kerjakan', 'btn btn-primary btn-sm', 'start', task.id));
      } else if (task.status === 'doing') {
        mainActions.appendChild(createActionButton('Tandai selesai', 'btn btn-success btn-sm', 'complete', task.id));
        secondaryActions.appendChild(createActionButton('Ke To Do', 'btn btn-ghost btn-sm', 'move-todo', task.id));
      }

      secondaryActions.appendChild(createActionButton('Ubah', 'btn btn-ghost btn-sm', 'edit', task.id));
      secondaryActions.appendChild(createActionButton('Hapus', 'btn btn-ghost btn-sm btn-ghost-danger', 'delete', task.id));

      actions.appendChild(mainActions);
      actions.appendChild(secondaryActions);
      card.appendChild(actions);
    }

    return card;
  }

  function renderColumn(listEl, countEl, tasks, emptyText, todayStr) {
    countEl.textContent = String(tasks.length);
    listEl.replaceChildren();

    if (tasks.length === 0) {
      listEl.appendChild(createElement('p', 'column-empty', emptyText));
      return;
    }

    var fragment = document.createDocumentFragment();
    for (var i = 0; i < tasks.length; i += 1) {
      fragment.appendChild(buildTaskCard(tasks[i], todayStr));
    }
    listEl.appendChild(fragment);
  }

  function renderBoard() {
    var grouped = TaskQuest.tasks.getTasksGroupedByStatus();
    var todayStr = TaskQuest.utils.getTodayDateString();
    var totalTasks = grouped.todo.length + grouped.doing.length + grouped.done.length;

    elements.emptyOnboarding.hidden = totalTasks > 0;
    renderColumn(elements.listTodo, elements.countTodo, grouped.todo, COLUMN_EMPTY_TEXT.todo, todayStr);
    renderColumn(elements.listDoing, elements.countDoing, grouped.doing, COLUMN_EMPTY_TEXT.doing, todayStr);
    renderColumn(elements.listDone, elements.countDone, grouped.done, COLUMN_EMPTY_TEXT.done, todayStr);
  }

  function renderAll() {
    renderHeader();
    renderDashboard();
    renderBoard();
  }

  function showToast(options) {
    var toast = createElement('div', 'toast' + (options.variant ? ' toast-' + options.variant : ''));
    toast.setAttribute('role', 'status');

    var content = createElement('div');
    content.appendChild(createElement('p', 'toast-title', options.title || 'Info'));
    if (options.body) {
      content.appendChild(createElement('p', 'toast-body', options.body));
    }

    var closeBtn = createElement('button', 'btn-icon', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Tutup notifikasi');
    closeBtn.style.color = '#FFFFFF';

    function removeToast() {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }

    closeBtn.addEventListener('click', removeToast);
    toast.appendChild(content);
    toast.appendChild(closeBtn);
    elements.toastContainer.appendChild(toast);

    global.setTimeout(removeToast, options.duration || 4500);
  }

  function init() {
    cacheElements();
  }

  TaskQuest.ui = {
    init: init,
    renderAll: renderAll,
    showToast: showToast
  };
})(window);
