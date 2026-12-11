
import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

function MainLayout() {
  return (
    <div className="app">
      <Sidebar />

      <main className="main-area">
        <Navbar />

        <div className="page-content">
          <Outlet />
        </div>

        <Footer />
      </main>
    </div>
  );
}

export default MainLayout;
