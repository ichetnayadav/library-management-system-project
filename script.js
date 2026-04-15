// Users data
const users = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
    { id: 3, name: 'Charlie' }
];

let currentUser = users[0];

// Books data structure: each book has totalCopies and issuedTo array
let books = [];

// DOM Elements
const bookTitleInput = document.getElementById('bookTitle');
const bookCopiesInput = document.getElementById('bookCopies');
const addBookBtn = document.getElementById('addBookBtn');
const searchInput = document.getElementById('searchInput');
const bookList = document.getElementById('bookList');
const totalBooksEl = document.getElementById('totalBooks');
const availableBooksEl = document.getElementById('availableBooks');
const checkedOutBooksEl = document.getElementById('checkedOutBooks');
const bookCountLabel = document.getElementById('bookCountLabel');
const currentUserNameEl = document.getElementById('currentUserName');
const userBookCountEl = document.getElementById('userBookCount');
const userBtns = document.querySelectorAll('.user-btn');
const conflictModal = document.getElementById('conflictModal');
const conflictMessage = document.getElementById('conflictMessage');
const closeModalBtn = document.getElementById('closeModal');

// Initialize
function init() {
    loadFromStorage();
    renderBooks();
    updateStats();
    setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
    addBookBtn.addEventListener('click', addBook);
    bookTitleInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addBook();
    });
    searchInput.addEventListener('input', renderBooks);
    
    // User selection
    userBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = parseInt(btn.dataset.user);
            switchUser(userId);
        });
    });
    
    // Modal close
    closeModalBtn.addEventListener('click', closeModal);
    conflictModal.addEventListener('click', (e) => {
        if (e.target === conflictModal) closeModal();
    });
}

// Switch User
function switchUser(userId) {
    currentUser = users.find(u => u.id === userId);
    
    // Update UI
    userBtns.forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.user) === userId);
    });
    
    currentUserNameEl.textContent = currentUser.name;
    updateStats();
    renderBooks();
}

// Add Book
function addBook() {
    const title = bookTitleInput.value.trim();
    const copies = parseInt(bookCopiesInput.value) || 1;
    
    if (!title) return;
    
    // Check if book already exists
    const existingBook = books.find(b => b.title.toLowerCase() === title.toLowerCase());
    
    if (existingBook) {
        // Add more copies to existing book
        existingBook.totalCopies += copies;
    } else {
        // Add new book
        const book = {
            id: Date.now(),
            title: title,
            totalCopies: copies,
            issuedTo: [], // Array of user IDs who have issued this book
            addedDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        };
        books.push(book);
    }
    
    bookTitleInput.value = '';
    bookCopiesInput.value = '1';
    saveToStorage();
    renderBooks();
    updateStats();
}

// Issue Book
function issueBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    // Check if user already has this book
    if (book.issuedTo.includes(currentUser.id)) {
        showConflict(`You have already issued "${book.title}".`);
        return;
    }
    
    // Check if copies available
    const availableCopies = book.totalCopies - book.issuedTo.length;
    if (availableCopies <= 0) {
        // Find who has the book
        const issuedToNames = book.issuedTo.map(userId => {
            const user = users.find(u => u.id === userId);
            return user ? user.name : 'Unknown';
        }).join(', ');
        
        showConflict(`No copies available! "${book.title}" is currently issued to: ${issuedToNames}`);
        return;
    }
    
    // Issue the book
    book.issuedTo.push(currentUser.id);
    saveToStorage();
    renderBooks();
    updateStats();
}

// Return Book
function returnBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    // Remove current user from issuedTo
    const index = book.issuedTo.indexOf(currentUser.id);
    if (index > -1) {
        book.issuedTo.splice(index, 1);
        saveToStorage();
        renderBooks();
        updateStats();
    }
}

// Delete Book
function deleteBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    
    // Check if book has any issued copies
    if (book.issuedTo.length > 0) {
        const issuedToNames = book.issuedTo.map(userId => {
            const user = users.find(u => u.id === userId);
            return user ? user.name : 'Unknown';
        }).join(', ');
        
        showConflict(`Cannot delete! "${book.title}" is currently issued to: ${issuedToNames}`);
        return;
    }
    
    books = books.filter(b => b.id !== bookId);
    saveToStorage();
    renderBooks();
    updateStats();
}

// Show Conflict Modal
function showConflict(message) {
    conflictMessage.textContent = message;
    conflictModal.classList.add('active');
}

// Close Modal
function closeModal() {
    conflictModal.classList.remove('active');
}

// Render Books
function renderBooks() {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredBooks = books.filter(book => 
        book.title.toLowerCase().includes(searchTerm)
    );
    
    if (filteredBooks.length === 0) {
        bookList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📚</div>
                <div class="empty-state-text">No books found. Add your first book above!</div>
            </div>
        `;
        return;
    }
    
    bookList.innerHTML = filteredBooks.map(book => {
        const availableCopies = book.totalCopies - book.issuedTo.length;
        const isAvailable = availableCopies > 0;
        const userHasBook = book.issuedTo.includes(currentUser.id);
        
        // Build status text
        let statusText = '';
        let statusClass = '';
        
        if (userHasBook) {
            statusText = `Issued to you`;
            statusClass = 'checked-out';
        } else if (isAvailable) {
            statusText = `Available`;
            statusClass = 'available';
        } else {
            // Show who has it
            const issuedToNames = book.issuedTo.map(userId => {
                const user = users.find(u => u.id === userId);
                return user ? user.name : 'Unknown';
            }).join(', ');
            statusText = `Checked out by: ${issuedToNames}`;
            statusClass = 'checked-out';
        }
        
        return `
            <div class="book-item">
                <div class="book-icon ${!isAvailable && !userHasBook ? 'checked-out' : ''}">📗</div>
                <div class="book-info">
                    <div class="book-title">${book.title}</div>
                    <div class="book-status ${statusClass}">${statusText} · Added ${book.addedDate}</div>
                    <div class="book-copies">${availableCopies} of ${book.totalCopies} copies available</div>
                </div>
                <div class="book-actions">
                    ${userHasBook ? 
                        `<button class="action-btn return-btn" onclick="returnBook(${book.id})" title="Return">↩️</button>` :
                        `<button class="action-btn issue-btn" onclick="issueBook(${book.id})" title="Issue">⇄</button>`
                    }
                    <button class="action-btn delete-btn" onclick="deleteBook(${book.id})" title="Delete">✕</button>
                </div>
            </div>
        `;
    }).join('');
}

// Update Stats
function updateStats() {
    const totalCopies = books.reduce((sum, book) => sum + book.totalCopies, 0);
    const checkedOut = books.reduce((sum, book) => sum + book.issuedTo.length, 0);
    const available = totalCopies - checkedOut;
    
    totalBooksEl.textContent = totalCopies;
    availableBooksEl.textContent = available;
    checkedOutBooksEl.textContent = checkedOut;
    bookCountLabel.textContent = `${books.length} book${books.length !== 1 ? 's' : ''}`;
    
    // Update current user's book count
    const userBooks = books.filter(book => book.issuedTo.includes(currentUser.id)).length;
    userBookCountEl.textContent = userBooks;
}

// Storage Functions
function saveToStorage() {
    localStorage.setItem('libraryBooks', JSON.stringify(books));
}

function loadFromStorage() {
    const saved = localStorage.getItem('libraryBooks');
    if (saved) {
        books = JSON.parse(saved);
    }
}

// Initialize on page load
init();
