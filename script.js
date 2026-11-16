// 1. Book class replaces the old constructor function and prototype method
class Book {
  constructor(title, author, pages, read) {
    this.id = crypto.randomUUID();
    this.title = title;
    this.author = author;
    this.pages = pages;
    this.read = read; // Boolean (true/false)
  }

  // Instance method defined directly inside the class body
  toggleReadStatus() {
    this.read = !this.read;
  }
}

// 2. Library class encapsulates the book collection and management methods
class Library {
  constructor() {
    this.books = [];
  }

  addBook(title, author, pages, read) {
    const newBook = new Book(title, author, pages, read);
    this.books.push(newBook);
  }

  removeBook(id) {
    const bookIndex = this.books.findIndex((book) => book.id === id);
    if (bookIndex !== -1) {
      this.books.splice(bookIndex, 1);
    }
  }

  findBook(id) {
    return this.books.find((book) => book.id === id);
  }
}

// Instantiate our library manager
const myLibrary = new Library();

const libraryContainer = document.querySelector("#library-container");

function displayBooks() {
  // Clear the container first so we don't duplicate cards on re-render
  libraryContainer.innerHTML = "";

  myLibrary.books.forEach((book) => {
    // Create a card element for each book
    const bookCard = document.createElement("div");
    bookCard.classList.add("book-card");
    bookCard.setAttribute("data-id", book.id);

    // Populate the card content
    bookCard.innerHTML = `
      <h3>${escapeHtml(book.title)}</h3>
      <p>Author: ${escapeHtml(book.author)}</p>
      <p>Pages: ${book.pages}</p>
      <p>Status: ${book.read ? "Read" : "Not read yet"}</p>
      <button class="toggle-read-btn" data-id="${book.id}">Toggle Read</button>
      <button class="remove-btn" data-id="${book.id}">Remove</button>
    `;

    // Append the card to the library container
    libraryContainer.appendChild(bookCard);
  });
}

// Simple helper function to prevent HTML injection
function escapeHtml(str) {
  return str.replace(
    /[&<>'"]/g,
    (tag) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        tag
      ] || tag,
  );
}

// Test it by adding initial books and calling displayBooks()
myLibrary.addBook("The Hobbit", "J.R.R. Tolkien", 295, false);
myLibrary.addBook("Atomic Habits", "James Clear", 320, true);
displayBooks();

// Select DOM elements
const dialog = document.querySelector("#book-dialog");
const newBookBtn = document.querySelector("#new-book-btn");
const cancelBtn = document.querySelector("#cancel-btn");
const bookForm = document.querySelector("#book-form");

// 1. Open the modal when clicking "New Book"
newBookBtn.addEventListener("click", () => {
  dialog.showModal();
});

// 2. Close the modal when clicking "Cancel"
cancelBtn.addEventListener("click", () => {
  dialog.close();
});

// 3. Handle form submission
bookForm.addEventListener("submit", (event) => {
  // CRITICAL: Prevent the browser from trying to send data to a server and refreshing
  event.preventDefault();

  // Extract input values from the form fields
  const title = document.querySelector("#title").value;
  const author = document.querySelector("#author").value;
  const pages = Number(document.querySelector("#pages").value);
  const read = document.querySelector("#read").checked;

  // Add the new book using the Library class method
  myLibrary.addBook(title, author, pages, read);

  // Refresh the DOM view
  displayBooks();

  // Clean up: reset form inputs and close the dialog
  bookForm.reset();
  dialog.close();
});

// Listen for clicks on the library container (Event Delegation)
libraryContainer.addEventListener("click", (event) => {
  const targetId = event.target.getAttribute("data-id");
  if (!targetId) return; // Exit if clicked element doesn't have a data-id

  // Check if the clicked element is a remove button
  if (event.target.classList.contains("remove-btn")) {
    myLibrary.removeBook(targetId);
    displayBooks();
  }
  // Handle Toggle Read Status Button
  if (event.target.classList.contains("toggle-read-btn")) {
    const book = myLibrary.findBook(targetId);
    if (book) {
      book.toggleReadStatus(); // Call the class method instance
      displayBooks(); // Refresh the view
    }
  }
});
