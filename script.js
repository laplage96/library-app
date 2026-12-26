// 1. Book class replaces the old constructor function and prototype method
class Book {
  constructor(title, author, pages, read = false) {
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

  addBook(title, author, pages, read = false) {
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
    const bookCard = document.createElement("div");
    bookCard.classList.add("book-card");
    bookCard.setAttribute("data-id", book.id);

    bookCard.innerHTML = `
      <h3>${escapeHtml(book.title)}</h3>
      <p>Author: ${escapeHtml(book.author)}</p>
      <p>Pages: ${book.pages}</p>
      <p>Status: ${book.read ? "Read" : "Not read yet"}</p>
      <button class="toggle-read-btn" data-id="${book.id}">Toggle Read</button>
      <button class="remove-btn" data-id="${book.id}">Remove</button>
    `;

    libraryContainer.appendChild(bookCard);
  });
}

// Simple helper function to prevent HTML injection
function escapeHtml(str) {
  return String(str).replace(
    /[&<>'"]/g,
    (tag) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[
        tag
      ] || tag,
  );
}

// Seed initial books
myLibrary.addBook("The Hobbit", "J.R.R. Tolkien", 295, false);
myLibrary.addBook("Atomic Habits", "James Clear", 320, true);
displayBooks();

// Select DOM elements matching index.html
const dialog = document.querySelector("#book-dialog");
const newBookBtn = document.querySelector("#new-book-btn");
const cancelBtn = document.querySelector("#cancel-book-btn");
const bookForm = document.querySelector("#book-form");
const readInput = document.querySelector("#book-read"); // optional if added later

const formFields = {
  title: {
    input: document.querySelector("#book-title"),
    error: document.querySelector("#title-error"),
    validate(value) {
      return value.trim() === "" ? "The book title must be filled!" : "";
    },
  },
  author: {
    input: document.querySelector("#book-author"),
    error: document.querySelector("#author-error"),
    validate(value) {
      return value.trim() === "" ? "The author name must be filled!" : "";
    },
  },
  pages: {
    input: document.querySelector("#book-pages"),
    error: document.querySelector("#pages-error"),
    validate(value) {
      const trimmed = value.trim();
      const pagesNum = Number(trimmed);
      if (trimmed === "") return "The page count must be filled!";
      if (!Number.isInteger(pagesNum) || pagesNum < 1) {
        return "Pages must be a whole number of at least 1.";
      }
      return "";
    },
  },
};

function validateField(fieldKey, showSubmittedInvalid = false) {
  const field = formFields[fieldKey];
  if (!field || !field.input) return true;

  const message = field.validate(field.input.value);
  field.input.setCustomValidity(message);
  field.input.setAttribute("aria-invalid", message ? "true" : "false");

  if (field.error) {
    field.error.textContent = message;
  }

  field.input.classList.toggle(
    "submitted-invalid",
    Boolean(message && showSubmittedInvalid),
  );

  return message === "";
}

function clearFormValidation() {
  Object.keys(formFields).forEach((fieldKey) => {
    const field = formFields[fieldKey];
    if (!field || !field.input) return;

    field.input.setCustomValidity("");
    field.input.removeAttribute("aria-invalid");
    field.input.classList.remove("submitted-invalid");

    if (field.error) {
      field.error.textContent = "";
    }
  });
}

// Live validation while typing and on blur
Object.keys(formFields).forEach((fieldKey) => {
  const input = formFields[fieldKey].input;
  if (!input) return;

  input.addEventListener("input", () => validateField(fieldKey));
  input.addEventListener("blur", () => validateField(fieldKey));
});

// 1. Open modal
newBookBtn.addEventListener("click", () => {
  clearFormValidation();
  dialog.showModal();
});

// 2. Cancel modal
cancelBtn.addEventListener("click", () => {
  bookForm.reset();
  clearFormValidation();
  dialog.close();
});

// 3. Submit modal form
bookForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const keys = Object.keys(formFields);
  const invalidKeys = keys.filter((key) => !validateField(key, true));

  if (invalidKeys.length > 0) {
    formFields[invalidKeys[0]].input.focus();
    return;
  }

  const title = formFields.title.input.value.trim();
  const author = formFields.author.input.value.trim();
  const pages = Number(formFields.pages.input.value.trim());
  const read = readInput ? readInput.checked : false;

  myLibrary.addBook(title, author, pages, read);
  displayBooks();

  bookForm.reset();
  clearFormValidation();
  dialog.close();
});

// Event delegation for card actions
libraryContainer.addEventListener("click", (event) => {
  const targetId = event.target.getAttribute("data-id");
  if (!targetId) return;

  if (event.target.classList.contains("remove-btn")) {
    myLibrary.removeBook(targetId);
    displayBooks();
  }

  if (event.target.classList.contains("toggle-read-btn")) {
    const book = myLibrary.findBook(targetId);
    if (book) {
      book.toggleReadStatus();
      displayBooks();
    }
  }
});
