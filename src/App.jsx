import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Filter, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { bookApi } from './services/bookApi';

const emptyForm = {
  title: '',
  author: '',
  genre: '',
  publicationYear: '',
};

const currentYear = new Date().getFullYear();

function App() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingBookId, setEditingBookId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [genreFilter, setGenreFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBooks = async () => {
      try {
        setIsLoading(true);
        setError('');
        const loadedBooks = await bookApi.getBooks();
        setBooks(sortBooks(loadedBooks));
      } catch {
        setError('Unable to load books. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadBooks();
  }, []);

  const genres = useMemo(() => {
    return [...new Set(books.map((book) => book.genre).filter(Boolean))].sort();
  }, [books]);

  const filteredBooks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return books.filter((book) => {
      const matchesQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);
      const matchesGenre = genreFilter === 'all' || book.genre === genreFilter;

      return matchesQuery && matchesGenre;
    });
  }, [books, genreFilter, searchTerm]);

  const isEditing = Boolean(editingBookId);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingBookId(null);
  };

  const handleEdit = (book) => {
    setForm({
      title: book.title,
      author: book.author,
      genre: book.genre,
      publicationYear: String(book.publicationYear),
    });
    setEditingBookId(book.id);
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const validationError = validateForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSaving(true);
      if (isEditing) {
        const updatedBook = await bookApi.updateBook(editingBookId, form);
        setBooks((currentBooks) =>
          sortBooks(currentBooks.map((book) => (book.id === editingBookId ? updatedBook : book))),
        );
      } else {
        const createdBook = await bookApi.createBook(form);
        setBooks((currentBooks) => sortBooks([createdBook, ...currentBooks]));
      }
      resetForm();
    } catch {
      setError(`Unable to ${isEditing ? 'update' : 'add'} this book. Please try again.`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (bookId) => {
    const bookToDelete = books.find((book) => book.id === bookId);
    const confirmed = window.confirm(`Delete "${bookToDelete.title}"?`);

    if (!confirmed) return;

    try {
      setError('');
      await bookApi.deleteBook(bookId);
      setBooks((currentBooks) => currentBooks.filter((book) => book.id !== bookId));
      if (editingBookId === bookId) resetForm();
    } catch {
      setError('Unable to delete this book. Please try again.');
    }
  };

  return (
    <main className="app-shell">
      <section className="app-header" aria-labelledby="page-title">
        <div>
          <div className="eyebrow">
            <BookOpen size={18} aria-hidden="true" />
            Library Admin
          </div>
          <h1 id="page-title">Book Management System</h1>
        </div>
        <p>
          Manage your catalog, keep book details current, and find titles quickly by author,
          title, or genre.
        </p>
      </section>

      <section className="workspace">
        <aside className="form-panel" aria-labelledby="book-form-title">
          <div className="panel-heading">
            <h2 id="book-form-title">{isEditing ? 'Edit Book' : 'Add Book'}</h2>
            {isEditing && (
              <button className="icon-button" type="button" onClick={resetForm} aria-label="Cancel edit">
                <X size={18} />
              </button>
            )}
          </div>

          <form className="book-form" onSubmit={handleSubmit}>
            <label>
              Title
              <input
                name="title"
                value={form.title}
                onChange={handleInputChange}
                placeholder="Book title"
                autoComplete="off"
              />
            </label>
            <label>
              Author
              <input
                name="author"
                value={form.author}
                onChange={handleInputChange}
                placeholder="Author name"
                autoComplete="off"
              />
            </label>
            <label>
              Genre
              <input
                name="genre"
                value={form.genre}
                onChange={handleInputChange}
                placeholder="Genre"
                autoComplete="off"
              />
            </label>
            <label>
              Publication Year
              <input
                min="1000"
                max={currentYear}
                name="publicationYear"
                type="number"
                value={form.publicationYear}
                onChange={handleInputChange}
                placeholder="2024"
              />
            </label>

            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving ? <Loader2 className="spin" size={18} /> : <Plus size={18} />}
              {isEditing ? 'Update Book' : 'Add Book'}
            </button>
          </form>
        </aside>

        <section className="catalog-panel" aria-labelledby="catalog-title">
          <div className="catalog-toolbar">
            <div>
              <h2 id="catalog-title">Catalog</h2>
              <p>{filteredBooks.length} matching books</p>
            </div>

            <div className="controls">
              <label className="search-control">
                <Search size={18} aria-hidden="true" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search title or author"
                />
              </label>
              <label className="filter-control">
                <Filter size={18} aria-hidden="true" />
                <select value={genreFilter} onChange={(event) => setGenreFilter(event.target.value)}>
                  <option value="all">All genres</option>
                  {genres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {error && <div className="alert">{error}</div>}

          {isLoading ? (
            <div className="state-message">
              <Loader2 className="spin" size={22} />
              Loading books...
            </div>
          ) : filteredBooks.length ? (
            <div className="book-grid">
              {filteredBooks.map((book) => (
                <article className="book-card" key={book.id}>
                  <div>
                    <p className="genre">{book.genre}</p>
                    <h3>{book.title}</h3>
                    <p className="author">by {book.author}</p>
                  </div>
                  <div className="book-card-footer">
                    <span>{book.publicationYear}</span>
                    <div className="book-actions">
                      <button type="button" onClick={() => handleEdit(book)} aria-label={`Edit ${book.title}`}>
                        <Pencil size={17} />
                      </button>
                      <button
                        className="danger-button"
                        type="button"
                        onClick={() => handleDelete(book.id)}
                        aria-label={`Delete ${book.title}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="state-message">No books match the current search or filter.</div>
          )}
        </section>
      </section>
    </main>
  );
}

const sortBooks = (books) => {
  return [...books].sort((first, second) => first.title.localeCompare(second.title));
};

const validateForm = (form) => {
  const title = form.title.trim();
  const author = form.author.trim();
  const genre = form.genre.trim();
  const year = Number(form.publicationYear);

  if (!title || !author || !genre || !form.publicationYear) {
    return 'Please complete every field before saving.';
  }

  if (!Number.isInteger(year) || year < 1000 || year > currentYear) {
    return `Publication year must be between 1000 and ${currentYear}.`;
  }

  return '';
};

export default App;
