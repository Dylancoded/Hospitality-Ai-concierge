import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface Availability_Key {
  id: UUIDString;
  __typename?: 'Availability_Key';
}

export interface Booking_Key {
  id: UUIDString;
  __typename?: 'Booking_Key';
}

export interface CreateAvailabilityData {
  availability_insert: Availability_Key;
}

export interface CreateAvailabilityVariables {
  propertyId: UUIDString;
  date: DateString;
}

export interface CreateBookingData {
  booking_insert: Booking_Key;
}

export interface CreateBookingVariables {
  propertyId: UUIDString;
  checkIn: DateString;
  checkOut: DateString;
  total: number;
}

export interface CreatePropertyData {
  property_insert: Property_Key;
}

export interface CreatePropertyVariables {
  title: string;
  description: string;
  price: number;
  location: string;
}

export interface CreateReviewData {
  review_insert: Review_Key;
}

export interface CreateReviewVariables {
  bookingId: UUIDString;
  propertyId: UUIDString;
  rating: number;
  comment?: string | null;
}

export interface CreateUserData {
  user_insert: User_Key;
}

export interface CreateUserVariables {
  name: string;
  email: string;
  role: string;
}

export interface DeleteAvailabilityData {
  availability_delete?: Availability_Key | null;
}

export interface DeleteAvailabilityVariables {
  id: UUIDString;
}

export interface DeleteBookingData {
  booking_delete?: Booking_Key | null;
}

export interface DeleteBookingVariables {
  id: UUIDString;
}

export interface DeletePropertyData {
  property_delete?: Property_Key | null;
}

export interface DeletePropertyVariables {
  id: UUIDString;
}

export interface DeleteReviewData {
  review_delete?: Review_Key | null;
}

export interface DeleteReviewVariables {
  id: UUIDString;
}

export interface DeleteUserData {
  user_delete?: User_Key | null;
}

export interface GetAvailabilityData {
  availability?: {
    date: DateString;
    isAvailable: boolean;
  };
}

export interface GetAvailabilityVariables {
  id: UUIDString;
}

export interface GetBookingData {
  booking?: {
    checkInDate: DateString;
    status: string;
  };
}

export interface GetBookingVariables {
  id: UUIDString;
}

export interface GetPropertyData {
  property?: {
    title: string;
    description: string;
    pricePerNight: number;
  };
}

export interface GetPropertyVariables {
  id: UUIDString;
}

export interface GetReviewData {
  review?: {
    rating: number;
    comment?: string | null;
  };
}

export interface GetReviewVariables {
  id: UUIDString;
}

export interface GetUserData {
  user?: {
    name: string;
    email: string;
    role: string;
  };
}

export interface ListMyBookingsData {
  bookings: ({
    id: UUIDString;
    property: {
      title: string;
    };
    status: string;
  } & Booking_Key)[];
}

export interface ListPropertiesData {
  properties: ({
    title: string;
    pricePerNight: number;
  })[];
}

export interface ListPropertyAvailabilityData {
  availabilities: ({
    date: DateString;
    isAvailable: boolean;
  })[];
}

export interface ListPropertyAvailabilityVariables {
  propertyId: UUIDString;
}

export interface ListPropertyReviewsData {
  reviews: ({
    rating: number;
    comment?: string | null;
  })[];
}

export interface ListPropertyReviewsVariables {
  propertyId: UUIDString;
}

export interface ListUsersData {
  users: ({
    name: string;
    role: string;
  })[];
}

export interface Property_Key {
  id: UUIDString;
  __typename?: 'Property_Key';
}

export interface Review_Key {
  id: UUIDString;
  __typename?: 'Review_Key';
}

export interface UpdateAvailabilityData {
  availability_update?: Availability_Key | null;
}

export interface UpdateAvailabilityVariables {
  id: UUIDString;
  isAvailable: boolean;
}

export interface UpdateBookingData {
  booking_update?: Booking_Key | null;
}

export interface UpdateBookingVariables {
  id: UUIDString;
  status: string;
}

export interface UpdatePropertyData {
  property_update?: Property_Key | null;
}

export interface UpdatePropertyVariables {
  id: UUIDString;
  title?: string | null;
}

export interface UpdateReviewData {
  review_update?: Review_Key | null;
}

export interface UpdateReviewVariables {
  id: UUIDString;
  rating?: number | null;
}

export interface UpdateUserData {
  user_update?: User_Key | null;
}

