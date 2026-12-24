import { useState } from 'react'
const MODEL = 'gemini-3.8-flash'
const PROMPT = 'Ye Pakistani bijli ka bill hai. Simple Roman Urdu mein, plain text mein batao: units, total amount, due date, bare charges ka matlab, aur 2 bachat tips. Jo saaf na dikhe usko guess mat karo. Naam, address, account number mat likho.'

const toBase64 = file => new Promise((res, rej) => {
  const r = new FileReader()
  r.onload = () => res(r.result.split(',')[1])
  r.onerror = rej
  r.readAsDataURL(file)
})

export default function BillReader() {
  const [key, setKey] = useState('')
  const [file, setFile] = useState(null)
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)

  async function explain() {
    setBusy(true); setAnswer('')
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key.trim() },
        body: JSON.stringify({ contents: [{ parts: [
          { inline_data: { mime_type: file.type, data: await toBase64(file) } },
          { text: PROMPT },
        ] }] }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error?.message || res.status)
      setAnswer(data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || 'Jawab nahi mila, saaf photo try karein.')
    } catch (e) {
      setAnswer('Bill parh nahi saka: ' + e.message + '. Key aur internet check karein.')
    } finally { setBusy(false) }
  }

  return (
    <section>
      <h2>Bill ki photo se samjho</h2>
      <label>Gemini API key (Google AI Studio se)
        <input type="password" value={key} onChange={e => setKey(e.target.value)} />
      </label>
      <label>Bill ki photo
        <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} />
      </label>
      <button className="main" disabled={!key || !file || busy} onClick={explain}>
        {busy ? 'Parh raha hai…' : 'Bill samjhao'}
      </button>
      {answer && <p className="answer" aria-live="polite">{answer}</p>}
      <small>Photo Google ko bheji jati hai. Key save nahi hoti.</small>
    </section>
  )
}
