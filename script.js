function addBook() {
  let bookInput = document.getElementById("bookName");
  let bookName = bookInput.value;

  if (bookName === "") {
    alert("Enter book name");
    return;
  }

  let li = document.createElement("li");

  li.innerHTML = `
    ${bookName}
    <button onclick="toggleStatus(this)">Issue</button>
    <button onclick="deleteBook(this)">Delete</button>
  `;

  document.getElementById("bookList").appendChild(li);
  bookInput.value = "";
}

function deleteBook(btn) {
  btn.parentElement.remove();
}

function toggleStatus(btn) {
  if (btn.innerText === "Issue") {
    btn.innerText = "Return";
    btn.style.backgroundColor = "green";
  } else {
    btn.innerText = "Issue";
    btn.style.backgroundColor = "#2563eb";
  }
}

function searchBook() {
  let input = document.getElementById("searchBox").value.toLowerCase();
  let books = document.querySelectorAll("#bookList li");

  books.forEach(book => {
    let text = book.textContent.toLowerCase();
    book.style.display = text.includes(input) ? "" : "none";
  });
}