export interface UpdateUserVariables {
  name?: string | null;
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface CreateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  operationName: string;
}
export const createUserRef: CreateUserRef;

export function createUser(vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;
export function createUser(dc: DataConnect, vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface UpdateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars?: UpdateUserVariables): MutationRef<UpdateUserData, UpdateUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars?: UpdateUserVariables): MutationRef<UpdateUserData, UpdateUserVariables>;
  operationName: string;
}
export const updateUserRef: UpdateUserRef;

export function updateUser(vars?: UpdateUserVariables): MutationPromise<UpdateUserData, UpdateUserVariables>;
export function updateUser(dc: DataConnect, vars?: UpdateUserVariables): MutationPromise<UpdateUserData, UpdateUserVariables>;

interface DeleteUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): MutationRef<DeleteUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): MutationRef<DeleteUserData, undefined>;
  operationName: string;
}
export const deleteUserRef: DeleteUserRef;

export function deleteUser(): MutationPromise<DeleteUserData, undefined>;
export function deleteUser(dc: DataConnect): MutationPromise<DeleteUserData, undefined>;

interface GetUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetUserData, undefined>;
  operationName: string;
}
export const getUserRef: GetUserRef;

export function getUser(options?: ExecuteQueryOptions): QueryPromise<GetUserData, undefined>;
export function getUser(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetUserData, undefined>;

interface ListUsersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListUsersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListUsersData, undefined>;
  operationName: string;
}
export const listUsersRef: ListUsersRef;

export function listUsers(options?: ExecuteQueryOptions): QueryPromise<ListUsersData, undefined>;
export function listUsers(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListUsersData, undefined>;

interface CreatePropertyRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreatePropertyVariables): MutationRef<CreatePropertyData, CreatePropertyVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreatePropertyVariables): MutationRef<CreatePropertyData, CreatePropertyVariables>;
  operationName: string;
}
export const createPropertyRef: CreatePropertyRef;

export function createProperty(vars: CreatePropertyVariables): MutationPromise<CreatePropertyData, CreatePropertyVariables>;
export function createProperty(dc: DataConnect, vars: CreatePropertyVariables): MutationPromise<CreatePropertyData, CreatePropertyVariables>;

interface UpdatePropertyRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdatePropertyVariables): MutationRef<UpdatePropertyData, UpdatePropertyVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdatePropertyVariables): MutationRef<UpdatePropertyData, UpdatePropertyVariables>;
  operationName: string;
}
export const updatePropertyRef: UpdatePropertyRef;

export function updateProperty(vars: UpdatePropertyVariables): MutationPromise<UpdatePropertyData, UpdatePropertyVariables>;
export function updateProperty(dc: DataConnect, vars: UpdatePropertyVariables): MutationPromise<UpdatePropertyData, UpdatePropertyVariables>;

interface DeletePropertyRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeletePropertyVariables): MutationRef<DeletePropertyData, DeletePropertyVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeletePropertyVariables): MutationRef<DeletePropertyData, DeletePropertyVariables>;
  operationName: string;
}
export const deletePropertyRef: DeletePropertyRef;

export function deleteProperty(vars: DeletePropertyVariables): MutationPromise<DeletePropertyData, DeletePropertyVariables>;
export function deleteProperty(dc: DataConnect, vars: DeletePropertyVariables): MutationPromise<DeletePropertyData, DeletePropertyVariables>;

interface GetPropertyRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetPropertyVariables): QueryRef<GetPropertyData, GetPropertyVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetPropertyVariables): QueryRef<GetPropertyData, GetPropertyVariables>;
  operationName: string;
}
export const getPropertyRef: GetPropertyRef;

export function getProperty(vars: GetPropertyVariables, options?: ExecuteQueryOptions): QueryPromise<GetPropertyData, GetPropertyVariables>;
export function getProperty(dc: DataConnect, vars: GetPropertyVariables, options?: ExecuteQueryOptions): QueryPromise<GetPropertyData, GetPropertyVariables>;

interface ListPropertiesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListPropertiesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListPropertiesData, undefined>;
  operationName: string;
}
export const listPropertiesRef: ListPropertiesRef;

export function listProperties(options?: ExecuteQueryOptions): QueryPromise<ListPropertiesData, undefined>;
export function listProperties(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListPropertiesData, undefined>;

interface CreateBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateBookingVariables): MutationRef<CreateBookingData, CreateBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateBookingVariables): MutationRef<CreateBookingData, CreateBookingVariables>;
  operationName: string;
}
export const createBookingRef: CreateBookingRef;

