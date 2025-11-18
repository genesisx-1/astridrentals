import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import BookingForm from '@/components/BookingForm'
import Link from 'next/link'

async function getBook(id: string) {
  const supabase = await createClient()
  const { data: book, error } = await supabase
    .from('books')
    .select(`
      *,
      owner:profiles(id, full_name, avatar_url, created_at),
      reviews:reviews(rating, comment, created_at, reviewer:profiles(full_name, avatar_url))
    `)
    .eq('id', id)
    .single()

  if (error) return null

  // Calculate average rating
  const ratings = book.reviews?.map((r: any) => r.rating) || []
  const average_rating = ratings.length > 0
    ? ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length
    : null

  return {
    ...book,
    average_rating,
    total_reviews: ratings.length,
  }
}

export default async function BookDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const book = await getBook(id)

  if (!book) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Book Images */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="aspect-[3/2] bg-gray-200 relative">
                {book.images && book.images.length > 0 ? (
                  <img
                    src={book.images[0]}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-100 to-purple-100">
                    <span className="text-9xl">📖</span>
                  </div>
                )}
              </div>
            </div>

            {/* Book Details */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="mb-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {book.title}
                </h1>
                <p className="text-xl text-gray-600">by {book.author}</p>
              </div>

              {book.average_rating && (
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-yellow-400 text-xl">★</span>
                  <span className="text-lg font-semibold text-gray-900">
                    {book.average_rating.toFixed(1)}
                  </span>
                  <span className="text-gray-500">
                    ({book.total_reviews} review{book.total_reviews !== 1 ? 's' : ''})
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-600">Condition</p>
                  <p className="font-medium text-gray-900 capitalize">
                    {book.condition}
                  </p>
                </div>
                {book.category && (
                  <div>
                    <p className="text-sm text-gray-600">Category</p>
                    <p className="font-medium text-gray-900">{book.category}</p>
                  </div>
                )}
                {book.isbn && (
                  <div>
                    <p className="text-sm text-gray-600">ISBN</p>
                    <p className="font-medium text-gray-900">{book.isbn}</p>
                  </div>
                )}
                {book.location && (
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-medium text-gray-900">{book.location}</p>
                  </div>
                )}
              </div>

              {book.description && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    Description
                  </h2>
                  <p className="text-gray-700 whitespace-pre-wrap">
                    {book.description}
                  </p>
                </div>
              )}
            </div>

            {/* Owner Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                About the Owner
              </h2>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {book.owner?.full_name?.[0] || 'U'}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {book.owner?.full_name || 'Anonymous'}
                  </p>
                  <p className="text-sm text-gray-600">
                    Member since{' '}
                    {new Date(book.owner?.created_at).toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Reviews */}
            {book.reviews && book.reviews.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Reviews
                </h2>
                <div className="space-y-4">
                  {book.reviews.map((review: any, index: number) => (
                    <div key={index} className="border-b border-gray-200 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full flex items-center justify-center text-white font-bold">
                          {review.reviewer?.full_name?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {review.reviewer?.full_name || 'Anonymous'}
                          </p>
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-400">★</span>
                            <span className="text-sm text-gray-600">
                              {review.rating}.0
                            </span>
                            <span className="text-sm text-gray-400">
                              · {new Date(review.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-gray-700 ml-12">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-20">
              <div className="mb-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-gray-900">
                    ${book.daily_rate}
                  </span>
                  <span className="text-gray-600">/day</span>
                </div>
                {book.deposit_amount > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    ${book.deposit_amount} deposit required
                  </p>
                )}
              </div>

              {book.available ? (
                <BookingForm book={book} />
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">
                    This book is currently unavailable
                  </p>
                  <Link
                    href="/"
                    className="text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Browse other books
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
