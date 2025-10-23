import React from 'react'
import { assets } from '../../assets/assets'
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';

const NavbarOwner = () => {

    const {user, logout} = useAppContext()

  return (
    <div className='flex items-center justify-between px-6 md:px-10 py-4 text-gray-500 border-b border-borderColor relative transition-all'>
      <Link to='/'>
        <img src={assets.logo} alt="" className="h-7"/>
      </Link>
      {user && (
        <div className='flex items-center gap-4'>
          <button onClick={logout} className='px-3 py-1.5 rounded-md bg-primary text-white cursor-pointer'>Logout</button>
        </div>
      )}
    </div>
  )
}

export default NavbarOwner
