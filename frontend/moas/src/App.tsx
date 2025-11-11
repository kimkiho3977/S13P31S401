import { router } from './routes';
import { RouterProvider } from 'react-router-dom';
// import { TestLoginFloatingButton } from '@/components/layout/TestLoginFloatingButton';

function App() {
  return (
    <>
      <RouterProvider router={router} />
      {/* <TestLoginFloatingButton /> */}
    </>
  );
}

export default App;
