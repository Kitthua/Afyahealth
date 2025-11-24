import React, { useEffect, useState } from 'react';
import api from './api';

export default function Records(){
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    (async ()=>{
      try{
        const resp = await api.get('/api/records');
        setRecords(resp.data);
      }catch(e){
        console.error(e);
      }finally{setLoading(false)}
    })()
  },[]);

  return (
    <div className="container">
      <h2>Your Records</h2>
      {loading ? <p>Loading...</p> : (
        records.length===0 ? <p>No records found.</p> : (
          <ul>
            {records.map(r=> (
              <li key={r.id}><strong>{r.fileName}</strong> — {r.fileType} — {r.fileSizeKB} KB</li>
            ))}
          </ul>
        )
      )}
    </div>
  )
}
