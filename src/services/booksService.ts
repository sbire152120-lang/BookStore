import { supabase } from "../utils/supabase";
import { getBooks, type Book } from "../data/books";

// Bütün kitabları Supabase-dən götürür
export async function fetchBooks(): Promise<Book[]> {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []) as Book[];
}

// Yeni kitab əlavə edir
export async function addBook(book: Book): Promise<Book> {
  const { data, error } = await supabase
    .from("books")
    .insert(book)
    .select()
    .single();

  if (error) throw error;

  return data as Book;
}

// Kitabı redaktə edir
export async function updateBook(book: Book): Promise<Book> {
  const { data, error } = await supabase
    .from("books")
    .update({
      title: book.title,
      author: book.author,
      category: book.category,
      price: book.price,
      image: book.image,
      description: book.description,
    })
    .eq("id", book.id)
    .select()
    .single();

  if (error) throw error;

  return data as Book;
}

// Kitabı silir
export async function deleteBook(id: string): Promise<void> {
  const { error } = await supabase
    .from("books")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

// Köhnə localStorage kitablarını Supabase-ə köçürür
export async function migrateLocalBooksIfEmpty(): Promise<Book[]> {
  const existingBooks = await fetchBooks();

  if (existingBooks.length > 0) {
    return existingBooks;
  }

  const localBooks = getBooks();

  if (localBooks.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("books")
    .upsert(localBooks, {
      onConflict: "id",
      ignoreDuplicates: true,
    })
    .select();

  if (error) throw error;

  return (data || []) as Book[];
}