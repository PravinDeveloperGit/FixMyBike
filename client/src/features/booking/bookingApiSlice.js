import { apiSlice } from "../api/apiSlice";

export const bookingApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createBooking: builder.mutation({
      query: (bookingData) => ({
        url: "/bookings",
        method: "POST",
        body: bookingData,
      }),
      invalidatesTags: ["Booking"],
    }),
    getCustomerBookings: builder.query({
      query: () => "/bookings/my-bookings",
      providesTags: ["Booking"],
    }),
    getMechanicBookings: builder.query({
      query: () => "/bookings/assigned",
      providesTags: ["Booking"],
    }),
    getMechanicHistory: builder.query({
      query: () => "/bookings/mechanic-history",
      providesTags: ["Booking"],
    }),
    getPendingBookings: builder.query({
      query: () => "/bookings/pending",
      providesTags: ["Booking"],
    }),
    acceptBooking: builder.mutation({
      query: (bookingId) => ({
        url: `/bookings/accept/${bookingId}`,
        method: "PUT",
      }),
      invalidatesTags: ["Booking"],
    }),
    updateBookingStatus: builder.mutation({
      query: ({ bookingId, formData }) => ({
        url: `/bookings/status/${bookingId}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["Booking"],
    }),
    cancelBooking: builder.mutation({
      query: (bookingId) => ({
        url: `/bookings/cancel/${bookingId}`,
        method: "PUT",
      }),
      invalidatesTags: ["Booking"],
    }),
    generateInvoice: builder.mutation({
      query: ({ bookingId, invoiceData }) => ({
        url: `/bookings/${bookingId}/invoice`,
        method: "POST",
        body: invoiceData,
      }),
      invalidatesTags: ["Booking"],
    }),
    submitReview: builder.mutation({
      query: ({ bookingId, reviewData }) => ({
        url: `/bookings/${bookingId}/review`,
        method: "POST",
        body: reviewData,
      }),
      invalidatesTags: ["Booking"],
    }),
    getPublicReviews: builder.query({
      query: () => "/bookings/reviews/public",
      providesTags: ["Booking"],
    }),
  }),
});

export const {
  useCreateBookingMutation,
  useGetCustomerBookingsQuery,
  useGetMechanicBookingsQuery,
  useGetMechanicHistoryQuery,
  useGetPendingBookingsQuery,
  useAcceptBookingMutation,
  useUpdateBookingStatusMutation,
  useCancelBookingMutation,
  useGenerateInvoiceMutation,
  useSubmitReviewMutation,
  useGetPublicReviewsQuery,
} = bookingApiSlice;
