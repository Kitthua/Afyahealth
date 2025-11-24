import React, { useState } from 'react';
import api from './api';
import './App.css';

export default function Chatbot(){
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async (e) => {
    e?.preventDefault();
    if(!input.trim()) return;
    const userMsg = { role: 'user', text: input };
    const newHist = [...history, userMsg];
    setHistory(newHist);
    setInput('');
    setLoading(true);
    // Optimistically show 'AfyaBot is typing...' for faster feedback
    setHistory(prev => [...prev, { role: 'model', text: 'AfyaBot is typing is typing...' }]);
    try{
      const resp = await api.post('/api/ai/symptom-checker', { history: newHist });
      const botText = resp.data.text || resp.data || 'No reply';
      setHistory(prev => [
        ...prev.slice(0, -1), // remove 'AfyaBot is typing...'
        { role: 'model', text: botText }
      ]);
    }catch(e){
      setHistory(prev => [
        ...prev.slice(0, -1),
        { role: 'model', text: 'AI service unavailable.' }
      ]);
    }finally{setLoading(false)}
  }

  const disclaimer = 'DISCLAIMER: I am an AI and cannot provide a medical diagnosis. Please consult a qualified doctor.';
  return (
    <div className="container">
      <h2>AfyaBot Symptom Checker</h2>
      <div style={{border:'1px solid #eee', padding:12, minHeight:200, marginBottom:12}}>
        {history.map((m,i)=> {
          if(m.role !== 'model') {
            return (
              <div key={i} style={{textAlign: 'right', margin:'6px 0'}}>
                <div style={{display:'inline-block', background:'#3b82f6', color:'#fff', padding:'8px 12px', borderRadius:12}}>{m.text}</div>
              </div>
            );
          }
          // For model/AI messages, split disclaimer if present
          const hasDisclaimer = m.text.includes(disclaimer);
          let main = m.text;
          let disc = '';
          if(hasDisclaimer) {
            const idx = m.text.lastIndexOf(disclaimer);
            main = m.text.slice(0, idx).trim();
            disc = disclaimer;
          }
          return (
            <div key={i} style={{textAlign: 'left', margin:'6px 0'}}>
              <div style={{display:'inline-block', background:'#f3f4f6', color:'#111', padding:'8px 12px', borderRadius:12, maxWidth: '90vw'}}>
                <div style={{whiteSpace:'pre-line'}}>{main}</div>
                {disc && <div style={{marginTop:8, fontSize: '0.92em', color:'#b91c1c', borderTop:'1px solid #eee', paddingTop:4}}>{disc}</div>}
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={send}>
        <input value={input} onChange={e=>setInput(e.target.value)} disabled={loading} placeholder="Describe your symptoms..." style={{width:'70%'}} />
        <button className="cta" type="submit" disabled={loading} style={{marginLeft:8}}>{loading? '...' : 'Send'}</button>
      </form>
    </div>
  )
}
