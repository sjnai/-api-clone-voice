const express = require('express');
const multer = require('multer');
const cors = require('cors');
const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.get('/', (req, res) => res.send('Dubbed.in AI Server Active'));

app.post('/api/clone-voice', upload.fields([{ name: 'source' }, { name: 'target' }]), async (req, res) => {
  try {
    if (!req.files || !req.files['source'] || !req.files['target']) {
      return res.status(400).json({ success: false, error: 'Source ya Target audio missing hai' });
    }

    const sourceAudio = req.files['source'][0];
    const targetAudio = req.files['target'][0];

    const { Client, handle_file } = await import('@gradio/client');
    const client = await Client.connect("Plachta/Seed-VC", {
      hf_token: process.env.HF_TOKEN
    });

    const sourceBlob = new Blob([sourceAudio.buffer], { type: 'audio/wav' });
    const targetBlob = new Blob([targetAudio.buffer], { type: 'audio/wav' });

    const result = await client.predict("/predict", [
      handle_file(sourceBlob),
      handle_file(targetBlob),
      10,
      1.0,
      0.7,
      true,
      true,
      0
    ]);

    const outData = Array.isArray(result.data) ? result.data[0] : result.data;
    const audioUrl = typeof outData === 'string' ? outData : outData?.url;

    if (!audioUrl) {
      throw new Error('AI ne empty audio response bheja');
    }

    const audioResp = await fetch(audioUrl, {
      headers: process.env.HF_TOKEN ? { Authorization: `Bearer ${process.env.HF_TOKEN}` } : {}
    });
    if (!audioResp.ok) {
      throw new Error('Hugging Face audio download failed: ' + audioResp.status);
    }
    const arrayBuffer = await audioResp.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString('base64');
    const mimeType = audioResp.headers.get('content-type') || 'audio/wav';

    res.json({
      success: true,
      audioBase64: `data:${mimeType};base64,${base64Audio}`
    });
  } catch (err) {
    console.error('Clone Error:', err);
    res.status(500).json({ success: false, error: err.message || String(err) });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Dubbed.in Backend Running'));
