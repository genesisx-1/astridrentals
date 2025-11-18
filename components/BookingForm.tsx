'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Book } from '@/lib/types'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

interface BookingFormProps {
  book: Book
}

export default function BookingForm({ book }: BookingFormProps) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
    })
  }, [])

  const calculateTotal = () => {
    if (!startDate || !endDate) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    return days > 0 ? days * book.daily_rate : 0
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!user) {
      router.push('/auth/login')
      return
    }

    if (user.id === book.owner_id) {
      setError("You can't rent your own book")
      return
    }

    setLoading(true)

    try {
      const total = calculateTotal()
      if (total <= 0) {
        throw new Error('Please select valid dates')
      }

      // Create rental record
      const { data: rental, error: rentalError } = await supabase
        .from('rentals')
        .insert([
          {
            book_id: book.id,
            renter_id: user.id,
            owner_id: book.owner_id,
            start_date: startDate,
            end_date: endDate,
            total_amount: total,
            deposit_amount: book.deposit_amount,
            status: 'pending',
          },
        ])
        .select()
        .single()

      if (rentalError) throw rentalError

      // Create Stripe checkout session
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rentalId: rental.id,
          amount: total + book.deposit_amount,
          bookTitle: book.title,
        }),
      })

      const { sessionId, error: checkoutError } = await response.json()

      if (checkoutError) throw new Error(checkoutError)

      // Redirect to Stripe Checkout
      const stripe = await stripePromise
      if (!stripe) throw new Error('Stripe failed to load')

      const { error: stripeError } = await stripe.redirectToCheckout({
        sessionId,
      })

      if (stripeError) throw stripeError
    } catch (error: any) {
      setError(error.message)
      setLoading(false)
    }
  }

  const total = calculateTotal()

  return (
    <form onSubmit={handleBooking} className="space-y-4">
      {error && (
        <div className="rounded-md bg-red-50 p-3">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="startDate"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Start Date
        </label>
        <input
          type="date"
          id="startDate"
          required
          min={new Date().toISOString().split('T')[0]}
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <div>
        <label
          htmlFor="endDate"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          End Date
        </label>
        <input
          type="date"
          id="endDate"
          required
          min={startDate || new Date().toISOString().split('T')[0]}
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {total > 0 && (
        <div className="border-t border-gray-200 pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Rental</span>
            <span className="text-gray-900">${total.toFixed(2)}</span>
          </div>
          {book.deposit_amount > 0 && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Deposit</span>
              <span className="text-gray-900">${book.deposit_amount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-lg border-t pt-2">
            <span>Total</span>
            <span>${(total + book.deposit_amount).toFixed(2)}</span>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !startDate || !endDate}
        className="w-full py-3 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Processing...' : user ? 'Book Now' : 'Sign in to Book'}
      </button>

      <p className="text-xs text-gray-500 text-center">
        You won't be charged yet
      </p>
    </form>
  )
}
