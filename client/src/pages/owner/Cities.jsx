import React, { useEffect, useState } from 'react'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const Cities = () => {

  const {axios, isOwner} = useAppContext()
  const [cities, setCities] = useState([])
  const [form, setForm] = useState({ name: '', state: '', country: 'India' })

  const fetchCities = async ()=>{
    try {
      const {data} = await axios.get('/api/owner/cities')
      data.success ? setCities(data.cities) : toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const addCity = async (e)=>{
    e.preventDefault()
    if(!isOwner){
      toast.error('Switch to owner role to add cities')
      return
    }
    if(!form.name.trim()){
      toast.error('City name is required')
      return
    }
    try {
      const {data} = await axios.post('/api/owner/cities', form)
      if(data.success){
        toast.success('City saved')
        setForm({ name: '', state: '', country: 'India' })
        fetchCities()
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{ fetchCities() },[])

  return (
    <div className='px-4 py-10 md:px-10 flex-1'>
      <Title title="Nationwide Coverage" subTitle="Our service is now available across all of India" />

      <div className='mt-6'>
        <div className='p-6 border border-borderColor rounded-lg mb-8 max-w-3xl'>
          <h3 className='font-medium text-xl mb-4'>All India Coverage</h3>
          
          <div className='space-y-4'>
            <p>Our car rental service is now available across all of India. Car owners can list their vehicles and customers can rent cars from anywhere in the country.</p>
            
            <div className='bg-primary/10 p-4 rounded-md'>
              <h4 className='font-medium mb-2'>Benefits of Nationwide Coverage:</h4>
              <ul className='list-disc pl-5 space-y-2'>
                <li>Larger selection of vehicles for customers</li>
                <li>More booking opportunities for car owners</li>
                <li>Simplified rental process without location restrictions</li>
                <li>Ability to serve customers in any part of India</li>
              </ul>
            </div>

            <div className='flex items-center justify-between bg-blue-50 p-4 rounded-md'>
              <div>
                <h4 className='font-medium mb-1'>Total Cities Covered</h4>
                <p className='text-gray-600'>Currently serving {cities.length} cities across India</p>
              </div>
              <div className='text-4xl font-bold text-primary'>{cities.length}</div>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-8'>
          <div>
            <h3 className='font-medium mb-3'>Add City</h3>
            <form onSubmit={addCity} className='flex flex-col gap-3 max-w-md'>
              <div>
                <label>Name</label>
                <input
                  type='text'
                  className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none w-full'
                  value={form.name}
                  onChange={e=> setForm({...form, name: e.target.value})}
                  placeholder='e.g. Mumbai'
                  disabled={!isOwner}
                  required
                />
              </div>
              <div>
                <label>State</label>
                <input
                  type='text'
                  className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none w-full'
                  value={form.state}
                  onChange={e=> setForm({...form, state: e.target.value})}
                  placeholder='e.g. Maharashtra'
                  disabled={!isOwner}
                />
              </div>
              <div>
                <label>Country</label>
                <input
                  type='text'
                  className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none w-full'
                  value={form.country}
                  onChange={e=> setForm({...form, country: e.target.value})}
                  placeholder='e.g. India'
                  disabled={!isOwner}
                />
              </div>
              <button className='px-4 py-2.5 mt-2 bg-primary text-white rounded-md font-medium w-max disabled:bg-gray-400' disabled={!isOwner}>
                Save City
              </button>
              {!isOwner && (
                <p className='text-xs text-gray-500 mt-1'>Only owners can add cities. Use the navbar action to switch your role.</p>
              )}
            </form>
          </div>

          <div>
            <h3 className='font-medium mb-3'>Active Cities</h3>
            <div className='flex flex-col gap-2'>
              {cities.length === 0 && (
                <p className='text-sm text-gray-500'>No cities yet. Add one on the left.</p>
              )}
              {cities.map(c => (
                <div key={c._id} className='flex items-center justify-between border border-borderColor rounded-md p-2'>
                  <div>
                    <p className='font-medium'>{c.name}</p>
                    <p className='text-xs text-gray-500'>{[c.state, c.country].filter(Boolean).join(', ')}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cities