export function createBooking(vars: CreateBookingVariables): MutationPromise<CreateBookingData, CreateBookingVariables>;
export function createBooking(dc: DataConnect, vars: CreateBookingVariables): MutationPromise<CreateBookingData, CreateBookingVariables>;

interface UpdateBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateBookingVariables): MutationRef<UpdateBookingData, UpdateBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateBookingVariables): MutationRef<UpdateBookingData, UpdateBookingVariables>;
  operationName: string;
}
export const updateBookingRef: UpdateBookingRef;

export function updateBooking(vars: UpdateBookingVariables): MutationPromise<UpdateBookingData, UpdateBookingVariables>;
export function updateBooking(dc: DataConnect, vars: UpdateBookingVariables): MutationPromise<UpdateBookingData, UpdateBookingVariables>;

interface DeleteBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteBookingVariables): MutationRef<DeleteBookingData, DeleteBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteBookingVariables): MutationRef<DeleteBookingData, DeleteBookingVariables>;
  operationName: string;
}
export const deleteBookingRef: DeleteBookingRef;

export function deleteBooking(vars: DeleteBookingVariables): MutationPromise<DeleteBookingData, DeleteBookingVariables>;
export function deleteBooking(dc: DataConnect, vars: DeleteBookingVariables): MutationPromise<DeleteBookingData, DeleteBookingVariables>;

interface GetBookingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetBookingVariables): QueryRef<GetBookingData, GetBookingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetBookingVariables): QueryRef<GetBookingData, GetBookingVariables>;
  operationName: string;
}
export const getBookingRef: GetBookingRef;

export function getBooking(vars: GetBookingVariables, options?: ExecuteQueryOptions): QueryPromise<GetBookingData, GetBookingVariables>;
export function getBooking(dc: DataConnect, vars: GetBookingVariables, options?: ExecuteQueryOptions): QueryPromise<GetBookingData, GetBookingVariables>;

interface ListMyBookingsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyBookingsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMyBookingsData, undefined>;
  operationName: string;
}
export const listMyBookingsRef: ListMyBookingsRef;

export function listMyBookings(options?: ExecuteQueryOptions): QueryPromise<ListMyBookingsData, undefined>;
export function listMyBookings(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMyBookingsData, undefined>;

interface CreateReviewRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateReviewVariables): MutationRef<CreateReviewData, CreateReviewVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateReviewVariables): MutationRef<CreateReviewData, CreateReviewVariables>;
  operationName: string;
}
export const createReviewRef: CreateReviewRef;

export function createReview(vars: CreateReviewVariables): MutationPromise<CreateReviewData, CreateReviewVariables>;
export function createReview(dc: DataConnect, vars: CreateReviewVariables): MutationPromise<CreateReviewData, CreateReviewVariables>;

interface UpdateReviewRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateReviewVariables): MutationRef<UpdateReviewData, UpdateReviewVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateReviewVariables): MutationRef<UpdateReviewData, UpdateReviewVariables>;
  operationName: string;
}
export const updateReviewRef: UpdateReviewRef;

export function updateReview(vars: UpdateReviewVariables): MutationPromise<UpdateReviewData, UpdateReviewVariables>;
export function updateReview(dc: DataConnect, vars: UpdateReviewVariables): MutationPromise<UpdateReviewData, UpdateReviewVariables>;

interface DeleteReviewRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteReviewVariables): MutationRef<DeleteReviewData, DeleteReviewVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteReviewVariables): MutationRef<DeleteReviewData, DeleteReviewVariables>;
  operationName: string;
}
export const deleteReviewRef: DeleteReviewRef;

export function deleteReview(vars: DeleteReviewVariables): MutationPromise<DeleteReviewData, DeleteReviewVariables>;
export function deleteReview(dc: DataConnect, vars: DeleteReviewVariables): MutationPromise<DeleteReviewData, DeleteReviewVariables>;

interface GetReviewRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetReviewVariables): QueryRef<GetReviewData, GetReviewVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetReviewVariables): QueryRef<GetReviewData, GetReviewVariables>;
  operationName: string;
}
export const getReviewRef: GetReviewRef;

export function getReview(vars: GetReviewVariables, options?: ExecuteQueryOptions): QueryPromise<GetReviewData, GetReviewVariables>;
export function getReview(dc: DataConnect, vars: GetReviewVariables, options?: ExecuteQueryOptions): QueryPromise<GetReviewData, GetReviewVariables>;

