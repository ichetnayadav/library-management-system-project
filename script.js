let books = [
  { id: 1, title: "The Great Gatsby", issued: false, added: "Apr 2025" },
  { id: 2, title: "To Kill a Mockingbird", issued: true, added: "Mar 2025" },
  { id: 3, title: "1984", issued: false, added: "Mar 2025" },
];
let nextId = 4;

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2000);
}

function formatDate() {
  return new Date().toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function getSearchQuery() {
  return document.getElementById("searchBox").value.trim().toLowerCase();
}

function getFilteredBooks() {
  const q = getSearchQuery();
  return q ? books.filter((b) => b.title.toLowerCase().includes(q)) : books;
}

function updateStats() {
  const total = books.length;
  const issued = books.filter((b) => b.issued).length;
  document.getElementById("statTotal").textContent = total;
  document.getElementById("statAvail").textContent = total - issued;
  document.getElementById("statOut").textContent = issued;
}

function renderBooks(list) {
  const ul = document.getElementById("bookList");
  const badge = document.getElementById("countBadge");

  badge.textContent = list.length + " book" + (list.length !== 1 ? "s" : "");

  if (!list.length) {
    ul.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📖</div>
        <div class="empty-text">No books found</div>
      </div>`;
    updateStats();
    return;
  }

  ul.innerHTML = list
    .map(
      (b) => `
    <li class="book-item" id="item-${b.id}">
      <div class="book-thumb">📗</div>
      <div class="book-info">
        <div class="book-title">${b.title}</div>
        <div class="book-meta" style="color:${b.issued ? "#ea580c" : "#16a34a"}">
          ${b.issued ? "Checked out" : "Available"} · Added ${b.added}
        </div>
      </div>
      <div class="book-actions">
        <button class="btn-icon" title="${b.issued ? "Return book" : "Issue book"}" onclick="toggleStatus(${b.id})">⇄</button>
        <button class="btn-icon danger" title="Delete" onclick="deleteBook(${b.id})">✕</button>
      </div>
    </li>`
    )
    .join("");

  updateStats();
}

function addBook() {
  const input = document.getElementById("bookName");
  const title = input.value.trim();

  if (!title) {
    alert("Enter book name");
    return;
  }

  books.unshift({ id: nextId++, title, issued: false, added: formatDate() });
  input.value = "";
  document.getElementById("searchBox").value = "";
  renderBooks(books);
  showToast("Book added!");

  input.addEventListener("keydown", function handler(e) {
    if (e.key === "Enter") addBook();
  });
}

function deleteBook(id) {
  books = books.filter((b) => b.id !== id);
  renderBooks(getFilteredBooks());
  showToast("Book deleted");
}

function toggleStatus(id) {
  const b = books.find((b) => b.id === id);
  if (b) b.issued = !b.issued;
  renderBooks(getFilteredBooks());
}

function searchBook() {
  renderBooks(getFilteredBooks());
}

document.addEventListener("DOMContentLoaded", function () {
  document
    .getElementById("bookName")
    .addEventListener("keydown", function (e) {
      if (e.key === "Enter") addBook();
    });

  renderBooks(books);
});