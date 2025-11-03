
        // Simple todo app persisted to localStorage
        const LS_KEY = 'todos_v1';
        const input = document.getElementById('todoInput');
        const addBtn = document.getElementById('addBtn');
        const listEl = document.getElementById('todoList');
        const countEl = document.getElementById('count');
        const emptyEl = document.getElementById('empty');
        const clearAllBtn = document.getElementById('clearAll');
        const clearCompletedBtn = document.getElementById('clearCompleted');
        const filterButtons = document.querySelectorAll('.filter-btn');

        let todos = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
        let filter = 'all'; // all | active | completed

        function save() {
            localStorage.setItem(LS_KEY, JSON.stringify(todos));
        }

        function addTodo(text) {
            const trimmed = (text || '').trim();
            if (!trimmed) return;
            const todo = { id: Date.now(), text: trimmed, completed: false };
            todos.unshift(todo);
            save();
            render();
        }

        function updateTodo(id, updates) {
            const i = todos.findIndex(t => t.id === id);
            if (i === -1) return;
            todos[i] = { ...todos[i], ...updates };
            save();
            render();
        }

        function removeTodo(id) {
            todos = todos.filter(t => t.id !== id);
            save();
            render();
        }

        function clearCompleted() {
            todos = todos.filter(t => !t.completed);
            save();
            render();
        }

        function clearAll() {
            if (!confirm('Clear all tasks?')) return;
            todos = [];
            save();
            render();
        }

        function setFilter(f) {
            filter = f;
            filterButtons.forEach(b => b.classList.toggle('active', b.dataset.filter === f));
            render();
        }

        function render() {
            listEl.innerHTML = '';
            const visible = todos.filter(t => {
                if (filter === 'active') return !t.completed;
                if (filter === 'completed') return t.completed;
                return true;
            });

            if (visible.length === 0) {
                emptyEl.hidden = todos.length > 0; // if there are todos but none match filter, show empty message too
                if (todos.length === 0) emptyEl.textContent = 'No tasks yet. Add something to get started.';
                else emptyEl.textContent = 'No tasks match the filter.';
            } else {
                emptyEl.hidden = true;
            }

            for (const t of visible) {
                const li = document.createElement('li');
                li.className = 'todo' + (t.completed ? ' completed' : '');
                li.dataset.id = t.id;

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.checked = t.completed;
                checkbox.setAttribute('aria-label', 'Toggle complete');
                checkbox.addEventListener('change', () => updateTodo(t.id, { completed: checkbox.checked }));

                const label = document.createElement('div');
                label.className = 'label';
                label.textContent = t.text;
                label.title = 'Double-click to edit';
                label.tabIndex = 0;

                // Double click to edit; Enter in edit mode saves; Esc cancels
                label.addEventListener('dblclick', () => startEdit(t.id, label));
                label.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') startEdit(t.id, label);
                });

                const actions = document.createElement('div');
                actions.className = 'actions';

                const editBtn = document.createElement('button');
                editBtn.className = 'small';
                editBtn.title = 'Edit';
                editBtn.textContent = 'Edit';
                editBtn.addEventListener('click', () => startEdit(t.id, label));

                const delBtn = document.createElement('button');
                delBtn.className = 'small';
                delBtn.title = 'Delete';
                delBtn.textContent = 'Delete';
                delBtn.addEventListener('click', () => {
                    if (confirm('Delete this task?')) removeTodo(t.id);
                });

                actions.append(editBtn, delBtn);
                li.append(checkbox, label, actions);
                listEl.appendChild(li);
            }

            const remaining = todos.filter(t => !t.completed).length;
            countEl.textContent = `${remaining} item${remaining !== 1 ? 's' : ''} left`;
        }

        function startEdit(id, labelEl) {
            const origText = labelEl.textContent;
            const input = document.createElement('input');
            input.type = 'text';
            input.value = origText;
            input.className = 'new-todo';
            input.style.padding = '6px 8px';
            input.style.fontSize = '14px';
            labelEl.replaceWith(input);
            input.focus();
            input.select();

            function finish(saveText) {
                const parent = input.parentElement;
                const newLabel = document.createElement('div');
                newLabel.className = 'label';
                newLabel.textContent = saveText;
                newLabel.title = 'Double-click to edit';
                newLabel.tabIndex = 0;
                newLabel.addEventListener('dblclick', () => startEdit(id, newLabel));
                newLabel.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') startEdit(id, newLabel);
                });
                input.replaceWith(newLabel);
            }

            function cancel() {
                finish(origText);
            }

            function commit() {
                const val = input.value.trim();
                if (val) updateTodo(id, { text: val });
                finish(val || origText);
            }

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { commit(); }
                else if (e.key === 'Escape') { cancel(); }
            });
            input.addEventListener('blur', () => { commit(); }, { once: true });
        }

        // Event listeners
        addBtn.addEventListener('click', () => {
            addTodo(input.value);
            input.value = '';
            input.focus();
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                addTodo(input.value);
                input.value = '';
            }
        });

        clearAllBtn.addEventListener('click', clearAll);
        clearCompletedBtn.addEventListener('click', clearCompleted);

        filterButtons.forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter)));

        // Initialize
        render();