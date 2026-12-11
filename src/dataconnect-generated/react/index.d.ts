import { CreateUserData, CreateUserVariables, UpdateUserData, UpdateUserVariables, DeleteUserData, GetUserData, ListUsersData, CreatePropertyData, CreatePropertyVariables, UpdatePropertyData, UpdatePropertyVariables, DeletePropertyData, DeletePropertyVariables, GetPropertyData, GetPropertyVariables, ListPropertiesData, CreateBookingData, CreateBookingVariables, UpdateBookingData, UpdateBookingVariables, DeleteBookingData, DeleteBookingVariables, GetBookingData, GetBookingVariables, ListMyBookingsData, CreateReviewData, CreateReviewVariables, UpdateReviewData, UpdateReviewVariables, DeleteReviewData, DeleteReviewVariables, GetReviewData, GetReviewVariables, ListPropertyReviewsData, ListPropertyReviewsVariables, CreateAvailabilityData, CreateAvailabilityVariables, UpdateAvailabilityData, UpdateAvailabilityVariables, DeleteAvailabilityData, DeleteAvailabilityVariables, GetAvailabilityData, GetAvailabilityVariables, ListPropertyAvailabilityData, ListPropertyAvailabilityVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateUser(options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;
export function useCreateUser(dc: DataConnect, options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;

export function useUpdateUser(options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, UpdateUserVariables | void>): UseDataConnectMutationResult<UpdateUserData, UpdateUserVariables>;
export function useUpdateUser(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateUserData, FirebaseError, UpdateUserVariables | void>): UseDataConnectMutationResult<UpdateUserData, UpdateUserVariables>;

export function useDeleteUser(options?: useDataConnectMutationOptions<DeleteUserData, FirebaseError, void>): UseDataConnectMutationResult<DeleteUserData, undefined>;
export function useDeleteUser(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteUserData, FirebaseError, void>): UseDataConnectMutationResult<DeleteUserData, undefined>;

export function useGetUser(options?: useDataConnectQueryOptions<GetUserData>): UseDataConnectQueryResult<GetUserData, undefined>;
export function useGetUser(dc: DataConnect, options?: useDataConnectQueryOptions<GetUserData>): UseDataConnectQueryResult<GetUserData, undefined>;

export function useListUsers(options?: useDataConnectQueryOptions<ListUsersData>): UseDataConnectQueryResult<ListUsersData, undefined>;
export function useListUsers(dc: DataConnect, options?: useDataConnectQueryOptions<ListUsersData>): UseDataConnectQueryResult<ListUsersData, undefined>;

export function useCreateProperty(options?: useDataConnectMutationOptions<CreatePropertyData, FirebaseError, CreatePropertyVariables>): UseDataConnectMutationResult<CreatePropertyData, CreatePropertyVariables>;
export function useCreateProperty(dc: DataConnect, options?: useDataConnectMutationOptions<CreatePropertyData, FirebaseError, CreatePropertyVariables>): UseDataConnectMutationResult<CreatePropertyData, CreatePropertyVariables>;

export function useUpdateProperty(options?: useDataConnectMutationOptions<UpdatePropertyData, FirebaseError, UpdatePropertyVariables>): UseDataConnectMutationResult<UpdatePropertyData, UpdatePropertyVariables>;
export function useUpdateProperty(dc: DataConnect, options?: useDataConnectMutationOptions<UpdatePropertyData, FirebaseError, UpdatePropertyVariables>): UseDataConnectMutationResult<UpdatePropertyData, UpdatePropertyVariables>;

export function useDeleteProperty(options?: useDataConnectMutationOptions<DeletePropertyData, FirebaseError, DeletePropertyVariables>): UseDataConnectMutationResult<DeletePropertyData, DeletePropertyVariables>;
export function useDeleteProperty(dc: DataConnect, options?: useDataConnectMutationOptions<DeletePropertyData, FirebaseError, DeletePropertyVariables>): UseDataConnectMutationResult<DeletePropertyData, DeletePropertyVariables>;

export function useGetProperty(vars: GetPropertyVariables, options?: useDataConnectQueryOptions<GetPropertyData>): UseDataConnectQueryResult<GetPropertyData, GetPropertyVariables>;
export function useGetProperty(dc: DataConnect, vars: GetPropertyVariables, options?: useDataConnectQueryOptions<GetPropertyData>): UseDataConnectQueryResult<GetPropertyData, GetPropertyVariables>;

export function useListProperties(options?: useDataConnectQueryOptions<ListPropertiesData>): UseDataConnectQueryResult<ListPropertiesData, undefined>;
export function useListProperties(dc: DataConnect, options?: useDataConnectQueryOptions<ListPropertiesData>): UseDataConnectQueryResult<ListPropertiesData, undefined>;

export function useCreateBooking(options?: useDataConnectMutationOptions<CreateBookingData, FirebaseError, CreateBookingVariables>): UseDataConnectMutationResult<CreateBookingData, CreateBookingVariables>;
export function useCreateBooking(dc: DataConnect, options?: useDataConnectMutationOptions<CreateBookingData, FirebaseError, CreateBookingVariables>): UseDataConnectMutationResult<CreateBookingData, CreateBookingVariables>;

export function useUpdateBooking(options?: useDataConnectMutationOptions<UpdateBookingData, FirebaseError, UpdateBookingVariables>): UseDataConnectMutationResult<UpdateBookingData, UpdateBookingVariables>;
export function useUpdateBooking(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateBookingData, FirebaseError, UpdateBookingVariables>): UseDataConnectMutationResult<UpdateBookingData, UpdateBookingVariables>;

export function useDeleteBooking(options?: useDataConnectMutationOptions<DeleteBookingData, FirebaseError, DeleteBookingVariables>): UseDataConnectMutationResult<DeleteBookingData, DeleteBookingVariables>;
export function useDeleteBooking(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteBookingData, FirebaseError, DeleteBookingVariables>): UseDataConnectMutationResult<DeleteBookingData, DeleteBookingVariables>;

export function useGetBooking(vars: GetBookingVariables, options?: useDataConnectQueryOptions<GetBookingData>): UseDataConnectQueryResult<GetBookingData, GetBookingVariables>;
export function useGetBooking(dc: DataConnect, vars: GetBookingVariables, options?: useDataConnectQueryOptions<GetBookingData>): UseDataConnectQueryResult<GetBookingData, GetBookingVariables>;

export function useListMyBookings(options?: useDataConnectQueryOptions<ListMyBookingsData>): UseDataConnectQueryResult<ListMyBookingsData, undefined>;
export function useListMyBookings(dc: DataConnect, options?: useDataConnectQueryOptions<ListMyBookingsData>): UseDataConnectQueryResult<ListMyBookingsData, undefined>;

export function useCreateReview(options?: useDataConnectMutationOptions<CreateReviewData, FirebaseError, CreateReviewVariables>): UseDataConnectMutationResult<CreateReviewData, CreateReviewVariables>;
export function useCreateReview(dc: DataConnect, options?: useDataConnectMutationOptions<CreateReviewData, FirebaseError, CreateReviewVariables>): UseDataConnectMutationResult<CreateReviewData, CreateReviewVariables>;

export function useUpdateReview(options?: useDataConnectMutationOptions<UpdateReviewData, FirebaseError, UpdateReviewVariables>): UseDataConnectMutationResult<UpdateReviewData, UpdateReviewVariables>;
export function useUpdateReview(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateReviewData, FirebaseError, UpdateReviewVariables>): UseDataConnectMutationResult<UpdateReviewData, UpdateReviewVariables>;

export function useDeleteReview(options?: useDataConnectMutationOptions<DeleteReviewData, FirebaseError, DeleteReviewVariables>): UseDataConnectMutationResult<DeleteReviewData, DeleteReviewVariables>;
export function useDeleteReview(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteReviewData, FirebaseError, DeleteReviewVariables>): UseDataConnectMutationResult<DeleteReviewData, DeleteReviewVariables>;

export function useGetReview(vars: GetReviewVariables, options?: useDataConnectQueryOptions<GetReviewData>): UseDataConnectQueryResult<GetReviewData, GetReviewVariables>;
export function useGetReview(dc: DataConnect, vars: GetReviewVariables, options?: useDataConnectQueryOptions<GetReviewData>): UseDataConnectQueryResult<GetReviewData, GetReviewVariables>;

export function useListPropertyReviews(vars: ListPropertyReviewsVariables, options?: useDataConnectQueryOptions<ListPropertyReviewsData>): UseDataConnectQueryResult<ListPropertyReviewsData, ListPropertyReviewsVariables>;
export function useListPropertyReviews(dc: DataConnect, vars: ListPropertyReviewsVariables, options?: useDataConnectQueryOptions<ListPropertyReviewsData>): UseDataConnectQueryResult<ListPropertyReviewsData, ListPropertyReviewsVariables>;

export function useCreateAvailability(options?: useDataConnectMutationOptions<CreateAvailabilityData, FirebaseError, CreateAvailabilityVariables>): UseDataConnectMutationResult<CreateAvailabilityData, CreateAvailabilityVariables>;
export function useCreateAvailability(dc: DataConnect, options?: useDataConnectMutationOptions<CreateAvailabilityData, FirebaseError, CreateAvailabilityVariables>): UseDataConnectMutationResult<CreateAvailabilityData, CreateAvailabilityVariables>;

export function useUpdateAvailability(options?: useDataConnectMutationOptions<UpdateAvailabilityData, FirebaseError, UpdateAvailabilityVariables>): UseDataConnectMutationResult<UpdateAvailabilityData, UpdateAvailabilityVariables>;
export function useUpdateAvailability(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateAvailabilityData, FirebaseError, UpdateAvailabilityVariables>): UseDataConnectMutationResult<UpdateAvailabilityData, UpdateAvailabilityVariables>;

export function useDeleteAvailability(options?: useDataConnectMutationOptions<DeleteAvailabilityData, FirebaseError, DeleteAvailabilityVariables>): UseDataConnectMutationResult<DeleteAvailabilityData, DeleteAvailabilityVariables>;
export function useDeleteAvailability(dc: DataConnect, options?: useDataConnectMutationOptions<DeleteAvailabilityData, FirebaseError, DeleteAvailabilityVariables>): UseDataConnectMutationResult<DeleteAvailabilityData, DeleteAvailabilityVariables>;

export function useGetAvailability(vars: GetAvailabilityVariables, options?: useDataConnectQueryOptions<GetAvailabilityData>): UseDataConnectQueryResult<GetAvailabilityData, GetAvailabilityVariables>;
export function useGetAvailability(dc: DataConnect, vars: GetAvailabilityVariables, options?: useDataConnectQueryOptions<GetAvailabilityData>): UseDataConnectQueryResult<GetAvailabilityData, GetAvailabilityVariables>;

export function useListPropertyAvailability(vars: ListPropertyAvailabilityVariables, options?: useDataConnectQueryOptions<ListPropertyAvailabilityData>): UseDataConnectQueryResult<ListPropertyAvailabilityData, ListPropertyAvailabilityVariables>;
export function useListPropertyAvailability(dc: DataConnect, vars: ListPropertyAvailabilityVariables, options?: useDataConnectQueryOptions<ListPropertyAvailabilityData>): UseDataConnectQueryResult<ListPropertyAvailabilityData, ListPropertyAvailabilityVariables>;
