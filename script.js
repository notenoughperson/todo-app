const input = document.getElementById('taskInput');
    const addBtn = document.getElementById('addBtn');
    const list = document.getElementById('taskList');
    const counter = document.getElementById('counter');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const error = document.getElementById('emptyInput');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    function save() {
      localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function getFilteredTasks() {
      if (currentFilter === 'active') return tasks.filter(t => !t.done);
      if (currentFilter === 'done') return tasks.filter(t => t.done);
      return tasks;
    }

    function updateCounter() {
      const active = tasks.filter(t => !t.done).length;
      const word = pluralize(active, 'задача', 'задачи', 'задач');
      counter.textContent = `Осталось ${active} ${word}`;
    }

    function pluralize(n, one, two, five) {
      let abs = Math.abs(n) % 100;
      if (abs >= 11 && abs <= 19) return five;
      abs = abs % 10;
      if (abs === 1) return one;
      if (abs >= 2 && abs <= 4) return two;
      return five;
    }

    function render() {
      list.innerHTML = '';
      updateCounter();

      const filtered = getFilteredTasks();

      if (filtered.length === 0) {
        const emptyText = {
          all: 'Задач пока нет ✨',
          active: 'Нет активных задач 🎉',
          done: 'Пока нет выполненных задач'
        };
        list.innerHTML = `<li class="empty">${emptyText[currentFilter]}</li>`;
        return;
      }

      filtered.forEach((task) => {
        // Важно: ищем оригинальный индекс в массиве tasks, а не в отфильтрованном
        const realIndex = tasks.indexOf(task);

        const li = document.createElement('li');
        if (task.done) li.classList.add('done');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.done;
        checkbox.addEventListener('change', () => {
          tasks[realIndex].done = checkbox.checked;
          save();
          render();
        });

        const span = document.createElement('span');
        span.textContent = task.text;

        const delBtn = document.createElement('button');
        delBtn.className = 'delete-btn';
        delBtn.textContent = '✕';
        delBtn.title = 'Удалить';
        delBtn.addEventListener('click', () => {
          tasks.splice(realIndex, 1);
          save();
          render();
        });

        li.append(checkbox, span, delBtn);
        list.append(li);
      });
    }

    function addTask() {
      const text = input.value.trim();
      if (!text) {
        error.classList.remove("hideError");
        setTimeout(() => {
            error.classList.add('hideError');
        }, 10000);
        return;}
      if(!error.classList.contains('hideError')){
        error.classList.add('hideError');
      }
      tasks.push({ text, done: false });
      input.value = '';
      save();
      render();
    }

    // Обработчики фильтров
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        render();
      });
    });

    addBtn.addEventListener('click', addTask);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTask();
    });

    render();