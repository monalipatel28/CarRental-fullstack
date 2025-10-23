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

  const deleteCity = async (cityId)=>{
    try {
      const ok = window.confirm('Delete this city?')
      if(!ok) return
      const {data} = await axios.post('/api/owner/cities/delete', { cityId })
      if(data.success){
        toast.success('City removed')
        fetchCities()
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{ isOwner && fetchCities() },[isOwner])

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>
      <Title title="Manage Cities" subTitle="Create, list, and remove cities used in car listings."/>

      <form onSubmit={addCity} className='mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 max-w-3xl'>
        <input value={form.name} onChange={e=> setForm({...form, name: e.target.value})} required placeholder='City name' className='px-3 py-2 border border-borderColor rounded-md outline-none'/>
        <input value={form.state} onChange={e=> setForm({...form, state: e.target.value})} placeholder='State (optional)' className='px-3 py-2 border border-borderColor rounded-md outline-none'/>
        <div className='flex gap-2'>
          <input value={form.country} onChange={e=> setForm({...form, country: e.target.value})} placeholder='Country' className='px-3 py-2 border border-borderColor rounded-md outline-none flex-1'/>
          <button className='px-4 py-2 bg-primary text-white rounded-md cursor-pointer'>Add</button>
        </div>
      </form>

      <div className='max-w-3xl rounded-md overflow-hidden border border-borderColor mt-6'>
        <table className='w-full border-collapse text-left text-sm text-gray-600'>
          <thead>
            <tr>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium max-md:hidden">State</th>
              <th className="p-3 font-medium">Country</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cities.map((c)=> (
              <tr key={c._id} className='border-t border-borderColor'>
                <td className='p-3'>{c.name}</td>
                <td className='p-3 max-md:hidden'>{c.state || '-'}</td>
                <td className='p-3'>{c.country}</td>
                <td className='p-3'>
                  <button onClick={()=> deleteCity(c._id)} className='px-3 py-1 text-red-600 border border-red-200 rounded-md cursor-pointer'>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Cities


