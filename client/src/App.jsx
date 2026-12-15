import { useEffect, useState } from "react";

export default function App(){
  const [status,setStatus] = useState('configuring...')

  useEffect(()=>{
    fetch('api/health')
    .then((r) => r.json())
    .then((d) => setStatus(JSON.stringify(d)))
    .catch(() => setStatus('NODE API UNREACHABLE'))
  },[])

  return(
    
    <main className="p-8">
      <h1 className="text-2xl font-bold">Resume Matcher</h1>
      <p className="mt-2 text-gray-600">API status: {status}</p>
    </main>
  )

}