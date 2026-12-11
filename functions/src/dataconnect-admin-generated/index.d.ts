import { ConnectorConfig, DataConnect, OperationOptions, ExecuteOperationResponse } from 'firebase-admin/data-connect';

export const connectorConfig: ConnectorConfig;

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

/** Generated Node Admin SDK operation action function for the 'CreateUser' Mutation. Allow users to execute without passing in DataConnect. */
export function createUser(dc: DataConnect, vars: CreateUserVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreateUserData>>;
/** Generated Node Admin SDK operation action function for the 'CreateUser' Mutation. Allow users to pass in custom DataConnect instances. */
export function createUser(vars: CreateUserVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreateUserData>>;

/** Generated Node Admin SDK operation action function for the 'UpdateUser' Mutation. Allow users to execute without passing in DataConnect. */
export function updateUser(dc: DataConnect, vars?: UpdateUserVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdateUserData>>;
/** Generated Node Admin SDK operation action function for the 'UpdateUser' Mutation. Allow users to pass in custom DataConnect instances. */
export function updateUser(vars?: UpdateUserVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdateUserData>>;

/** Generated Node Admin SDK operation action function for the 'DeleteUser' Mutation. Allow users to execute without passing in DataConnect. */
export function deleteUser(dc: DataConnect, options?: OperationOptions): Promise<ExecuteOperationResponse<DeleteUserData>>;
/** Generated Node Admin SDK operation action function for the 'DeleteUser' Mutation. Allow users to pass in custom DataConnect instances. */
export function deleteUser(options?: OperationOptions): Promise<ExecuteOperationResponse<DeleteUserData>>;

/** Generated Node Admin SDK operation action function for the 'GetUser' Query. Allow users to execute without passing in DataConnect. */
export function getUser(dc: DataConnect, options?: OperationOptions): Promise<ExecuteOperationResponse<GetUserData>>;
/** Generated Node Admin SDK operation action function for the 'GetUser' Query. Allow users to pass in custom DataConnect instances. */
export function getUser(options?: OperationOptions): Promise<ExecuteOperationResponse<GetUserData>>;

/** Generated Node Admin SDK operation action function for the 'ListUsers' Query. Allow users to execute without passing in DataConnect. */
export function listUsers(dc: DataConnect, options?: OperationOptions): Promise<ExecuteOperationResponse<ListUsersData>>;
/** Generated Node Admin SDK operation action function for the 'ListUsers' Query. Allow users to pass in custom DataConnect instances. */
export function listUsers(options?: OperationOptions): Promise<ExecuteOperationResponse<ListUsersData>>;

/** Generated Node Admin SDK operation action function for the 'CreateProperty' Mutation. Allow users to execute without passing in DataConnect. */
export function createProperty(dc: DataConnect, vars: CreatePropertyVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreatePropertyData>>;
/** Generated Node Admin SDK operation action function for the 'CreateProperty' Mutation. Allow users to pass in custom DataConnect instances. */
export function createProperty(vars: CreatePropertyVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreatePropertyData>>;

/** Generated Node Admin SDK operation action function for the 'UpdateProperty' Mutation. Allow users to execute without passing in DataConnect. */
export function updateProperty(dc: DataConnect, vars: UpdatePropertyVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdatePropertyData>>;
/** Generated Node Admin SDK operation action function for the 'UpdateProperty' Mutation. Allow users to pass in custom DataConnect instances. */
export function updateProperty(vars: UpdatePropertyVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdatePropertyData>>;

/** Generated Node Admin SDK operation action function for the 'DeleteProperty' Mutation. Allow users to execute without passing in DataConnect. */
export function deleteProperty(dc: DataConnect, vars: DeletePropertyVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DeletePropertyData>>;
/** Generated Node Admin SDK operation action function for the 'DeleteProperty' Mutation. Allow users to pass in custom DataConnect instances. */
export function deleteProperty(vars: DeletePropertyVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DeletePropertyData>>;

/** Generated Node Admin SDK operation action function for the 'GetProperty' Query. Allow users to execute without passing in DataConnect. */
export function getProperty(dc: DataConnect, vars: GetPropertyVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<GetPropertyData>>;
/** Generated Node Admin SDK operation action function for the 'GetProperty' Query. Allow users to pass in custom DataConnect instances. */
export function getProperty(vars: GetPropertyVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<GetPropertyData>>;

/** Generated Node Admin SDK operation action function for the 'ListProperties' Query. Allow users to execute without passing in DataConnect. */
export function listProperties(dc: DataConnect, options?: OperationOptions): Promise<ExecuteOperationResponse<ListPropertiesData>>;
/** Generated Node Admin SDK operation action function for the 'ListProperties' Query. Allow users to pass in custom DataConnect instances. */
export function listProperties(options?: OperationOptions): Promise<ExecuteOperationResponse<ListPropertiesData>>;

/** Generated Node Admin SDK operation action function for the 'CreateBooking' Mutation. Allow users to execute without passing in DataConnect. */
export function createBooking(dc: DataConnect, vars: CreateBookingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreateBookingData>>;
/** Generated Node Admin SDK operation action function for the 'CreateBooking' Mutation. Allow users to pass in custom DataConnect instances. */
export function createBooking(vars: CreateBookingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreateBookingData>>;

/** Generated Node Admin SDK operation action function for the 'UpdateBooking' Mutation. Allow users to execute without passing in DataConnect. */
export function updateBooking(dc: DataConnect, vars: UpdateBookingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdateBookingData>>;
/** Generated Node Admin SDK operation action function for the 'UpdateBooking' Mutation. Allow users to pass in custom DataConnect instances. */
export function updateBooking(vars: UpdateBookingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdateBookingData>>;

/** Generated Node Admin SDK operation action function for the 'DeleteBooking' Mutation. Allow users to execute without passing in DataConnect. */
export function deleteBooking(dc: DataConnect, vars: DeleteBookingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DeleteBookingData>>;
/** Generated Node Admin SDK operation action function for the 'DeleteBooking' Mutation. Allow users to pass in custom DataConnect instances. */
export function deleteBooking(vars: DeleteBookingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DeleteBookingData>>;

/** Generated Node Admin SDK operation action function for the 'GetBooking' Query. Allow users to execute without passing in DataConnect. */
export function getBooking(dc: DataConnect, vars: GetBookingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<GetBookingData>>;
/** Generated Node Admin SDK operation action function for the 'GetBooking' Query. Allow users to pass in custom DataConnect instances. */
export function getBooking(vars: GetBookingVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<GetBookingData>>;

/** Generated Node Admin SDK operation action function for the 'ListMyBookings' Query. Allow users to execute without passing in DataConnect. */
export function listMyBookings(dc: DataConnect, options?: OperationOptions): Promise<ExecuteOperationResponse<ListMyBookingsData>>;
/** Generated Node Admin SDK operation action function for the 'ListMyBookings' Query. Allow users to pass in custom DataConnect instances. */
export function listMyBookings(options?: OperationOptions): Promise<ExecuteOperationResponse<ListMyBookingsData>>;

/** Generated Node Admin SDK operation action function for the 'CreateReview' Mutation. Allow users to execute without passing in DataConnect. */
export function createReview(dc: DataConnect, vars: CreateReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreateReviewData>>;
/** Generated Node Admin SDK operation action function for the 'CreateReview' Mutation. Allow users to pass in custom DataConnect instances. */
export function createReview(vars: CreateReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreateReviewData>>;

/** Generated Node Admin SDK operation action function for the 'UpdateReview' Mutation. Allow users to execute without passing in DataConnect. */
export function updateReview(dc: DataConnect, vars: UpdateReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdateReviewData>>;
/** Generated Node Admin SDK operation action function for the 'UpdateReview' Mutation. Allow users to pass in custom DataConnect instances. */
export function updateReview(vars: UpdateReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdateReviewData>>;

/** Generated Node Admin SDK operation action function for the 'DeleteReview' Mutation. Allow users to execute without passing in DataConnect. */
export function deleteReview(dc: DataConnect, vars: DeleteReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DeleteReviewData>>;
/** Generated Node Admin SDK operation action function for the 'DeleteReview' Mutation. Allow users to pass in custom DataConnect instances. */
export function deleteReview(vars: DeleteReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DeleteReviewData>>;

/** Generated Node Admin SDK operation action function for the 'GetReview' Query. Allow users to execute without passing in DataConnect. */
export function getReview(dc: DataConnect, vars: GetReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<GetReviewData>>;
/** Generated Node Admin SDK operation action function for the 'GetReview' Query. Allow users to pass in custom DataConnect instances. */
export function getReview(vars: GetReviewVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<GetReviewData>>;

/** Generated Node Admin SDK operation action function for the 'ListPropertyReviews' Query. Allow users to execute without passing in DataConnect. */
export function listPropertyReviews(dc: DataConnect, vars: ListPropertyReviewsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ListPropertyReviewsData>>;
/** Generated Node Admin SDK operation action function for the 'ListPropertyReviews' Query. Allow users to pass in custom DataConnect instances. */
export function listPropertyReviews(vars: ListPropertyReviewsVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ListPropertyReviewsData>>;

/** Generated Node Admin SDK operation action function for the 'CreateAvailability' Mutation. Allow users to execute without passing in DataConnect. */
export function createAvailability(dc: DataConnect, vars: CreateAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreateAvailabilityData>>;
/** Generated Node Admin SDK operation action function for the 'CreateAvailability' Mutation. Allow users to pass in custom DataConnect instances. */
export function createAvailability(vars: CreateAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<CreateAvailabilityData>>;

/** Generated Node Admin SDK operation action function for the 'UpdateAvailability' Mutation. Allow users to execute without passing in DataConnect. */
export function updateAvailability(dc: DataConnect, vars: UpdateAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdateAvailabilityData>>;
/** Generated Node Admin SDK operation action function for the 'UpdateAvailability' Mutation. Allow users to pass in custom DataConnect instances. */
export function updateAvailability(vars: UpdateAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<UpdateAvailabilityData>>;

/** Generated Node Admin SDK operation action function for the 'DeleteAvailability' Mutation. Allow users to execute without passing in DataConnect. */
export function deleteAvailability(dc: DataConnect, vars: DeleteAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DeleteAvailabilityData>>;
/** Generated Node Admin SDK operation action function for the 'DeleteAvailability' Mutation. Allow users to pass in custom DataConnect instances. */
export function deleteAvailability(vars: DeleteAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<DeleteAvailabilityData>>;

/** Generated Node Admin SDK operation action function for the 'GetAvailability' Query. Allow users to execute without passing in DataConnect. */
export function getAvailability(dc: DataConnect, vars: GetAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<GetAvailabilityData>>;
/** Generated Node Admin SDK operation action function for the 'GetAvailability' Query. Allow users to pass in custom DataConnect instances. */
export function getAvailability(vars: GetAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<GetAvailabilityData>>;

/** Generated Node Admin SDK operation action function for the 'ListPropertyAvailability' Query. Allow users to execute without passing in DataConnect. */
export function listPropertyAvailability(dc: DataConnect, vars: ListPropertyAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ListPropertyAvailabilityData>>;
/** Generated Node Admin SDK operation action function for the 'ListPropertyAvailability' Query. Allow users to pass in custom DataConnect instances. */
export function listPropertyAvailability(vars: ListPropertyAvailabilityVariables, options?: OperationOptions): Promise<ExecuteOperationResponse<ListPropertyAvailabilityData>>;

