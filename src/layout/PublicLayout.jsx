import { Outlet } from 'react-router-dom'

const PublicLayout = () => {
  return (
    <div>
      {/* <Navbar /> */}
      <main>
        <Outlet /> {/* Halaman publik akan dirender di sini */}
      </main>
      {/* <Footer /> */}
    </div>
  )
}

export default PublicLayout
