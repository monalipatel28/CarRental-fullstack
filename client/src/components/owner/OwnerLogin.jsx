import React, { useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import { assets } from '../../assets/assets'
import toast from 'react-hot-toast'

const OwnerLogin = () => {
  const { axios, setToken, fetchUser, navigate } = useAppContext()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e)=>{
    e.preventDefault()
    if(loading) return
    setLoading(true)
    try {
      const { data } = await axios.post('/api/user/login', { email, password })
      if(data.success){
        setToken(data.token)
        localStorage.setItem('token', data.token)
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
        await fetchUser()
        navigate('/owner')
        toast.success('Login successful!')
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'An error occurred during login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='w-full flex items-center justify-center py-16'>
      <form onSubmit={onSubmit} className='w-96 max-w-full border border-borderColor rounded-xl p-6 bg-white dark:bg-background text-sm text-gray-600 dark:text-gray-300 shadow'>
        <h2 className='text-2xl font-semibold text-center mb-4'>Dashboard Login</h2>
        <div className='mb-4'>
          <label className='block mb-1'>Email</label>
          <input value={email} onChange={e=> setEmail(e.target.value)} required placeholder='you@example.com' className='w-full border border-borderColor rounded-md px-3 py-2 bg-transparent outline-primary'/>
        </div>
        <div className='mb-6'>
          <label className='block mb-1'>Password</label>
          <div className='relative'>
            <input value={password} onChange={e=> setPassword(e.target.value)} required placeholder='password' type={show ? 'text' : 'password'} className='w-full border border-borderColor rounded-md px-3 py-2 pr-9 bg-transparent outline-primary'/>
            <button type='button' onClick={()=> setShow(!show)} className='absolute right-2 top-1/2 -translate-y-1/2 p-1'>
              <img src={show ? assets.eye_close_icon : assets.eye_icon} alt='toggle' className='h-4 w-4'/>
            </button>
          </div>
        </div>
        <button className='w-full bg-primary hover:bg-primary-dull text-white rounded-md py-2 cursor-pointer'>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  )
}

export default OwnerLogin


