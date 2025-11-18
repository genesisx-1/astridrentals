import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Book } from '@/lib/types'

async function getBooks() {
  const supabase = await createClient()
  const { data: books, error } = await supabase
    .from('books')
    .select(`
      *,
      owner:profiles(id, full_name, avatar_url),
      reviews:reviews(rating)
    `)
    .eq('available', true)
    .order('created_at', { ascending: false })
    .limit(12)

  if (error) {
    console.error('Error fetching books:', error)
    return []
  }

  // Calculate average rating for each book
  return books.map((book: any) => {
    const ratings = book.reviews?.map((r: any) => r.rating) || []
    const average_rating = ratings.length > 0
      ? ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length
      : null

    return {
      ...book,
      average_rating,
      total_reviews: ratings.length,
    }
  })
}

export default async function Home() {
  const books = await getBooks()

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-4">
              Discover Your Next Great Read
            </h1>
            <p className="text-xl mb-8 text-indigo-100">
              Rent books from readers in your community. Save money, read more.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/books"
                className="px-8 py-3 bg-white text-indigo-600 rounded-full font-semibold hover:bg-gray-100 transition-colors"
              >
                Browse Books
              </Link>
              <Link
                href="/books/list"
                className="px-8 py-3 bg-indigo-700 text-white rounded-full font-semibold hover:bg-indigo-800 transition-colors border-2 border-white"
              >
                List Your Books
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Books Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">
          Recently Listed Books
        </h2>

        {books.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No books available yet
            </h3>
            <p className="text-gray-600 mb-6">
              Be the first to list a book in your community!
            </p>
            <Link
              href="/books/list"
              className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors"
            >
              List a Book
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book: Book) => (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                className="group bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden border border-gray-200"
              >
                <div className="aspect-[3/4] bg-gray-200 relative overflow-hidden">
                  {book.images && book.images.length > 0 ? (
                    <img
                      src={book.images[0]}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100">
                      <span className="text-6xl">📖</span>
                    </div>
                  )}
                  {book.condition && (
                    <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded-full text-xs font-medium text-gray-700 shadow-sm">
                      {book.condition}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                    {book.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                    {book.author}
                  </p>
                  {book.average_rating && (
                    <div className="flex items-center gap-1 mb-2">
                      <span className="text-yellow-400">★</span>
                      <span className="text-sm font-medium text-gray-900">
                        {book.average_rating.toFixed(1)}
                      </span>
                      <span className="text-sm text-gray-500">
                        ({book.total_reviews})
                      </span>
                    </div>
                  )}
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl font-bold text-gray-900">
                      ${book.daily_rate}
                    </span>
                    <span className="text-sm text-gray-600">/day</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* How It Works Section */}
      <div className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">🔍</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Find a Book
              </h3>
              <p className="text-gray-600">
                Browse books in your area or search for specific titles
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📅</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Book & Pay
              </h3>
              <p className="text-gray-600">
                Choose your rental dates and pay securely online
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📚</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Read & Return
              </h3>
              <p className="text-gray-600">
                Enjoy your book and return it by the due date
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