interface ListPropertyReviewsRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListPropertyReviewsVariables): QueryRef<ListPropertyReviewsData, ListPropertyReviewsVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListPropertyReviewsVariables): QueryRef<ListPropertyReviewsData, ListPropertyReviewsVariables>;
  operationName: string;
}
export const listPropertyReviewsRef: ListPropertyReviewsRef;

export function listPropertyReviews(vars: ListPropertyReviewsVariables, options?: ExecuteQueryOptions): QueryPromise<ListPropertyReviewsData, ListPropertyReviewsVariables>;
export function listPropertyReviews(dc: DataConnect, vars: ListPropertyReviewsVariables, options?: ExecuteQueryOptions): QueryPromise<ListPropertyReviewsData, ListPropertyReviewsVariables>;

interface CreateAvailabilityRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateAvailabilityVariables): MutationRef<CreateAvailabilityData, CreateAvailabilityVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateAvailabilityVariables): MutationRef<CreateAvailabilityData, CreateAvailabilityVariables>;
  operationName: string;
}
export const createAvailabilityRef: CreateAvailabilityRef;

export function createAvailability(vars: CreateAvailabilityVariables): MutationPromise<CreateAvailabilityData, CreateAvailabilityVariables>;
export function createAvailability(dc: DataConnect, vars: CreateAvailabilityVariables): MutationPromise<CreateAvailabilityData, CreateAvailabilityVariables>;

interface UpdateAvailabilityRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateAvailabilityVariables): MutationRef<UpdateAvailabilityData, UpdateAvailabilityVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateAvailabilityVariables): MutationRef<UpdateAvailabilityData, UpdateAvailabilityVariables>;
  operationName: string;
}
export const updateAvailabilityRef: UpdateAvailabilityRef;

export function updateAvailability(vars: UpdateAvailabilityVariables): MutationPromise<UpdateAvailabilityData, UpdateAvailabilityVariables>;
export function updateAvailability(dc: DataConnect, vars: UpdateAvailabilityVariables): MutationPromise<UpdateAvailabilityData, UpdateAvailabilityVariables>;

interface DeleteAvailabilityRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteAvailabilityVariables): MutationRef<DeleteAvailabilityData, DeleteAvailabilityVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteAvailabilityVariables): MutationRef<DeleteAvailabilityData, DeleteAvailabilityVariables>;
  operationName: string;
}
export const deleteAvailabilityRef: DeleteAvailabilityRef;

export function deleteAvailability(vars: DeleteAvailabilityVariables): MutationPromise<DeleteAvailabilityData, DeleteAvailabilityVariables>;
export function deleteAvailability(dc: DataConnect, vars: DeleteAvailabilityVariables): MutationPromise<DeleteAvailabilityData, DeleteAvailabilityVariables>;

interface GetAvailabilityRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetAvailabilityVariables): QueryRef<GetAvailabilityData, GetAvailabilityVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetAvailabilityVariables): QueryRef<GetAvailabilityData, GetAvailabilityVariables>;
  operationName: string;
}
export const getAvailabilityRef: GetAvailabilityRef;

export function getAvailability(vars: GetAvailabilityVariables, options?: ExecuteQueryOptions): QueryPromise<GetAvailabilityData, GetAvailabilityVariables>;
export function getAvailability(dc: DataConnect, vars: GetAvailabilityVariables, options?: ExecuteQueryOptions): QueryPromise<GetAvailabilityData, GetAvailabilityVariables>;

interface ListPropertyAvailabilityRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ListPropertyAvailabilityVariables): QueryRef<ListPropertyAvailabilityData, ListPropertyAvailabilityVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ListPropertyAvailabilityVariables): QueryRef<ListPropertyAvailabilityData, ListPropertyAvailabilityVariables>;
  operationName: string;
}
export const listPropertyAvailabilityRef: ListPropertyAvailabilityRef;

export function listPropertyAvailability(vars: ListPropertyAvailabilityVariables, options?: ExecuteQueryOptions): QueryPromise<ListPropertyAvailabilityData, ListPropertyAvailabilityVariables>;
export function listPropertyAvailability(dc: DataConnect, vars: ListPropertyAvailabilityVariables, options?: ExecuteQueryOptions): QueryPromise<ListPropertyAvailabilityData, ListPropertyAvailabilityVariables>;

