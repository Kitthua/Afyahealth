import React, { useState } from 'react';
import api from './api';

export default function UploadFile(){
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if(!file) return setMsg('Select a file');
    const fd = new FormData();
    fd.append('file', file);
    try{
      const resp = await api.post('/api/files/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMsg('Uploaded: ' + resp.data.fileName);
    }catch(e){
      setMsg('Upload failed');
    }
  }

  return (
    <div className="container">
      <h2>Upload Medical File</h2>
      <form onSubmit={submit}>
        <input type="file" onChange={e=>setFile(e.target.files[0])} />
        <button className="cta" type="submit">Upload</button>
      </form>
      {msg && <p>{msg}</p>}
    </div>
  )
}
