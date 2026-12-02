(function (global) {
  'use strict';

  var TaskQuest = (global.TaskQuest = global.TaskQuest || {});

  var elements = {};
  var onTaskSavedCallback = null;
  var activeConfirmCallback = null;
  var lastFocusedElement = null;
  var draftChecklist = [];

  function cacheElements() {
    elements.taskDialog = document.getElementById('task-dialog');
    elements.taskDialogTitle = document.getElementById('task-dialog-title');
    elements.taskForm = document.getElementById('task-form');
    elements.taskIdInput = document.getElementById('task-id-input');
    elements.taskTitleInput = document.getElementById('task-title-input');
    elements.taskTitleError = document.getElementById('task-title-error');
    elements.taskDeadlineInput = document.getElementById('task-deadline-input');
    elements.taskDeadlineError = document.getElementById('task-deadline-error');
    elements.taskPriorityInput = document.getElementById('task-priority-input');
    elements.checklistItemInput = document.getElementById('checklist-item-input');
    elements.btnAddChecklistItem = document.getElementById('btn-add-checklist-item');
    elements.formChecklistList = document.getElementById('form-checklist-list');
    elements.btnCloseTaskDialog = document.getElementById('btn-close-task-dialog');
    elements.btnCancelTask = document.getElementById('btn-cancel-task');

    elements.confirmDialog = document.getElementById('confirm-dialog');
    elements.confirmTitle = document.getElementById('confirm-dialog-title');
    elements.confirmMessage = document.getElementById('confirm-dialog-message');
    elements.confirmSubmessage = document.getElementById('confirm-dialog-submessage');
    elements.btnCloseConfirmDialog = document.getElementById('btn-close-confirm-dialog');
    elements.btnConfirmCancel = document.getElementById('btn-confirm-cancel');
    elements.btnConfirmAccept = document.getElementById('btn-confirm-accept');

    elements.rewardDialog = document.getElementById('reward-dialog');
    elements.rewardBadge = document.getElementById('reward-dialog-badge');
    elements.rewardTitle = document.getElementById('reward-dialog-title');
    elements.rewardXp = document.getElementById('reward-dialog-xp');
    elements.rewardAffirmation = document.getElementById('reward-dialog-affirmation');
    elements.rewardMeta = document.getElementById('reward-dialog-meta');
    elements.btnCloseRewardDialog = document.getElementById('btn-close-reward-dialog');
    elements.btnRewardOk = document.getElementById('btn-reward-ok');
  }

  function showDialogElement(dialogEl) {
    lastFocusedElement = document.activeElement;
    if (typeof dialogEl.showModal === 'function') {
      dialogEl.showModal();
    } else {
      dialogEl.setAttribute('open', '');
    }
  }

  function closeDialogElement(dialogEl) {
    if (typeof dialogEl.close === 'function' && dialogEl.open) {
      dialogEl.close();
    } else {
      dialogEl.removeAttribute('open');
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  function clearFormErrors() {
    elements.taskTitleInput.classList.remove('is-invalid');
    elements.taskDeadlineInput.classList.remove('is-invalid');
    elements.taskTitleError.hidden = true;
    elements.taskTitleError.textContent = '';
    elements.taskDeadlineError.hidden = true;
    elements.taskDeadlineError.textContent = '';
  }

  function renderDraftChecklist() {
    elements.formChecklistList.replaceChildren();
    var fragment = document.createDocumentFragment();

    for (var i = 0; i < draftChecklist.length; i += 1) {
      var item = draftChecklist[i];
      var li = document.createElement('li');
      li.className = 'form-checklist-item';

      var textSpan = document.createElement('span');
      textSpan.className = 'form-checklist-text';
      textSpan.textContent = item.text;

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn-icon';
      removeBtn.setAttribute('aria-label', 'Hapus item checklist ' + item.text);
      removeBtn.dataset.removeChecklistId = item.id;
      removeBtn.textContent = '×';

      li.appendChild(textSpan);
      li.appendChild(removeBtn);
      fragment.appendChild(li);
    }

    elements.formChecklistList.appendChild(fragment);
  }

  function addDraftChecklistItem() {
    var text = elements.checklistItemInput.value.trim();
    if (!text) {
      elements.checklistItemInput.focus();
      return;
    }
    draftChecklist.push({
      id: TaskQuest.utils.generateId(),
      text: text.slice(0, 100),
      done: false
    });
    elements.checklistItemInput.value = '';
    renderDraftChecklist();
    elements.checklistItemInput.focus();
  }

  function openAddTaskDialog() {
    clearFormErrors();
    draftChecklist = [];

    elements.taskDialogTitle.textContent = 'Tambah tugas';
    elements.taskIdInput.value = '';
    elements.taskTitleInput.value = '';
    elements.taskDeadlineInput.value = TaskQuest.utils.addDaysToDateString(
      TaskQuest.utils.getTodayDateString(),
      2
    );
    elements.taskPriorityInput.value = 'medium';
    elements.checklistItemInput.value = '';
    renderDraftChecklist();

    showDialogElement(elements.taskDialog);
    elements.taskTitleInput.focus();
  }

  function openEditTaskDialog(task) {
    if (!task) {
      return;
    }
    clearFormErrors();
    draftChecklist = (task.checklist || []).map(function (item) {
      return {
        id: item.id,
        text: item.text,
        done: Boolean(item.done)
      };
    });

    elements.taskDialogTitle.textContent = 'Ubah tugas';
    elements.taskIdInput.value = task.id;
    elements.taskTitleInput.value = task.title;
    elements.taskDeadlineInput.value = task.deadline;
    elements.taskPriorityInput.value = task.priority;
    elements.checklistItemInput.value = '';
    renderDraftChecklist();

    showDialogElement(elements.taskDialog);
    elements.taskTitleInput.focus();
  }

  function validateTaskForm() {
    clearFormErrors();
    var title = elements.taskTitleInput.value.trim();
    var deadline = elements.taskDeadlineInput.value.trim();
    var firstInvalid = null;

    if (!title) {
      elements.taskTitleInput.classList.add('is-invalid');
      elements.taskTitleError.textContent = 'Nama tugas tidak boleh kosong.';
      elements.taskTitleError.hidden = false;
      firstInvalid = elements.taskTitleInput;
    }

    if (!TaskQuest.utils.isValidDateString(deadline)) {
      elements.taskDeadlineInput.classList.add('is-invalid');
      elements.taskDeadlineError.textContent = 'Tanggal deadline wajib diisi dengan format yang benar.';
      elements.taskDeadlineError.hidden = false;
      if (!firstInvalid) {
        firstInvalid = elements.taskDeadlineInput;
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function handleTaskFormSubmit(event) {
    event.preventDefault();
    if (!validateTaskForm()) {
      return;
    }

    // Jika user mengetik item checklist terakhir tanpa sempat klik "+ Tambah", ikutkan otomatis
    var pendingChecklistText = elements.checklistItemInput.value.trim();
    if (pendingChecklistText) {
      draftChecklist.push({
        id: TaskQuest.utils.generateId(),
        text: pendingChecklistText.slice(0, 100),
        done: false
      });
      elements.checklistItemInput.value = '';
    }

    var payload = {
      id: elements.taskIdInput.value.trim(),
      title: elements.taskTitleInput.value.trim(),
      deadline: elements.taskDeadlineInput.value.trim(),
      priority: elements.taskPriorityInput.value,
      checklist: draftChecklist.slice()
    };

    closeDialogElement(elements.taskDialog);
    if (typeof onTaskSavedCallback === 'function') {
      onTaskSavedCallback(payload);
    }
  }

  function openConfirmDialog(options) {
    elements.confirmTitle.textContent = options.title || 'Konfirmasi';
    elements.confirmMessage.textContent = options.message || '';

    if (options.submessage) {
      elements.confirmSubmessage.textContent = options.submessage;
      elements.confirmSubmessage.hidden = false;
    } else {
      elements.confirmSubmessage.textContent = '';
      elements.confirmSubmessage.hidden = true;
    }

    elements.btnConfirmCancel.textContent = options.cancelLabel || 'Batal';
    elements.btnConfirmAccept.textContent = options.confirmLabel || 'Ya, lanjutkan';
    elements.btnConfirmAccept.className = 'btn ' + (options.confirmClass || 'btn-primary');
    activeConfirmCallback = typeof options.onConfirm === 'function' ? options.onConfirm : null;

    showDialogElement(elements.confirmDialog);
    elements.btnConfirmAccept.focus();
  }

  function closeConfirmDialog() {
    activeConfirmCallback = null;
    closeDialogElement(elements.confirmDialog);
  }

  function openRewardDialog(result) {
    if (!result) {
      return;
    }
    elements.rewardBadge.textContent = result.leveledUp ? 'Level Up!' : 'Tugas Selesai';
    elements.rewardTitle.textContent = result.leveledUp
      ? 'Selamat, Level ' + result.newLevel + '!'
      : 'Kerja Bagus!';
    elements.rewardXp.textContent = '+' + result.xpAwarded + ' XP';
    elements.rewardAffirmation.textContent = '"' + result.affirmation + '"';
    elements.rewardMeta.textContent =
      'Level ' + result.newLevel +
      ' · Streak ' + result.streak + ' hari' +
      ' · Kurang ' + result.xpNeededToNext + ' XP ke Level ' + (result.newLevel + 1);

    showDialogElement(elements.rewardDialog);
    elements.btnRewardOk.focus();
  }

  function closeRewardDialog() {
    closeDialogElement(elements.rewardDialog);
  }

  function bindBackdropClose(dialogEl, onClose) {
    dialogEl.addEventListener('click', function (event) {
      if (event.target === dialogEl) {
        onClose();
      }
    });
    dialogEl.addEventListener('cancel', function (event) {
      event.preventDefault();
      onClose();
    });
  }

  function init(options) {
    cacheElements();
    onTaskSavedCallback = options && options.onTaskSaved ? options.onTaskSaved : null;

    elements.btnAddChecklistItem.addEventListener('click', addDraftChecklistItem);
    elements.checklistItemInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault();
        addDraftChecklistItem();
      }
    });
    elements.formChecklistList.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-remove-checklist-id]');
      if (!btn) {
        return;
      }
      var targetId = btn.dataset.removeChecklistId;
      draftChecklist = draftChecklist.filter(function (item) {
        return item.id !== targetId;
      });
      renderDraftChecklist();
    });

    elements.taskForm.addEventListener('submit', handleTaskFormSubmit);
    elements.btnCloseTaskDialog.addEventListener('click', function () {
      closeDialogElement(elements.taskDialog);
    });
    elements.btnCancelTask.addEventListener('click', function () {
      closeDialogElement(elements.taskDialog);
    });
    bindBackdropClose(elements.taskDialog, function () {
      closeDialogElement(elements.taskDialog);
    });

    elements.btnCloseConfirmDialog.addEventListener('click', closeConfirmDialog);
    elements.btnConfirmCancel.addEventListener('click', closeConfirmDialog);
    elements.btnConfirmAccept.addEventListener('click', function () {
      var callback = activeConfirmCallback;
      closeConfirmDialog();
      if (callback) {
        callback();
      }
    });
    bindBackdropClose(elements.confirmDialog, closeConfirmDialog);

    elements.btnCloseRewardDialog.addEventListener('click', closeRewardDialog);
    elements.btnRewardOk.addEventListener('click', closeRewardDialog);
    bindBackdropClose(elements.rewardDialog, closeRewardDialog);
  }

  TaskQuest.dialogs = {
    init: init,
    openAddTaskDialog: openAddTaskDialog,
    openEditTaskDialog: openEditTaskDialog,
    openConfirmDialog: openConfirmDialog,
    openRewardDialog: openRewardDialog
  };
})(window);
