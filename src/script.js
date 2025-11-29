// State management menggunakan variabel global
let todos = [];
let currentFilter = 'all';

// DOM Elements
const todoInput = document.getElementById('todoInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearAllBtn = document.getElementById('clearAllBtn');
const totalTodosEl = document.getElementById('totalTodos');
const completedTodosEl = document.getElementById('completedTodos');
const pendingTodosEl = document.getElementById('pendingTodos');

// Load todos dari localStorage saat halaman dimuat
function loadTodos() {
    const stored = localStorage.getItem('todos');
    if (stored) {
        todos = JSON.parse(stored);
    }
}

// Simpan todos ke localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Generate ID unik
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Format tanggal
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const options = { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('id-ID', options);
}

// Tambah todo baru
function addTodo() {
    const text = todoInput.value.trim();
    
    if (text === '') {
        alert('Masukkan todo terlebih dahulu!');
        return;
    }

    const newTodo = {
        id: generateId(),
        text: text,
        completed: false,
        createdAt: Date.now()
    };

    todos.unshift(newTodo);
    saveTodos();
    todoInput.value = '';
    renderTodos();
    updateStats();
}

// Toggle status completed
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// Hapus todo
function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos();
    updateStats();
}

// Hapus semua yang sudah selesai
function clearCompleted() {
    const completedCount = todos.filter(t => t.completed).length;
    
    if (completedCount === 0) {
        alert('Tidak ada todo yang selesai untuk dihapus!');
        return;
    }

    if (confirm(`Hapus ${completedCount} todo yang sudah selesai?`)) {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// Filter todos
function getFilteredTodos() {
    switch(currentFilter) {
        case 'active':
            return todos.filter(t => !t.completed);
        case 'completed':
            return todos.filter(t => t.completed);
        default:
            return todos;
    }
}

// Render todos ke DOM
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    todoList.innerHTML = '';

    if (filteredTodos.length === 0) {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-state';
        emptyState.innerHTML = `
            <div class="empty-state-icon">📭</div>
            <p>${currentFilter === 'all' ? 'Belum ada todo. Yuk tambah sekarang!' : 
                 currentFilter === 'active' ? 'Semua todo sudah selesai! 🎉' : 
                 'Belum ada todo yang selesai.'}</p>
        `;
        todoList.appendChild(emptyState);
        return;
    }

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="checkbox" 
                ${todo.completed ? 'checked' : ''}
                onchange="toggleTodo('${todo.id}')"
            >
            <span class="todo-text">${todo.text}</span>
            <span class="todo-date">${formatDate(todo.createdAt)}</span>
            <button class="delete-btn" onclick="deleteTodo('${todo.id}')">Hapus</button>
        `;

        todoList.appendChild(li);
    });
}

// Update statistik
function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const pending = total - completed;

    totalTodosEl.textContent = total;
    completedTodosEl.textContent = completed;
    pendingTodosEl.textContent = pending;
}

// Event Listeners
addBtn.addEventListener('click', addTodo);

todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos();
    });
});

clearAllBtn.addEventListener('click', clearCompleted);

// Inisialisasi aplikasi
loadTodos();
renderTodos();
updateStats();