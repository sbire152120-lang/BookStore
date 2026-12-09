import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

interface OpenLibraryBook {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
}

interface OpenLibraryResponse {
  numFound: number;
  docs: OpenLibraryBook[];
}

interface OpenLibraryWork {
  title: string;
  description?: string | {
    type: string;
    value: string;
  };
  covers?: number[];
  subjects?: string[];
  authors?: {
    author: {
      key: string;
    };
  }[];
}

interface OpenLibraryAuthor {
  name: string;
}

export const booksApi = createApi({
  reducerPath: "booksApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://openlibrary.org/",
  }),
  endpoints: (builder) => ({
    searchBooks: builder.query<OpenLibraryResponse, string>({
      query: (search) => ({
        url: "search.json",
        params: {
          q: search,
          limit: 12,
          fields: "key,title,author_name,first_publish_year,cover_i",
        },
      }),
    }),

    getBookDetails: builder.query<OpenLibraryWork, string>({
      query: (id) => {
        const workId = id.replace(/^\/?works\//, "");
        return `works/${workId}.json`;
      },
    }),

    getBookAuthor: builder.query<OpenLibraryAuthor, string>({
      query: (authorKey) => `${authorKey.replace(/^\//, "")}.json`,
    }),
  }),
});

export const {
  useSearchBooksQuery,
  useGetBookDetailsQuery,
  useGetBookAuthorQuery,
} = booksApi;