document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('todo-form');
    const list = document.getElementById('todo-list');
    const search = document.getElementById('search');
    const filterStatus = document.getElementById('filter-status');
    const filterPriority = document.getElementById('filter-priority');
    const clearCompleted = document.getElementById('clear-completed');
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let editingId = null;

    

    // Render todos
    function renderTodos() {
        list.innerHTML = '';
        const filtered = todos.filter(todo => {
            const matchesSearch = todo.title.toLowerCase().includes(search.value.toLowerCase()) ||
                                  todo.description.toLowerCase().includes(search.value.toLowerCase());
            const matchesStatus = filterStatus.value === 'all' || 
                                  (filterStatus.value === 'completed' ? todo.completed : !todo.completed);
            const matchesPriority = filterPriority.value === 'all' || todo.priority === filterPriority.value;
            return matchesSearch && matchesStatus && matchesPriority;
        });

        filtered.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', todo.id);
            li.innerHTML = `
                <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                <div class="todo-details">
                    <h3>${todo.title}</h3>
                    <p>${todo.description || 'No description'}</p>
                    <div class="todo-meta">
                        <span class="priority-${todo.priority}">Priority: ${todo.priority}</span>
                        <span>Category: ${todo.category || 'None'}</span>
                        <span>Due: ${todo.dueDate || 'No date'}</span>
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="edit-btn">✏️</button>
                    <button class="delete-btn">🗑️</button>
                </div>
            `;
            list.appendChild(li);
            gsap.from(li, { opacity: 0, y: 20, duration: 0.5 });
        });

        // Make draggable
        Draggable.create('.todo-item', {
            type: 'y',
            bounds: list,
            onDragEnd: function() {
                const items = Array.from(list.children);
                const newOrder = items.map(item => todos.find(t => t.id == item.dataset.id));
                todos = newOrder;
                saveTodos();
            }
        });
    }

    // Add/Edit todo
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const dueDate = document.getElementById('due-date').value;
        const priority = document.getElementById('priority').value;
        const category = document.getElementById('category').value;

        if (editingId) {
            const todo = todos.find(t => t.id === editingId);
            Object.assign(todo, { title, description, dueDate, priority, category });
            editingId = null;
        } else {
            todos.push({
                id: Date.now(),
                title,
                description,
                dueDate,
                priority,
                category,
                completed: false
            });
        }
        saveTodos();
        renderTodos();
        form.reset();
    });

    // Handle list events
    list.addEventListener('click', (e) => {
        const li = e.target.closest('.todo-item');
        const id = +li.dataset.id;
        const todo = todos.find(t => t.id === id);

        if (e.target.type === 'checkbox') {
            todo.completed = e.target.checked;
            saveTodos();
            renderTodos();
        } else if (e.target.classList.contains('edit-btn')) {
            editingId = id;
            document.getElementById('title').value = todo.title;
            document.getElementById('description').value = todo.description;
            document.getElementById('due-date').value = todo.dueDate;
            document.getElementById('priority').value = todo.priority;
            document.getElementById('category').value = todo.category;
        } else if (e.target.classList.contains('delete-btn')) {
            gsap.to(li, { opacity: 0, x: -100, duration: 0.5, onComplete: () => {
                todos = todos.filter(t => t.id !== id);
                saveTodos();
                renderTodos();
            }});
        }
    });

    // Filters
    search.addEventListener('input', renderTodos);
    filterStatus.addEventListener('change', renderTodos);
    filterPriority.addEventListener('change', renderTodos);

    // Clear completed
    clearCompleted.addEventListener('click', () => {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !editingId) form.dispatchEvent(new Event('submit'));
        if (e.key === 'Escape') form.reset(), editingId = null;
    });

    // Save to localStorage
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    renderTodos();
});