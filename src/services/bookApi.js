import { seedBooks } from '../data/seedBooks';

const API_URL = import.meta.env.VITE_BOOKS_API_URL;
const STORAGE_KEY = 'book-management-system.books';
const LATENCY_MS = 250;

const delay = (value) =>
  new Promise((resolve) => {
    window.setTimeout(() => resolve(value), LATENCY_MS);
  });

const readLocalBooks = () => {
  const storedBooks = window.localStorage.getItem(STORAGE_KEY);

  if (!storedBooks) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBooks));
    return seedBooks;
  }

  try {
    return JSON.parse(storedBooks);
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedBooks));
    return seedBooks;
  }
};

const writeLocalBooks = (books) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  return books;
};

const request = async (path = '', options = {}) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API request failed with status ${response.status}`);
  }

  return response.json();
};

const createLocalApi = () => ({
  async getBooks() {
    return delay(readLocalBooks());
  },

  async createBook(book) {
    const books = readLocalBooks();
    const newBook = {
      ...book,
      id: crypto.randomUUID(),
      publicationYear: Number(book.publicationYear),
    };

    writeLocalBooks([newBook, ...books]);
    return delay(newBook);
  },

  async updateBook(id, updates) {
    const books = readLocalBooks();
    const updatedBook = {
      ...updates,
      id,
      publicationYear: Number(updates.publicationYear),
    };

    writeLocalBooks(books.map((book) => (book.id === id ? updatedBook : book)));
    return delay(updatedBook);
  },

  async deleteBook(id) {
    const books = readLocalBooks();
    writeLocalBooks(books.filter((book) => book.id !== id));
    return delay({ id });
  },
});

const createRemoteApi = () => ({
  getBooks() {
    return request();
  },

  createBook(book) {
    return request('', {
      method: 'POST',
      body: JSON.stringify({
        ...book,
        publicationYear: Number(book.publicationYear),
      }),
    });
  },

  updateBook(id, book) {
    return request(`/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        ...book,
        publicationYear: Number(book.publicationYear),
      }),
    });
  },

  deleteBook(id) {
    return request(`/${id}`, { method: 'DELETE' });
  },
});

export const bookApi = API_URL ? createRemoteApi() : createLocalApi();
