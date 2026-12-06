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

    const { Client } = await import('@gradio/client');
    const client = await Client.connect("Plachta/Seed-VC");

    // Seed-VC ke updated parameters ke saath call
    const result = await client.predict("/predict", {
      source_audio_path: new Blob([sourceAudio.buffer], { type: sourceAudio.mimetype || 'audio/webm' }),
      target_audio_path: new Blob([targetAudio.buffer], { type: targetAudio.mimetype || 'audio/wav' }),
      diffusion_steps: 10,
      length_adjust: 1.0,
      inference_cfg_rate: 0.7,
      f0_condition: true,
      auto_f0_adjust: true,
      pitch_shift: 0
    });

    const outData = Array.isArray(result.data) ? result.data[0] : result.data;
    const audioUrl = typeof outData === 'string' ? outData : outData?.url;

    if (!audioUrl) {
      throw new Error('Hugging Face se empty audio URL aaya');
    }

    res.json({ success: true, audioUrl });
  } catch (err) {
    console.error('Clone Error:', err);
    res.status(500).json({ success: false, error: err.message || 'AI Space busy hai' });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Dubbed.in Backend Running'));
