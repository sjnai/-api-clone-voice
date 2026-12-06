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
    const client = await Client.connect("Plachta/Seed-VC");

    const sourceBlob = new Blob([sourceAudio.buffer], { type: 'audio/wav' });
    const targetBlob = new Blob([targetAudio.buffer], { type: 'audio/wav' });

    const result = await client.predict("/predict", [
      handle_file(sourceBlob),
      handle_file(targetBlob),
      10,    // diffusion_steps
      1.0,   // length_adjust
      0.7,   // inference_cfg_rate
      true,  // f0_condition
      true,  // auto_f0_adjust
      0      // pitch_shift
    ]);

    const outData = Array.isArray(result.data) ? result.data[0] : result.data;
    const audioUrl = typeof outData === 'string' ? outData : outData?.url;

    if (!audioUrl) {
      throw new Error('AI ne empty response bheja');
    }

    res.json({ success: true, audioUrl });
  } catch (err) {
    console.error('Clone Error:', err);
    res.status(500).json({ success: false, error: err.message || String(err) });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Dubbed.in Backend Running'));
