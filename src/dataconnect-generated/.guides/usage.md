# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.




### React
For each operation, there is a wrapper hook that can be used to call the operation.

Here are all of the hooks that get generated:
```ts
import { useCreateUser, useUpdateUser, useDeleteUser, useGetUser, useListUsers, useCreateProperty, useUpdateProperty, useDeleteProperty, useGetProperty, useListProperties } from '@dataconnect/generated/react';
// The types of these hooks are available in react/index.d.ts

const { data, isPending, isSuccess, isError, error } = useCreateUser(createUserVars);

const { data, isPending, isSuccess, isError, error } = useUpdateUser(updateUserVars);

const { data, isPending, isSuccess, isError, error } = useDeleteUser();

const { data, isPending, isSuccess, isError, error } = useGetUser();

const { data, isPending, isSuccess, isError, error } = useListUsers();

const { data, isPending, isSuccess, isError, error } = useCreateProperty(createPropertyVars);

const { data, isPending, isSuccess, isError, error } = useUpdateProperty(updatePropertyVars);

const { data, isPending, isSuccess, isError, error } = useDeleteProperty(deletePropertyVars);

const { data, isPending, isSuccess, isError, error } = useGetProperty(getPropertyVars);

const { data, isPending, isSuccess, isError, error } = useListProperties();

```

Here's an example from a different generated SDK:

```ts
import { useListAllMovies } from '@dataconnect/generated/react';

function MyComponent() {
  const { isLoading, data, error } = useListAllMovies();
  if(isLoading) {
    return <div>Loading...</div>
  }
  if(error) {
    return <div> An Error Occurred: {error} </div>
  }
}

// App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MyComponent from './my-component';

function App() {
  const queryClient = new QueryClient();
  return <QueryClientProvider client={queryClient}>
    <MyComponent />
  </QueryClientProvider>
}
```



## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createUser, updateUser, deleteUser, getUser, listUsers, createProperty, updateProperty, deleteProperty, getProperty, listProperties } from '@dataconnect/generated';


// Operation CreateUser:  For variables, look at type CreateUserVars in ../index.d.ts
const { data } = await CreateUser(dataConnect, createUserVars);

// Operation UpdateUser:  For variables, look at type UpdateUserVars in ../index.d.ts
const { data } = await UpdateUser(dataConnect, updateUserVars);

// Operation DeleteUser: 
const { data } = await DeleteUser(dataConnect);

// Operation GetUser: 
const { data } = await GetUser(dataConnect);

// Operation ListUsers: 
const { data } = await ListUsers(dataConnect);

// Operation CreateProperty:  For variables, look at type CreatePropertyVars in ../index.d.ts
const { data } = await CreateProperty(dataConnect, createPropertyVars);

// Operation UpdateProperty:  For variables, look at type UpdatePropertyVars in ../index.d.ts
const { data } = await UpdateProperty(dataConnect, updatePropertyVars);

// Operation DeleteProperty:  For variables, look at type DeletePropertyVars in ../index.d.ts
const { data } = await DeleteProperty(dataConnect, deletePropertyVars);

// Operation GetProperty:  For variables, look at type GetPropertyVars in ../index.d.ts
const { data } = await GetProperty(dataConnect, getPropertyVars);

// Operation ListProperties: 
const { data } = await ListProperties(dataConnect);


```