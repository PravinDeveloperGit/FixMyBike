import { apiSlice } from "../api/apiSlice";

export const adminApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Stats
    getAdminStats: builder.query({
      query: () => "/admin/stats",
      providesTags: ["Admin"],
    }),

    // Bookings
    getAllBookings: builder.query({
      query: ({ status = "all", page = 1 } = {}) =>
        `/admin/bookings?status=${status}&page=${page}&limit=50`,
      providesTags: ["Booking"],
    }),
    getBookingById: builder.query({
      query: (id) => `/admin/bookings/${id}`,
      providesTags: ["Booking"],
    }),
    adminUpdateStatus: builder.mutation({
      query: ({ id, status, note }) => ({
        url: `/admin/bookings/${id}/status`,
        method: "PUT",
        body: { status, note },
      }),
      invalidatesTags: ["Booking"],
    }),
    adminAssignMechanic: builder.mutation({
      query: ({ bookingId, mechanicId }) => ({
        url: `/admin/bookings/${bookingId}/assign`,
        method: "PUT",
        body: { mechanicId },
      }),
      invalidatesTags: ["Booking"],
    }),
    adminCancelBooking: builder.mutation({
      query: (id) => ({
        url: `/admin/bookings/${id}/cancel`,
        method: "PUT",
      }),
      invalidatesTags: ["Booking"],
    }),

    // Users
    getAllUsers: builder.query({
      query: ({ role = "all" } = {}) => `/admin/users?role=${role}`,
      providesTags: ["User"],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/admin/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["User"],
    }),

    // Mechanics
    getAllMechanics: builder.query({
      query: () => "/admin/mechanics",
      providesTags: ["Mechanic"],
    }),
  }),
});

export const {
  useGetAdminStatsQuery,
  useGetAllBookingsQuery,
  useGetBookingByIdQuery,
  useAdminUpdateStatusMutation,
  useAdminAssignMechanicMutation,
  useAdminCancelBookingMutation,
  useGetAllUsersQuery,
  useDeleteUserMutation,
  useGetAllMechanicsQuery,
} = adminApiSlice;
