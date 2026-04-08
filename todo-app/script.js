const todoInput = document.getElementById('todo-input');
const todoDate = document.getElementById('todo-date');
const todoCategory = document.getElementById('todo-category');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
let currentCategory = 'all'; // Neu: Kategorie-Filter
let editingId = null; //Speichert, welche Aufgabe gerade bearbeitet wird

function updateUI() {
    localStorage.setItem('todos', JSON.stringify(todos));
    render();
}

addBtn.addEventListener('click', () => {
    const text = todoInput.value.trim();
    const dateValue = todoDate.value;
    const catValue = todoCategory.value; // Kategorie abgreifen

    if (text) {
        todos.push({ 
            id: Date.now(), 
            text: text, 
            date: dateValue,
            category: catValue, // Kategorie speichern
            completed: false 
        });
        
        todoInput.value = '';
        todoDate.value = '';
        updateUI();
    }
});

function render() {
    todoList.innerHTML = '';

    const filteredTodos = todos.filter(t => {
        const matchesStatus = currentFilter === 'all' || 
                             (currentFilter === 'open' && !t.completed) || 
                             (currentFilter === 'done' && t.completed);
        const matchesCategory = currentCategory === 'all' || t.category === currentCategory;
        return matchesStatus && matchesCategory;
    });

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        if (todo.completed) li.classList.add('completed');

        // PRÜFEN: Ist das die Aufgabe, die gerade bearbeitet wird?
        if (editingId === todo.id) {
            li.classList.add('editing');
            
            // Input für Text
            const editInput = document.createElement('input');
            editInput.type = 'text';
            editInput.value = todo.text;
            
            // Input für Datum
            const editDate = document.createElement('input');
            editDate.type = 'date';
            editDate.value = todo.date;

            // Speichern Button
            const saveBtn = document.createElement('button');
            saveBtn.textContent = '✔';
            saveBtn.onclick = () => {
                if (editInput.value.trim() !== "") {
                    todo.text = editInput.value.trim();
                    todo.date = editDate.value;
                    editingId = null; // Bearbeitungsmodus beenden
                    updateUI();
                }
            };

            const container = document.createElement('div');
            container.style.flexGrow = "1";
            container.appendChild(editInput);
            container.appendChild(editDate);
            li.appendChild(container);
            li.appendChild(saveBtn);

        } else {
            // NORMALER MODUS (wie vorher)
            const span = document.createElement('span');
            span.style.flexGrow = "1";
            let catHtml = `<span class="category-badge">${todo.category}</span>`;
            let dateHtml = todo.date ? `<small style="display:block; color: #8C3E53;">📅 bis: ${todo.date}</small>` : "";
            span.innerHTML = `${catHtml}<strong>${todo.text}</strong>${dateHtml}`;
            
            span.onclick = () => {
                todo.completed = !todo.completed;
                updateUI();
            };

            // Buttons Container
            const btnContainer = document.createElement('div');

            // Edit Button
            const editBtn = document.createElement('button');
            editBtn.textContent = '🖊';
            editBtn.classList.add('edit-btn');
            editBtn.onclick = (e) => {
                e.stopPropagation();
                editingId = todo.id;
                render();
            };

            // Löschen Button
            const delBtn = document.createElement('button');
            delBtn.textContent = 'X';
            delBtn.onclick = (e) => {
                e.stopPropagation();
                todos = todos.filter(t => t.id !== todo.id);
                updateUI();
            };

            btnContainer.appendChild(editBtn);
            btnContainer.appendChild(delBtn);
            li.appendChild(span);
            li.appendChild(btnContainer);
        }

        todoList.appendChild(li);
    });
}

// Filter für Status (Alle, Offen, Erledigt)
document.getElementById('filter-all').onclick = () => { currentFilter = 'all'; render(); };
document.getElementById('filter-open').onclick = () => { currentFilter = 'open'; render(); };
document.getElementById('filter-done').onclick = () => { currentFilter = 'done'; render(); };

// Filter für Kategorien
document.querySelectorAll('.cat-filter').forEach(btn => {
    btn.onclick = () => {
        currentCategory = btn.getAttribute('data-cat');
        render();
    };
});

// Enter-Taste
[todoInput, todoDate].forEach(el => {
    el.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addBtn.click();
    });
});

render();