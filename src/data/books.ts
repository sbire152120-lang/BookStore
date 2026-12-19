export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  image: string;
  description: string;
}

export const initialBooks: Book[] = [
  {
    id: "1",
    title: "Səfillər",
    author: "Viktor Hüqo",
    category: "Roman",
    price: 15,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQtLUC2pZ2hcGl3qsI1qYX1a5g__EOAZ0V35lIjoSdmVw&s=10",
    description: "Dünya ədəbiyyatının məşhur əsərlərindən biri."
  },
  {
    id: "2",
    title: "Xalqların və kütlənin psixologiyası",
    author: "Gustav Le Bon",
    category: "Psixologiya",
    price: 20,
    image: "https://qanun.az/cdn/shop/files/a8a813da44b67a7ba4cd36b607a126ff.jpg?v=1789161503&width=900",
    description: "Kütlə psixologiyasını araşdıran məşhur əsər."
  },
  {
    id: "3",
    title: "Şərq Ekspresində Qətl",
    author: "Agatha Christie",
    category: "Detektiv",
    price: 18,
    image: "https://cdn.insales-shop.ru/images/products/1/126/996515966/SHERQ_EKSPRESINDE_QETL_qapaq_Curved_21v.jpg",
    description: "Detektiv janrında maraqlı əsər."
  }
];

const STORAGE_KEY = "bookstore_books";


export function getBooks(): Book[] {
  const savedBooks = localStorage.getItem(STORAGE_KEY); // yaddaşdan məlumatı oxuyur

  if (savedBooks === null) {                    
    localStorage.setItem(STORAGE_KEY,         
    JSON.stringify(initialBooks));              
    return initialBooks;
  }

  try {                                 
    return JSON.parse(savedBooks);
  } catch {
    return initialBooks;
  }
}
  
export function saveBooks(books: Book[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}