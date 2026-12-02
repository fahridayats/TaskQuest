(function (global) {
  'use strict';

  var TaskQuest = (global.TaskQuest = global.TaskQuest || {});

  function handleTaskSaved(payload) {
    var tasksApi = TaskQuest.tasks;
    var ui = TaskQuest.ui;

    try {
      if (payload.id) {
        tasksApi.updateTask(payload.id, payload);
        ui.renderAll();
        ui.showToast({
          title: 'Tugas diperbarui',
          body: payload.title
        });
      } else {
        tasksApi.addTask(payload);
        ui.renderAll();
        ui.showToast({
          title: 'Tugas ditambahkan ke To Do',
          body: payload.title
        });
      }
    } catch (err) {
      ui.showToast({
        title: 'Gagal menyimpan tugas',
        body: err.message || 'Periksa kembali data yang dimasukkan.',
        variant: 'error'
      });
    }
  }

  function handleCompleteAction(task) {
    var remainingChecklist = TaskQuest.tasks.getIncompleteChecklistCount(task);
    if (remainingChecklist > 0) {
      TaskQuest.ui.showToast({
        title: 'Checklist belum lengkap',
        body: 'Selesaikan ' + remainingChecklist + ' item checklist terlebih dahulu sebelum konfirmasi selesai.',
        variant: 'error',
        duration: 5000
      });
      return;
    }

    TaskQuest.dialogs.openConfirmDialog({
      title: 'Tugas sudah selesai?',
      message: 'Tandai "' + task.title + '" sebagai selesai?',
      submessage: 'Sistem akan menghitung dan memberikan XP otomatis setelah konfirmasi.',
      cancelLabel: 'Belum',
      confirmLabel: 'Sudah selesai',
      confirmClass: 'btn-success',
      onConfirm: function () {
        var result = TaskQuest.tasks.completeTask(task.id);
        if (!result) {
          return;
        }
        TaskQuest.ui.renderAll();
        TaskQuest.dialogs.openRewardDialog(result);
      }
    });
  }

  function handleDeleteAction(task) {
    TaskQuest.dialogs.openConfirmDialog({
      title: 'Hapus tugas?',
      message: 'Hapus "' + task.title + '" dari daftar?',
      submessage: 'Tindakan ini tidak dapat dibatalkan.',
      cancelLabel: 'Batal',
      confirmLabel: 'Ya, hapus',
      confirmClass: 'btn-danger',
      onConfirm: function () {
        TaskQuest.tasks.deleteTask(task.id);
        TaskQuest.ui.renderAll();
        TaskQuest.ui.showToast({
          title: 'Tugas dihapus',
          body: task.title
        });
      }
    });
  }

  function handleBoardClick(event) {
    var button = event.target.closest('button[data-action]');
    if (!button) {
      return;
    }

    var action = button.dataset.action;
    var taskId = button.dataset.taskId;
    var task = TaskQuest.tasks.getTaskById(taskId);
    if (!task) {
      return;
    }

    if (action === 'start') {
      TaskQuest.tasks.moveTaskStatus(taskId, 'doing');
      TaskQuest.ui.renderAll();
      TaskQuest.ui.showToast({
        title: 'Mulai mengerjakan',
        body: '"' + task.title + '" dipindahkan ke Doing.'
      });
    } else if (action === 'move-todo') {
      TaskQuest.tasks.moveTaskStatus(taskId, 'todo');
      TaskQuest.ui.renderAll();
    } else if (action === 'edit') {
      TaskQuest.dialogs.openEditTaskDialog(task);
    } else if (action === 'complete') {
      handleCompleteAction(task);
    } else if (action === 'delete') {
      handleDeleteAction(task);
    }
  }

  function handleBoardChange(event) {
    var checkbox = event.target.closest('input[data-action="toggle-checklist"]');
    if (!checkbox) {
      return;
    }
    var taskId = checkbox.dataset.taskId;
    var itemId = checkbox.dataset.itemId;
    if (TaskQuest.tasks.toggleChecklistItem(taskId, itemId)) {
      TaskQuest.ui.renderAll();
    }
  }

  function bindGlobalEvents() {
    document.getElementById('btn-add-task').addEventListener('click', function () {
      TaskQuest.dialogs.openAddTaskDialog();
    });

    document.getElementById('btn-empty-add').addEventListener('click', function () {
      TaskQuest.dialogs.openAddTaskDialog();
    });

    var boardGrid = document.querySelector('.board-grid');
    boardGrid.addEventListener('click', handleBoardClick);
    boardGrid.addEventListener('change', handleBoardChange);
  }

  function bootstrap() {
    TaskQuest.state.loadState();
    TaskQuest.ui.init();
    TaskQuest.dialogs.init({
      onTaskSaved: handleTaskSaved
    });
    bindGlobalEvents();
    TaskQuest.ui.renderAll();
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
