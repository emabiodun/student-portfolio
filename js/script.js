/* =========================================================
   COS 106 Term Project — script.js
   Handles: mobile nav toggle, scroll-reveal animation,
   Academic Planner (add/complete/delete tasks), and
   Contact form validation.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* =========================================================
     ACADEMIC PLANNER
     Data structure: an array of task objects, persisted to
     localStorage so tasks survive a page refresh.
     ========================================================= */
  var taskForm = document.getElementById('task-form');
  var taskInput = document.getElementById('task-input');
  var taskList = document.getElementById('task-list');
  var taskEmpty = document.getElementById('task-empty');
  var statTotal = document.getElementById('stat-total');
  var statDone = document.getElementById('stat-done');
  var statPending = document.getElementById('stat-pending');

  if (taskForm && taskList) {
    var STORAGE_KEY = 'cos106-academic-tasks';

    // Load tasks array from localStorage, or start empty.
    function loadTasks() {
      var raw = localStorage.getItem(STORAGE_KEY);
      try {
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    }

    function saveTasks(tasks) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    var tasks = loadTasks();

    function renderTasks() {
      taskList.innerHTML = '';

      if (tasks.length === 0) {
        taskEmpty.style.display = 'block';
      } else {
        taskEmpty.style.display = 'none';
      }

      // Arrays and functions requirement: use forEach + map/filter below.
      tasks.forEach(function (task) {
        var li = document.createElement('li');
        li.className = 'task-item' + (task.done ? ' done' : '');
        li.setAttribute('data-id', task.id);

        var span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;

        var completeBtn = document.createElement('button');
        completeBtn.type = 'button';
        completeBtn.className = 'complete-btn';
        completeBtn.textContent = task.done ? '[ Undo ]' : '[ Done ]';
        completeBtn.addEventListener('click', function () {
          toggleTask(task.id);
        });

        var deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '[ Delete ]';
        deleteBtn.addEventListener('click', function () {
          deleteTask(task.id);
        });

        li.appendChild(span);
        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
      });

      updateStats();
    }

    function updateStats() {
      if (!statTotal) return;
      var doneCount = tasks.filter(function (t) { return t.done; }).length;
      statTotal.textContent = tasks.length;
      statDone.textContent = doneCount;
      statPending.textContent = tasks.length - doneCount;
    }

    function addTask(text) {
      tasks.push({ id: Date.now(), text: text, done: false });
      saveTasks(tasks);
      renderTasks();
    }

    function toggleTask(id) {
      tasks = tasks.map(function (t) {
        if (t.id === id) { t.done = !t.done; }
        return t;
      });
      saveTasks(tasks);
      renderTasks();
    }

    function deleteTask(id) {
      tasks = tasks.filter(function (t) { return t.id !== id; });
      saveTasks(tasks);
      renderTasks();
    }

    taskForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = taskInput.value.trim();
      if (value === '') {
        taskInput.focus();
        return;
      }
      addTask(value);
      taskInput.value = '';
      taskInput.focus();
    });

    renderTasks();
  }

  /* =========================================================
     CONTACT FORM VALIDATION
     Checks: no empty fields, valid email format,
     phone number contains digits only.
     ========================================================= */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    var statusBox = document.getElementById('form-status');

    var fields = {
      name: { input: document.getElementById('name'), error: document.getElementById('name-error') },
      email: { input: document.getElementById('email'), error: document.getElementById('email-error') },
      phone: { input: document.getElementById('phone'), error: document.getElementById('phone-error') },
      message: { input: document.getElementById('message'), error: document.getElementById('message-error') }
    };

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var digitsOnlyPattern = /^[0-9]+$/;

    function setError(field, msg) {
      field.error.textContent = msg;
    }

    function validateField(key) {
      var field = fields[key];
      var value = field.input.value.trim();

      if (value === '') {
        setError(field, 'This field cannot be empty.');
        return false;
      }

      if (key === 'email' && !emailPattern.test(value)) {
        setError(field, 'Enter a valid email address, e.g. name@example.com.');
        return false;
      }

      if (key === 'phone' && !digitsOnlyPattern.test(value)) {
        setError(field, 'Phone number should contain digits only.');
        return false;
      }

      setError(field, '');
      return true;
    }

    // Live validation as the user leaves each field.
    Object.keys(fields).forEach(function (key) {
      fields[key].input.addEventListener('blur', function () {
        validateField(key);
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var results = Object.keys(fields).map(function (key) {
        return validateField(key);
      });
      var allValid = results.every(function (r) { return r === true; });

      if (allValid) {
        statusBox.textContent = 'Thanks — your message has been received. I\'ll get back to you soon.';
        statusBox.className = 'form-status show success';
        contactForm.reset();
      } else {
        statusBox.textContent = 'Please fix the highlighted fields and try again.';
        statusBox.className = 'form-status show error';
      }
    });
  }

});
